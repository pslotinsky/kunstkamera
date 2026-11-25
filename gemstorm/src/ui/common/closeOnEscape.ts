export interface CloseOnEscapeParams {
  readonly isOpen: () => boolean;
  readonly close: () => void;
  readonly signal: AbortSignal;
}

export function closeOnEscape(params: CloseOnEscapeParams): void {
  document.addEventListener(
    'keydown',
    (event) => {
      const isCovered = document.querySelector('dialog[open]') !== null;

      if (event.key === 'Escape' && params.isOpen() && !isCovered) {
        params.close();
      }
    },
    { signal: params.signal },
  );
}
