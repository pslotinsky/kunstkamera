import { isDefined } from '@/lib/value/isDefined';

import { PAINTING_HEIGHT, PAINTING_WIDTH } from './scene-art';

interface Point {
  readonly x: number;
  readonly y: number;
}

interface GemFlight {
  readonly color: readonly [number, number, number];
  readonly end: Point;
  readonly pull: Point;
  readonly reach: Point;
  readonly delay: number;
  readonly duration: number;
}

interface Mote {
  readonly along: number;
  readonly phase: number;
  readonly offset: number;
  readonly size: number;
}

export const DISTANT_FLASHES_MS: readonly number[] = [1_300, 2_150];
export const BOLT_AT_MS = 3_000;
export const BURST_AT_MS = 3_200;

const SCALE = PAINTING_WIDTH / 1280;
const ORIGIN: Point = { x: 0.75, y: 0.405 };
const RING: Point = { x: 0.05, y: 0.034 };
const RING_LOOP_MS = 9_000;
const RING_FADE_MS = 1_500;
const RING_SPIN_TURNS = 1.5;
const GATHER_MS = 200;
const WIND_PULL = 0.03;
const WIND_SWAY_MS = 170;
const GEM_RADIUS = 15;
const GEM_SHIMMER_MS = 420;
const SHEET_MS = 260;
const SHEET_CENTER: Point = { x: 0.62, y: 0.08 };
const SHEET_RADIUS = 760;
const RAIN_DROPS = 240;
const RAIN_FROM_MS = 600;
const RAIN_RAMP_MS = 1_600;
const RAIN_FALL_MS = 700;
const RAIN_LENGTH = 0.05;
const RAIN_SLANT = -0.35;
const RAIN_CLEAR_MS = 3_500;
const BLOOM_MS = 2_400;
const RIBBON_APPEAR = 0.6;
const HEAD_APPEAR = 0.05;
const RIBBON_SPREAD_FROM = 3;
const RIBBON_SPREAD = 5;
const RIBBON_FADE = 8.5;
const RIBBON_SAMPLES = 100;
const MOTE_LIFE = 4.5;
const STILL_ELAPSED_MS = BURST_AT_MS + 6_500;
const STAR_COUNT = 120;

const BOLT_FLICKERS: readonly (readonly [number, number])[] = [
  [0, 90],
  [150, 420],
];

const BOLT: readonly Point[] = [
  { x: 0.69, y: -0.02 },
  { x: 0.725, y: 0.08 },
  { x: 0.705, y: 0.15 },
  { x: 0.74, y: 0.24 },
  { x: 0.728, y: 0.31 },
  ORIGIN,
];

const FLIGHTS: readonly GemFlight[] = [
  {
    color: [105, 222, 255],
    end: { x: -0.035, y: 0.21 },
    pull: { x: 0.65, y: -0.14 },
    reach: { x: 0.26, y: 0.1 },
    delay: 0,
    duration: 5.8,
  },
  {
    color: [245, 112, 157],
    end: { x: 0.22, y: -0.13 },
    pull: { x: 0.72, y: 0.02 },
    reach: { x: 0.47, y: -0.02 },
    delay: 0.13,
    duration: 5.5,
  },
  {
    color: [255, 206, 110],
    end: { x: 0.56, y: -0.15 },
    pull: { x: 0.75, y: 0.1 },
    reach: { x: 0.66, y: -0.09 },
    delay: 0.28,
    duration: 5,
  },
  {
    color: [151, 243, 193],
    end: { x: 0.93, y: -0.12 },
    pull: { x: 0.77, y: 0.08 },
    reach: { x: 0.85, y: -0.05 },
    delay: 0.08,
    duration: 5.9,
  },
  {
    color: [186, 153, 255],
    end: { x: 1.08, y: 0.12 },
    pull: { x: 0.78, y: -0.015 },
    reach: { x: 1, y: -0.03 },
    delay: 0.38,
    duration: 5.4,
  },
  {
    color: [246, 222, 255],
    end: { x: 1.07, y: 0.36 },
    pull: { x: 0.83, y: 0.17 },
    reach: { x: 0.98, y: 0.25 },
    delay: 0.22,
    duration: 6.1,
  },
  {
    color: [255, 148, 94],
    end: { x: 0.47, y: 0.44 },
    pull: { x: 0.7, y: 0.05 },
    reach: { x: 0.52, y: 0.12 },
    delay: 0.18,
    duration: 5.6,
  },
];

