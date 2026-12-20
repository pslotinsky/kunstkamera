import type { NameKind, Prose } from './prose';

import styles from './Prose.module.scss';

const NAME_CLASSES: Readonly<Record<NameKind, string | undefined>> = {
  house: styles.name,
  person: styles.name,
  province: styles.name,
  other: undefined,
};

export function proseNodes(
  prose: Prose,
  from = 0,
  to = prose.text.length,
): Node[] {
  const nodes: Node[] = [];
  let at = from;

  for (const mark of prose.marks.filter(
    ({ start, end }) => end > from && start < to,
  )) {
    const start = Math.max(mark.start, from);
    const end = Math.min(mark.end, to);
    const nameClass = NAME_CLASSES[mark.kind];

    if (start > at) {
      nodes.push(document.createTextNode(prose.text.slice(at, start)));
    }

    if (nameClass) {
      const name = document.createElement('span');

      name.className = nameClass;
      name.textContent = prose.text.slice(start, end);
      nodes.push(name);
    } else {
      nodes.push(document.createTextNode(prose.text.slice(start, end)));
    }

    at = end;
  }

  if (to > at) {
    nodes.push(document.createTextNode(prose.text.slice(at, to)));
  }

  return nodes;
}
