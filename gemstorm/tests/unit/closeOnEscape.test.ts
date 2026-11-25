// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

import { closeOnEscape } from '@/ui/common/closeOnEscape';

function press(key: string): void {
  document.dispatchEvent(new KeyboardEvent('keydown', { key }));
}

describe('closeOnEscape', () => {
  const lifetime = new AbortController();

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('closes an open surface on Escape and ignores other keys', () => {
    const close = vi.fn();

    closeOnEscape({ isOpen: () => true, close, signal: lifetime.signal });
    press('Enter');
    press('Escape');

    expect(close).toHaveBeenCalledTimes(1);
  });

  it('leaves a hidden surface alone', () => {
    const close = vi.fn();

    closeOnEscape({ isOpen: () => false, close, signal: lifetime.signal });
    press('Escape');

    expect(close).not.toHaveBeenCalled();
  });

  it('yields to a native dialog opened above it', () => {
    const close = vi.fn();

    document.body.innerHTML = '<dialog open></dialog>';
    closeOnEscape({ isOpen: () => true, close, signal: lifetime.signal });
    press('Escape');

    expect(close).not.toHaveBeenCalled();
  });

  it('stops listening once its owner is gone', () => {
    const close = vi.fn();
    const owner = new AbortController();

    closeOnEscape({ isOpen: () => true, close, signal: owner.signal });
    owner.abort();
    press('Escape');

    expect(close).not.toHaveBeenCalled();
  });
});