export class GemScattering {
  private readonly motes: readonly Mote[];
  private frame?: number | undefined;
  private clearingSince?: number | undefined;

  public constructor(
    private readonly sky: HTMLCanvasElement,
    private readonly overlay: HTMLCanvasElement,
  ) {
    this.motes = this.scatterMotes();
  }

  public showNight(): void {
    this.stop();
    this.drawStars();
    this.drawFrame(() => {});
  }

  public showOath(reducedMotion: boolean): void {
    this.stop();
    this.drawStars();

    if (reducedMotion) {
      this.drawFrame((context) => this.drawRing(context, RING_FADE_MS));
    } else {
      this.run((context, elapsed) => this.drawRing(context, elapsed));
    }
  }

  public play(reducedMotion: boolean): void {
    this.stop();
    this.drawStars();
    this.clearingSince = undefined;

    if (reducedMotion) {
      this.drawFrame((context) => this.drawFlights(context, STILL_ELAPSED_MS));
    } else {
      this.run((context, elapsed) => this.drawStorm(context, elapsed));
    }
  }

  public showAftermath(reducedMotion: boolean): void {
    if (reducedMotion || !isDefined(this.frame)) {
      this.stop();
      this.drawStars();
      this.drawFrame(() => {});
    } else {
      this.clearingSince = performance.now();
    }
  }

  public stop(): void {
    if (isDefined(this.frame)) {
      cancelAnimationFrame(this.frame);
      this.frame = undefined;
    }
  }

  private run(
    draw: (context: CanvasRenderingContext2D, elapsed: number) => void,
  ): void {
    const started = performance.now();
    const step = (time: number): void => {
      this.drawFrame((context) => draw(context, time - started));
      this.frame = requestAnimationFrame(step);
    };

    this.frame = requestAnimationFrame(step);
  }

  private drawFrame(draw: (context: CanvasRenderingContext2D) => void): void {
    const context = this.overlay.getContext('2d');

    if (context) {
      context.clearRect(0, 0, PAINTING_WIDTH, PAINTING_HEIGHT);
      draw(context);
    }
  }

  private drawStars(): void {
    const context = this.sky.getContext('2d');

    if (context) {
      context.clearRect(0, 0, PAINTING_WIDTH, PAINTING_HEIGHT);
      context.fillStyle = '#cbdfff';

      for (let index = 1; index <= STAR_COUNT; index++) {
        const x = ((index * 733) % 997) / 997;
        const y = ((index ** 2 * 173) % 991) / 991;
        const size = 1 + (index % 4) / 4;

        context.globalAlpha = 0.14 + (index % 7) * 0.05;
        context.fillRect(
          x * PAINTING_WIDTH,
          y * PAINTING_HEIGHT * 0.58,
          size,
          size,
        );
      }

      context.globalAlpha = 1;
    }
  }

  private drawRing(context: CanvasRenderingContext2D, elapsed: number): void {
    const turn = (elapsed / RING_LOOP_MS) * Math.PI * 2;
    const opacity = Math.min(elapsed / RING_FADE_MS, 1);

    FLIGHTS.forEach((gem, index) => {
      const angle = turn + (index / FLIGHTS.length) * Math.PI * 2;
      const point = {
        x: ORIGIN.x + Math.cos(angle) * RING.x,
        y: ORIGIN.y + Math.sin(angle) * RING.y,
      };
      const shimmer = 1 + 0.15 * Math.sin(elapsed / GEM_SHIMMER_MS + index);

      this.drawGemLight(context, gem, point, GEM_RADIUS * shimmer, opacity);
    });
  }

  private drawStorm(context: CanvasRenderingContext2D, elapsed: number): void {
    const rising = (elapsed - RAIN_FROM_MS) / RAIN_RAMP_MS;
    const clearing = isDefined(this.clearingSince)
      ? (performance.now() - this.clearingSince) / RAIN_CLEAR_MS
      : 0;

    this.drawRain(
      context,
      elapsed,
      this.clamp(rising) * (1 - this.clamp(clearing)),
    );
    this.drawSheetLightning(context, elapsed);

    if (elapsed < BURST_AT_MS) {
      this.drawStruggle(context, elapsed);
    }

    if (this.isBoltLit(elapsed - BOLT_AT_MS)) {
      this.drawBolt(context);
    }

    this.drawFlights(context, elapsed);
  }

