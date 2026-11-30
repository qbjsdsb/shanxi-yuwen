import { enhanceTables } from './interactive-tables';

interface ChartItemInfo {
  key: string;
  title: string;
  tag: string;
  metrics?: string[];
  desc?: string;
  cx?: number;
  cy?: number;
}

const MODE_VIEWBOX: Record<string, Record<string, { vb: string; show: string[] }>> = {
  evolution: {
    both: { vb: '0 0 840 278', show: ['objective', 'divider', 'bloom'] },
    objective: { vb: '0 0 412 278', show: ['objective'] },
    bloom: { vb: '428 0 412 278', show: ['bloom'] },
  },
  structure: {
    both: { vb: '0 0 840 282', show: ['arch', 'divider', 'writing'] },
    arch: { vb: '0 0 410 282', show: ['arch'] },
    writing: { vb: '426 0 414 282', show: ['writing'] },
  },
  dictation: {
    both: { vb: '0 0 840 288', show: ['grades', 'divider', 'top12'] },
    grades: { vb: '0 0 408 288', show: ['grades'] },
    top12: { vb: '422 0 418 288', show: ['top12'] },
  },
};

function escHtml(str: string): string {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function serializeStandaloneSvg(svg: SVGSVGElement, title: string): string {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

  const rootStyles = getComputedStyle(document.documentElement);
  const bgColor = rootStyles.getPropertyValue('--surface').trim() || '#FFFDF9';

  const origNodes = Array.from(svg.querySelectorAll('*'));
  const cloneNodes = Array.from(clone.querySelectorAll('*'));

  for (let i = 0; i < origNodes.length; i++) {
    const o = origNodes[i];
    const c = cloneNodes[i] as SVGElement;
    if (!c) continue;
    const cs = getComputedStyle(o);
    if (cs.display === 'none') {
      c.setAttribute('display', 'none');
      continue;
    }
    const tag = o.tagName.toLowerCase();
    if (tag === 'text' || tag === 'tspan') {
      c.setAttribute('fill', cs.fill);
      c.setAttribute('font-family', cs.fontFamily);
      c.setAttribute('font-size', cs.fontSize);
      c.setAttribute('font-weight', cs.fontWeight);
    } else if (
      tag === 'rect' ||
      tag === 'circle' ||
      tag === 'path' ||
      tag === 'line' ||
      tag === 'polyline' ||
      tag === 'polygon'
    ) {
      if (cs.fill) c.setAttribute('fill', cs.fill);
      if (cs.stroke && cs.stroke !== 'none') {
        c.setAttribute('stroke', cs.stroke);
        c.setAttribute('stroke-width', cs.strokeWidth);
        if (cs.strokeDasharray && cs.strokeDasharray !== 'none') {
          c.setAttribute('stroke-dasharray', cs.strokeDasharray);
        }
      }
      if (cs.opacity && cs.opacity !== '1') {
        c.setAttribute('opacity', cs.opacity);
      }
    }
    c.removeAttribute('class');
    c.removeAttribute('tabindex');
  }

  // Insert paper background rect for crisp slide pasting
  const vb = (clone.getAttribute('viewBox') || '0 0 840 300').split(/\s+/).map(Number);
  const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bgRect.setAttribute('x', String(vb[0] || 0));
  bgRect.setAttribute('y', String(vb[1] || 0));
  bgRect.setAttribute('width', String(vb[2] || 840));
  bgRect.setAttribute('height', String(vb[3] || 300));
  bgRect.setAttribute('fill', bgColor);
  clone.insertBefore(bgRect, clone.firstChild);

  const titleEl = document.createElementNS('http://www.w3.org/2000/svg', 'title');
  titleEl.textContent = title;
  clone.insertBefore(titleEl, clone.firstChild);

  return `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(clone)}`;
}

export function initInteractiveCharts(root: ParentNode = document): void {
  const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-ic-chart]'));

  cards.forEach((card) => {
    if (card.dataset.icReady === '1') return;
    card.dataset.icReady = '1';

    const kind = card.dataset.icKind || '';
    const defaultKey = card.dataset.icDefault || '';
    const readout = card.querySelector<HTMLElement>('[data-ic-readout]');

    let items: ChartItemInfo[] = [];
    try {
      items = JSON.parse(card.dataset.icItems || '[]');
    } catch {
      items = [];
    }
    const itemMap = new Map<string, ChartItemInfo>();
    items.forEach((it) => itemMap.set(it.key, it));

    let pinnedKey: string | null = defaultKey || null;

    function getActiveSvg(): SVGSVGElement | null {
      const visiblePanel = Array.from(card.querySelectorAll<HTMLElement>('[data-view-panel]')).find(
        (el) => !el.hidden
      );
      if (visiblePanel) return visiblePanel.querySelector('svg.ic-svg');
      return card.querySelector('svg.ic-svg');
    }

    function updateReadout(key: string, pinned: boolean) {
      const info = itemMap.get(key);
      if (!info || !readout) return;

      const metricsHtml = (info.metrics || [])
        .map((m) => {
          const idx = m.indexOf('：');
          if (idx > 0) {
            return `<span>${escHtml(m.slice(0, idx + 1))}<strong>${escHtml(m.slice(idx + 1))}</strong></span>`;
          }
          return `<span>${escHtml(m)}</span>`;
        })
        .join('');

      readout.innerHTML = `
        <div class="ic-readout-main">
          <span class="ic-readout-title">${escHtml(info.title)}</span>
          <span class="ic-readout-tag">${escHtml(info.tag)}</span>
          ${metricsHtml ? `<div class="ic-readout-metrics">${metricsHtml}</div>` : ''}
          ${info.desc ? `<div style="margin-block-start:0.25rem; font-size:0.81rem; color:var(--ink-secondary);">${escHtml(info.desc)}</div>` : ''}
        </div>
        <span class="ic-readout-hint">${pinned ? '已锁定 · 点击其他数据项切换' : '点击可锁定当前项'}</span>
      `;
    }

    function applySelection(key: string | null, pinned = false) {
      const svgs = Array.from(card.querySelectorAll<SVGSVGElement>('svg.ic-svg'));
      svgs.forEach((svg) => {
        const allItems = Array.from(svg.querySelectorAll<SVGGElement>('[data-item]'));
        if (!key) {
          svg.classList.remove('has-active');
          allItems.forEach((el) => el.classList.remove('is-active'));
          return;
        }
        svg.classList.add('has-active');

        // Special cross-highlighting for dictation grade -> top12 poems
        const linkedGrade = key.startsWith('gr-') ? key.slice(3) : null;

        allItems.forEach((el) => {
          const matchDirect = el.dataset.item === key;
          const matchCross = linkedGrade && el.dataset.poemGrade === linkedGrade;
          el.classList.toggle('is-active', Boolean(matchDirect || matchCross));
        });

        // Update dynamic crosshair for national bubble chart
        if (kind === 'national') {
          const info = itemMap.get(key);
          const chX = svg.querySelector<SVGLineElement>('[data-ch-x]');
          const chY = svg.querySelector<SVGLineElement>('[data-ch-y]');
          if (info && info.cx !== undefined && info.cy !== undefined && chX && chY) {
            chX.setAttribute('x1', String(info.cx));
            chX.setAttribute('x2', String(info.cx));
            chX.setAttribute('y1', String(info.cy));
            chY.setAttribute('y1', String(info.cy));
            chY.setAttribute('y2', String(info.cy));
            chY.setAttribute('x2', String(info.cx));
          }
        }
      });

      if (key) updateReadout(key, pinned);
    }

    // Bind interactive SVG nodes across all SVGs in this card
    const svgItems = Array.from(card.querySelectorAll<SVGGElement>('svg.ic-svg [data-item]'));
    svgItems.forEach((el) => {
      const key = el.dataset.item || '';

      const activate = (pin: boolean) => {
        if (pin) pinnedKey = key;
        applySelection(key, pin);

        // If textbook chart item is clicked on /textbooks/ page, sync the 6-volume tab panel!
        if (pin && el.dataset.volJump) {
          const volTab = document.getElementById(`vol-tab-${el.dataset.volJump}`);
          if (volTab) {
            volTab.click();
          }
        }
      };

      el.addEventListener('mouseenter', () => activate(false));
      el.addEventListener('focus', () => activate(false));
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        activate(true);
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate(true);
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          const parentSvg = el.closest('svg');
          if (!parentSvg) return;
          const visiblePeers = Array.from(parentSvg.querySelectorAll<SVGGElement>('[data-item]')).filter(
            (n) => getComputedStyle(n).display !== 'none'
          );
          const idx = visiblePeers.indexOf(el);
          if (idx < 0) return;
          const delta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
          const next = visiblePeers[(idx + delta + visiblePeers.length) % visiblePeers.length];
          next?.focus();
        }
      });
    });

    // Restore pinned selection when mouse leaves SVG
    card.querySelectorAll('svg.ic-svg').forEach((svg) => {
      svg.addEventListener('mouseleave', () => {
        if (pinnedKey) applySelection(pinnedKey, true);
      });
    });

    // Mode switching (pan/zoom viewBox or swap panels)
    const modeBtns = Array.from(card.querySelectorAll<HTMLButtonElement>('[data-ic-mode]'));
    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.icMode || '';
        modeBtns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });

        if (kind === 'national') {
          card.querySelectorAll<HTMLElement>('[data-view-panel]').forEach((panel) => {
            panel.hidden = panel.dataset.viewPanel !== mode;
          });
          if (pinnedKey) applySelection(pinnedKey, true);
          return;
        }

        const spec = MODE_VIEWBOX[kind]?.[mode];
        const svg = card.querySelector<SVGSVGElement>('svg.ic-svg');
        if (spec && svg) {
          svg.setAttribute('viewBox', spec.vb);
          svg.querySelectorAll<SVGGElement>('[data-panel]').forEach((g) => {
            const pName = g.dataset.panel || '';
            (g as unknown as HTMLElement).style.display = spec.show.includes(pName) ? '' : 'none';
          });
        }
      });
    });

    // National duration filter chips
    const durBtns = Array.from(card.querySelectorAll<HTMLButtonElement>('[data-dur-filter]'));
    durBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const dur = btn.dataset.durFilter || 'all';
        durBtns.forEach((b) => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        card.querySelectorAll<SVGSVGElement>('svg.ic-svg').forEach((svg) => {
          const nodes = Array.from(svg.querySelectorAll<SVGGElement>('[data-dur]'));
          if (dur === 'all') {
            svg.classList.remove('has-active');
            nodes.forEach((n) => n.classList.remove('is-active'));
            if (pinnedKey) applySelection(pinnedKey, true);
          } else {
            svg.classList.add('has-active');
            let firstMatch: string | null = null;
            nodes.forEach((n) => {
              const ok = n.dataset.dur === dur;
              n.classList.toggle('is-active', ok);
              if (ok && !firstMatch) firstMatch = n.dataset.item || null;
            });
            if (firstMatch) updateReadout(firstMatch, false);
          }
        });
      });
    });

    // Policy leverage slider
    const simInput = card.querySelector<HTMLInputElement>('[data-policy-sim]');
    const simGap = card.querySelector<HTMLElement>('[data-policy-gap]');
    const simOut = card.querySelector<HTMLElement>('[data-policy-out]');
    if (simInput && simGap && simOut) {
      const updateSim = () => {
        const gap = Number(simInput.value || 8);
        const pct850 = ((gap / 850) * 100).toFixed(2);
        const pct720 = ((gap / 720) * 100).toFixed(2);
        const eqOld = ((gap / 720) * 850).toFixed(1);
        simGap.textContent = `+${gap} 分`;
        simOut.innerHTML = `
          <span>2025 旧制总分拉动 <strong>+${pct850}%</strong></span>
          <span>2027 新制总分拉动 <strong>+${pct720}%</strong></span>
          <span>相当于旧制 <strong>+${eqOld} 分</strong> 含金量（+18.1% 杠杆）</span>
        `;
      };
      simInput.addEventListener('input', updateSim);
      updateSim();
    }

    // Embedded data table toggle
    const tblBtn = card.querySelector<HTMLButtonElement>('[data-ic-toggle-table]');
    const drawer = card.querySelector<HTMLElement>('.ic-table-drawer');
    if (tblBtn && drawer) {
      tblBtn.addEventListener('click', () => {
        const willOpen = drawer.hidden;
        drawer.hidden = !willOpen;
        tblBtn.setAttribute('aria-expanded', String(willOpen));
        tblBtn.textContent = willOpen ? '收起数据表' : '数据表';
        if (willOpen) {
          enhanceTables(drawer);
        }
      });
    }

    // Standalone SVG download
    const exportBtn = card.querySelector<HTMLButtonElement>('[data-ic-export-svg]');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const svg = getActiveSvg();
        if (!svg) return;
        const chartTitle = card.querySelector('.ic-title')?.textContent?.trim() || `三晋语研_${kind}`;
        const xml = serializeStandaloneSvg(svg, chartTitle);
        const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${chartTitle.replace(/[\\/:*?"<>|]/g, '_')}.svg`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);

        const orig = exportBtn.textContent;
        exportBtn.textContent = '已导出 ✓';
        setTimeout(() => {
          exportBtn.textContent = orig;
        }, 1600);
      });
    }

    // Live interactive zoom modal (clones live chart into dialog, no static screenshots!)
    const zoomBtn = card.querySelector<HTMLButtonElement>('[data-ic-zoom]');
    if (zoomBtn) {
      zoomBtn.addEventListener('click', () => {
        const dlg = document.getElementById('chart-zoom-dialog') as HTMLDialogElement | null;
        const host = document.getElementById('chart-zoom-host');
        const cap = document.getElementById('chart-zoom-caption');
        if (!dlg || !host) return;

        host.innerHTML = '';
        const clone = card.cloneNode(true) as HTMLElement;
        delete clone.dataset.icReady;
        clone.classList.remove('ic-card--compact');
        clone.querySelector('[data-ic-zoom]')?.remove();
        // Reset any already-enhanced data tables inside clone before re-initializing
        clone.querySelectorAll<HTMLTableElement>('table[data-itbl-ready]').forEach((t) => {
          delete t.dataset.itblReady;
        });
        host.appendChild(clone);
        if (cap) {
          cap.textContent = card.querySelector('.ic-title')?.textContent?.trim() || '交互矢量图表精览';
        }
        dlg.showModal();
        initInteractiveCharts(host);
      });
    }

    // Initial selection state
    if (defaultKey) {
      applySelection(defaultKey, true);
    }
  });
}
