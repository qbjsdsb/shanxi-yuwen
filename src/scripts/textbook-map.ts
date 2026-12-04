function isPresenting(root: HTMLElement) {
  return document.fullscreenElement === root || root.hasAttribute('data-map-presenting');
}

export async function exitPresentation(root: HTMLElement) {
  if (document.fullscreenElement === root) await document.exitFullscreen();
  root.removeAttribute('data-map-presenting');
  syncFullscreen(root);
}

function syncFullscreen(root: HTMLElement) {
  const button = root.querySelector<HTMLButtonElement>('[data-map-fullscreen]')!;
  const enabled = isPresenting(root);
  button.setAttribute('aria-pressed', String(enabled));
  button.textContent = enabled ? '退出全屏' : '全屏演示';
}

export function bindPresentation(root: HTMLElement) {
  const button = root.querySelector<HTMLButtonElement>('[data-map-fullscreen]')!;
  button.addEventListener('click', async () => {
    if (isPresenting(root)) {
      await exitPresentation(root);
    } else {
      try {
        await root.requestFullscreen();
      } catch {
        root.setAttribute('data-map-presenting', '');
      }
      syncFullscreen(root);
    }
  });
  document.addEventListener('fullscreenchange', () => syncFullscreen(root));
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !root.hasAttribute('data-map-presenting')) return;
    void exitPresentation(root);
    button.focus();
  });

  root.addEventListener('click', async (event) => {
    if (!isPresenting(root) || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!link) return;
    event.preventDefault();
    await exitPresentation(root);
    link.click();
  });
}

export function selectMapNode(button: HTMLButtonElement, unit = button.dataset.mapNode!) {
  const graph = button.closest<HTMLElement>('[data-diagram]')!;
  const connected = new Set([unit, button.dataset.mapNode]);
  for (const edge of graph.querySelectorAll<SVGPathElement>('[data-map-edge]')) {
    const { from, to } = edge.dataset;
    const highlighted = from === unit || to === unit;
    edge.classList.toggle('is-highlighted', highlighted);
    if (highlighted) {
      connected.add(from);
      connected.add(to);
    }
  }
  for (const node of graph.querySelectorAll<HTMLButtonElement>('[data-map-node]')) {
    node.setAttribute('aria-pressed', String(node === button));
    node.classList.toggle('is-related', connected.has(node.dataset.mapNode) || node.dataset.mapParent === unit);
  }
  graph.classList.add('has-selection');
}

export function followTextbookAnchor(id: string) {
  const hash = '#' + id;
  if (location.hash === hash) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = hash;
}