  private drawStruggle(
    context: CanvasRenderingContext2D,
    elapsed: number,
  ): void {
    const storm = Math.min(elapsed / BOLT_AT_MS, 1);
    const gathering = Math.max(0, elapsed - (BURST_AT_MS - GATHER_MS));
    const spread = 1 - Math.min(gathering / GATHER_MS, 1);
    const turn =
      (elapsed / RING_LOOP_MS) * Math.PI * 2 +
      storm ** 3 * RING_SPIN_TURNS * Math.PI * 2;

    FLIGHTS.forEach((gem, index) => {
      const angle = turn + (index / FLIGHTS.length) * Math.PI * 2;
      const sway = Math.sin(elapsed / WIND_SWAY_MS + index * 1.7);
      const pull = storm ** 2 * WIND_PULL * (1 + sway) * 0.5;
      const point = {
        x: ORIGIN.x + (Math.cos(angle) * RING.x - pull) * spread,
        y: ORIGIN.y + (Math.sin(angle) * RING.y + sway * pull * 0.3) * spread,
      };

      this.drawGemLight(context, gem, point, GEM_RADIUS, 1);
    });
  }

  private drawFlights(
    context: CanvasRenderingContext2D,
    elapsed: number,
  ): void {
    const since = (elapsed - BURST_AT_MS) / 1_000;

    if (since > 0) {
      context.save();
      context.globalCompositeOperation = 'lighter';
      this.drawBloom(context, since);
      for (const gem of FLIGHTS) {
        this.drawFlight(context, gem, since - gem.delay);
      }
      context.restore();
    }
  }

  private drawBloom(context: CanvasRenderingContext2D, since: number): void {
    const life = (since * 1_000) / BLOOM_MS;

    if (life < 1) {
      const strength = this.smooth(life * 3) * (1 - this.smooth(life));

      this.halo(
        context,
        { x: ORIGIN.x, y: 0.24 },
        PAINTING_WIDTH * 0.08,
        [172, 196, 255],
        strength * 0.35,
      );
    }
  }

  private drawFlight(
    context: CanvasRenderingContext2D,
    gem: GemFlight,
    elapsed: number,
  ): void {
    if (elapsed > 0) {
      const progress = this.clamp(elapsed / gem.duration);
      const head = progress * progress * (2 - progress);
      const fade =
        (1 - this.smooth((progress - 0.83) / 0.17)) *
        this.smooth(elapsed / HEAD_APPEAR);

      this.drawRibbon(context, gem, head, elapsed);

      if (fade > 0) {
        const radius = (16 - 8 * progress) * SCALE;
        const point = this.pointOf(gem, head);

        this.halo(context, point, radius * 2.6, gem.color, fade * 0.6);
        this.halo(context, point, radius, gem.color, fade * 0.95);
        context.fillStyle = `rgba(255, 249, 231, ${fade})`;
        context.beginPath();
        context.arc(
          point.x * PAINTING_WIDTH,
          point.y * PAINTING_HEIGHT,
          Math.max(0.65, 2.4 - progress) * SCALE,
          0,
          Math.PI * 2,
        );
        context.fill();
      }
    }
  }

