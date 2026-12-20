import type { Unit } from '@/core/domain/Unit';
import { getPublicAssetUrl } from '@/ui/common/art/getPublicAssetUrl';

import { AttackSheet, type AttackSheetParams } from './AttackSheet';

const FOLDER = 'battle-attack';

interface Manifest {
  readonly units: readonly AttackSheetParams[];
}

export class AttackSprites {
  private manifest?: Promise<Manifest> | undefined;
  private readonly loading = new Map<string, Promise<void>>();
  private readonly sheets = new Map<string, AttackSheet>();
  private readonly settled = new Set<string>();

  public prepare(units: readonly Unit[]): void {
    this.settle(units);
  }

  public whenReady(units: readonly Unit[], then: () => void): void {
    const isSettled = units.every((unit) => this.settled.has(this.idOf(unit)));

    if (isSettled) {
      then();
    } else {
      this.settle(units).then(then, then);
    }
  }

  public sheetOf(unit: Unit): AttackSheet | undefined {
    return this.sheets.get(this.idOf(unit));
  }

  private settle(units: readonly Unit[]): Promise<unknown> {
    return Promise.all(units.map((unit) => this.load(this.idOf(unit))));
  }

  private idOf(unit: Unit): string {
    return unit.name.toLowerCase();
  }

  private load(id: string): Promise<void> {
    const loading =
      this.loading.get(id) ??
      this.readSheet(id)
        .then(
          (sheet) => {
            this.keep(id, sheet);
          },
          () => undefined,
        )
        .finally(() => {
          this.settled.add(id);
        });

    this.loading.set(id, loading);

    return loading;
  }

  private keep(id: string, sheet: AttackSheet | undefined): void {
    if (sheet) {
      this.sheets.set(id, sheet);
    }
  }

  private async readSheet(id: string): Promise<AttackSheet | undefined> {
    const manifest = await this.readManifest();
    const params = manifest.units.find((entry) => entry.unit === id);

    return params ? this.assemble(params) : undefined;
  }

  private readManifest(): Promise<Manifest> {
    this.manifest ??= fetch(getPublicAssetUrl(`${FOLDER}/manifest.json`)).then(
      (response) => response.json() as Promise<Manifest>,
    );

    return this.manifest;
  }

  private async assemble(params: AttackSheetParams): Promise<AttackSheet> {
    const effectsAtlas = params.layers.find((layer) => layer.atlas)?.atlas;
    const [image, effects] = await Promise.all([
      this.loadImage(params.atlas),
      effectsAtlas ? this.loadImage(effectsAtlas) : undefined,
    ]);

    return new AttackSheet(params, image, effects);
  }

  private loadImage(path: string): Promise<HTMLImageElement> {
    const source = getPublicAssetUrl(`${FOLDER}/${path}`);

    return new Promise((resolve, reject) => {
      const image = new Image();

      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`Missing atlas: ${source}`));
      image.src = source;
    });
  }
}
