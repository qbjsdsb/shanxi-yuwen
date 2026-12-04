export function syncQuery(read: () => void) {
  read();
  window.addEventListener('popstate', read);
}

export function updateQuery(values: Record<string, string>) {
  const url = new URL(location.href);
  for (const [key, value] of Object.entries(values)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  if (url.href !== location.href) history.replaceState(null, '', url);
}

export function linkedTarget() {
  try {
    return document.getElementById(decodeURIComponent(location.hash.slice(1)));
  } catch {
    return null;
  }
}

export function openDetails(target: HTMLElement) {
  for (let node: HTMLElement | null = target; node; node = node.parentElement) {
    if (node instanceof HTMLDetailsElement) node.open = true;
  }
}

export function applyRecall(root: HTMLElement, enabled: boolean) {
  root.toggleAttribute('data-recall-enabled', enabled);
  root.querySelectorAll<HTMLAnchorElement>('[data-definition]').forEach((term) => {
    term.toggleAttribute('data-masked', enabled);
    if (enabled) term.setAttribute('aria-label', '核对原文字词');
    else term.removeAttribute('aria-label');
  });
  root.querySelectorAll<HTMLElement>('[data-recall]').forEach((item) => {
    const button = item.querySelector<HTMLButtonElement>('[data-recall-button]')!;
    const answer = item.querySelector<HTMLElement>('[data-recall-answer]')!;
    button.hidden = !enabled;
    button.setAttribute('aria-expanded', 'false');
    answer.hidden = enabled;
  });
}

export function bindRecall(root: HTMLElement) {
  root.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>('[data-recall-button]');
    const answer = button?.parentElement?.querySelector<HTMLElement>('[data-recall-answer]');
    if (!button || !answer) return;
    answer.hidden = !answer.hidden;
    button.setAttribute('aria-expanded', String(!answer.hidden));
  });
}

export function setChoice(field: RadioNodeList, value: string) {
  const radios = Array.from(field).filter((item): item is HTMLInputElement => item instanceof HTMLInputElement);
  const selected = radios.find((radio) => radio.value === value) ?? radios.find((radio) => radio.value === '');
  for (const radio of radios) radio.checked = radio === selected;
}