  private drawRibbon(
    context: CanvasRenderingContext2D,
    gem: GemFlight,
    head: number,
    elapsed: number,
  ): void {
    const age = Math.max(0, elapsed - gem.duration);
    const fade = 1 - this.smooth(age / RIBBON_FADE);
    const appear = this.smooth(elapsed / RIBBON_APPEAR);

    if (fade > 0 && head > 0) {
      const spread = this.smooth(
        (elapsed - RIBBON_SPREAD_FROM) / RIBBON_SPREAD,
      );
      const start = this.pointOf(gem, 0);
      const end = this.pointOf(gem, head);
      const paint = context.createLinearGradient(
        start.x * PAINTING_WIDTH,
        start.y * PAINTING_HEIGHT,
        end.x * PAINTING_WIDTH,
        end.y * PAINTING_HEIGHT,
      );
      const passes = [
        { width: 7 + spread * 30, blur: 7 + spread * 9, alpha: 0.2 },
        { width: 3 + spread * 10, blur: 3 + spread * 5, alpha: 0.18 },
        { width: 1.35, blur: 0.3, alpha: 0.75 * (1 - spread) },
      ];

      paint.addColorStop(0, this.rgba(gem.color, 0));
      paint.addColorStop(0.2, this.rgba(gem.color, 0.25));
      paint.addColorStop(0.65, this.rgba(gem.color, 0.8));
      paint.addColorStop(1, this.rgba(gem.color, 0.12));

      for (const pass of passes) {
        this.traceRibbon(context, gem, head, spread, elapsed);
        context.strokeStyle = paint;
        context.lineWidth = pass.width * SCALE;
        context.lineCap = 'round';
        context.lineJoin = 'round';
        context.globalAlpha = pass.alpha * fade * appear;
        context.filter = `blur(${pass.blur * SCALE}px)`;
        context.stroke();
      }

      context.globalAlpha = 1;
      context.filter = 'none';
      this.drawMotes(context, gem, head, elapsed, fade);
    }
  }

  private traceRibbon(
    context: CanvasRenderingContext2D,
    gem: GemFlight,
    head: number,
    spread: number,
    elapsed: number,
  ): void {
    context.beginPath();

    for (let index = 0; index <= RIBBON_SAMPLES; index += 1) {
      const along = (index / RIBBON_SAMPLES) * head;
      const point = this.pointOf(gem, along);
      const wave = Math.sin(along * 11 + elapsed * 0.26) * spread * 0.007;
      const x = point.x * PAINTING_WIDTH;
      const y = (point.y + wave) * PAINTING_HEIGHT;

      if (index === 0) {
        context.moveTo(x, y);
      } else {
        context.lineTo(x, y);
      }
    }
  }

  private drawMotes(
    context: CanvasRenderingContext2D,
    gem: GemFlight,
    head: number,
    elapsed: number,
    fade: number,
  ): void {
    for (const mote of this.motes.filter(({ along }) => along <= head)) {
      const passed = elapsed - gem.duration * mote.along;
      const alpha = this.clamp(1 - passed / MOTE_LIFE) * fade * 0.65;

      if (alpha > 0) {
        const point = this.pointOf(gem, mote.along);
        const drift = Math.max(0, passed) * 0.0012;

        context.fillStyle = this.rgba(gem.color, alpha);
        context.beginPath();
        context.arc(
          (point.x + Math.sin(mote.phase + passed) * drift) * PAINTING_WIDTH,
          (point.y + mote.offset * drift * 1.8 + passed * 0.0015) *
            PAINTING_HEIGHT,
          mote.size * SCALE,
          0,
          Math.PI * 2,
        );
        context.fill();
      }
    }
  }

  private drawGemLight(
    context: CanvasRenderingContext2D,
    gem: GemFlight,
    point: Point,
    radius: number,
    opacity: number,
  ): void {
    context.save();
    context.globalCompositeOperation = 'lighter';
    this.halo(context, point, radius * 1.8, gem.color, opacity * 0.5);
    this.halo(context, point, radius * 0.7, gem.color, opacity);
    context.restore();
  }

  private isBoltLit(age: number): boolean {
    return BOLT_FLICKERS.some(([from, to]) => age >= from && age < to);
  }

  private drawBolt(context: CanvasRenderingContext2D): void {
    context.save();
    context.beginPath();
    BOLT.forEach((point, index) => {
      const x = point.x * PAINTING_WIDTH;
      const y = point.y * PAINTING_HEIGHT;

      if (index === 0) {
        context.moveTo(x, y);
      } else {
        context.lineTo(x, y);
      }
    });
    context.lineJoin = 'miter';
    context.strokeStyle = '#d9ccff';
    context.shadowColor = '#b49bff';
    context.shadowBlur = 40;
    context.lineWidth = 9;
    context.globalAlpha = 0.55;
    context.stroke();
    context.strokeStyle = '#ffffff';
    context.shadowBlur = 12;
    context.lineWidth = 3;
    context.globalAlpha = 1;
    context.stroke();
    context.restore();
  }

