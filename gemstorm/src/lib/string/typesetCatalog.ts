type Typeset = (text: string) => string;

export function typesetCatalog<T>(catalog: T, typeset: Typeset): T {
  return typesetValue(catalog, typeset) as T;
}

function typesetValue(value: unknown, typeset: Typeset): unknown {
  if (typeof value === 'string') {
    return typeset(value);
  }

  if (typeof value === 'function') {
    return (...args: unknown[]) =>
      typesetValue(
        (value as (...args: unknown[]) => unknown)(...args),
        typeset,
      );
  }

  if (Array.isArray(value)) {
    return value.map((item) => typesetValue(item, typeset));
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        typesetValue(item, typeset),
      ]),
    );
  }

  return value;
}