  private drawSheetLightning(
    context: CanvasRenderingContext2D,
    elapsed: number,
  ): void {
    for (const flash of DISTANT_FLASHES_MS) {
      const age = elapsed - flash;

      if (age >= 0 && age < SHEET_MS) {
        const flicker = age < SHEET_MS * 0.3 || age > SHEET_MS * 0.55;
        const opacity = flicker ? 0.35 * (1 - age / SHEET_MS) : 0.05;
        const x = SHEET_CENTER.x * PAINTING_WIDTH;
        const y = SHEET_CENTER.y * PAINTING_HEIGHT;
        const glow = context.createRadialGradient(x, y, 0, x, y, SHEET_RADIUS);

        glow.addColorStop(0, '#e4dcff');
        glow.addColorStop(1, '#e4dcff00');
        context.save();
        context.globalCompositeOperation = 'lighter';
        context.globalAlpha = opacity;
        context.fillStyle = glow;
        context.fillRect(0, 0, PAINTING_WIDTH, PAINTING_HEIGHT);
        context.restore();
      }
    }
  }

  private drawRain(
    context: CanvasRenderingContext2D,
    elapsed: number,
    intensity: number,
  ): void {
    const drops = Math.round(RAIN_DROPS * Math.max(0, intensity));

    context.save();
    context.strokeStyle = '#c3cdf2';
    context.lineWidth = 1.3;
    context.globalAlpha = 0.32;
    context.beginPath();

    for (let index = 0; index < drops; index += 1) {
      const seed = ((index * 7919) % 1009) / 1009;
      const speed = 0.8 + ((index * 31) % 7) / 10;
      const fall = ((elapsed * speed) / RAIN_FALL_MS + seed * 3.1) % 1.2;
      const y = fall - 0.1;
      const x = (((index * 3571) % 997) / 997) * 1.4 - RAIN_SLANT * y;

      context.moveTo(x * PAINTING_WIDTH, y * PAINTING_HEIGHT);
      context.lineTo(
        (x + RAIN_SLANT * RAIN_LENGTH) * PAINTING_WIDTH,
        (y + RAIN_LENGTH) * PAINTING_HEIGHT,
      );
    }

    context.stroke();
    context.restore();
  }

  private halo(
    context: CanvasRenderingContext2D,
    point: Point,
    radius: number,
    color: GemFlight['color'],
    opacity: number,
  ): void {
    if (opacity > 0 && radius > 0) {
      const x = point.x * PAINTING_WIDTH;
      const y = point.y * PAINTING_HEIGHT;
      const glow = context.createRadialGradient(x, y, 0, x, y, radius);

      glow.addColorStop(0, this.rgba(color, opacity));
      glow.addColorStop(0.17, this.rgba(color, opacity * 0.4));
      glow.addColorStop(1, this.rgba(color, 0));
      context.fillStyle = glow;
      context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
  }

  private pointOf(gem: GemFlight, along: number): Point {
    const rest = 1 - along;
    const a = rest ** 3;
    const b = 3 * rest ** 2 * along;
    const c = 3 * rest * along ** 2;
    const d = along ** 3;

    return {
      x: a * ORIGIN.x + b * gem.pull.x + c * gem.reach.x + d * gem.end.x,
      y: a * ORIGIN.y + b * gem.pull.y + c * gem.reach.y + d * gem.end.y,
    };
  }

  private scatterMotes(): readonly Mote[] {
    return [...Array(60).keys()].map((index) => ({
      along: ((index * 7919) % 1000) / 1000,
      phase: ((index * 3571) % 628) / 100,
      offset: (((index * 1031) % 200) - 100) / 100,
      size: 0.4 + ((index * 577) % 100) / 100,
    }));
  }

  private rgba(color: GemFlight['color'], alpha: number): string {
    return `rgba(${color.join(', ')}, ${this.clamp(alpha)})`;
  }

  private clamp(value: number): number {
    return Math.max(0, Math.min(1, value));
  }

  private smooth(value: number): number {
    const clamped = this.clamp(value);

    return clamped * clamped * (3 - 2 * clamped);
  }
}
