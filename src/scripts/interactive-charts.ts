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
  const bgColor = rootStyles.getPropertyValue('--bg').trim() || '#F7F3EB';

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

  const vb = (clone.getAttribute('viewBox') || '0 0 760 280').split(/\s+/).map(Number);
  const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bgRect.setAttribute('x', String(vb[0] || 0));
  bgRect.setAttribute('y', String(vb[1] || 0));
  bgRect.setAttribute('width', String(vb[2] || 760));
  bgRect.setAttribute('height', String(vb[3] || 280));
  bgRect.setAttribute('fill', bgColor);
  clone.insertBefore(bgRect, clone.firstChild);

  const titleEl = document.createElementNS('http://www.w3.org/2000/svg', 'title');
  titleEl.textContent = title;
  clone.insertBefore(titleEl, clone.firstChild);

  return `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(clone)}`;
}

export function initInteractiveCharts(root: ParentNode = document): void {
  const figures = Array.from(root.querySelectorAll<HTMLElement>('[data-ic-chart]'));

  figures.forEach((fig) => {
    if (fig.dataset.icReady === '1') return;
    fig.dataset.icReady = '1';

    const kind = fig.dataset.icKind || '';
    const stage = fig.querySelector<HTMLElement>('.ic-stage');
    const tooltip = fig.querySelector<HTMLElement>('[data-ic-tooltip]');

    let items: ChartItemInfo[] = [];
    try {
      items = JSON.parse(fig.dataset.icItems || '[]');
    } catch {
      items = [];
    }
    const itemMap = new Map<string, ChartItemInfo>();
    items.forEach((it) => itemMap.set(it.key, it));

    let pinnedEl: SVGGElement | null = null;

    function getActiveSvg(): SVGSVGElement | null {
      const visiblePanel = Array.from(fig.querySelectorAll<HTMLElement>('[data-ic-panel]')).find(
        (el) => !el.hidden
      );
      if (visiblePanel) return visiblePanel.querySelector('svg.ic-svg');
      return fig.querySelector('svg.ic-svg');
    }

    function positionTooltip(targetEl: SVGGElement) {
      if (!stage || !tooltip) return;
      const stageRect = stage.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      const ttW = tooltip.offsetWidth || 260;
      const ttH = tooltip.offsetHeight || 100;

      // 优先放在元素右侧或上方，边缘自动翻转防裁切
      let left = targetRect.right - stageRect.left + 12;
      if (left + ttW > stageRect.width - 8) {
        left = targetRect.left - stageRect.left - ttW - 12;
      }
      if (left < 8) {
        left = Math.max(8, Math.min(stageRect.width - ttW - 8, (targetRect.left + targetRect.right) / 2 - stageRect.left - ttW / 2));
      }

      let top = targetRect.top - stageRect.top + targetRect.height / 2 - ttH / 2;
      if (top < 6) top = 6;
      if (top + ttH > stageRect.height - 6) {
        top = Math.max(6, stageRect.height - ttH - 6);
      }

      tooltip.style.left = `${Math.round(left)}px`;
      tooltip.style.top = `${Math.round(top)}px`;
    }

    function showItem(el: SVGGElement, pin = false) {
      const key = el.dataset.item || '';
      const info = itemMap.get(key);
      const svg = el.closest('svg');
      if (!info || !svg) return;

      if (pin) pinnedEl = el;

      svg.classList.add('has-hover');
      svg.querySelectorAll<SVGGElement>('[data-item]').forEach((n) => {
        n.classList.toggle('is-active', n.dataset.item === key);
      });

      // 动态更新图 5 十字准星
      if (kind === 'national' && info.cx !== undefined && info.cy !== undefined) {
        const chX = svg.querySelector<SVGLineElement>('[data-ch-x]');
        const chY = svg.querySelector<SVGLineElement>('[data-ch-y]');
        if (chX && chY) {
          chX.setAttribute('x1', String(info.cx));
          chX.setAttribute('x2', String(info.cx));
          chX.setAttribute('y1', String(info.cy));
          chY.setAttribute('y1', String(info.cy));
          chY.setAttribute('y2', String(info.cy));
          chY.setAttribute('x2', String(info.cx));
        }
      }

      if (tooltip) {
        const metricsHtml = (info.metrics || [])
          .map((m) => {
            const idx = m.indexOf('：');
            if (idx > 0) {
              return `<span>${escHtml(m.slice(0, idx + 1))}<strong>${escHtml(m.slice(idx + 1))}</strong></span>`;
            }
            return `<span>${escHtml(m)}</span>`;
          })
          .join('');

        tooltip.innerHTML = `
          <div class="ic-tt-head">
            <span class="ic-tt-title">${escHtml(info.title)}</span>
            <span class="ic-tt-tag">${escHtml(info.tag)}</span>
          </div>
          ${metricsHtml ? `<div class="ic-tt-metrics">${metricsHtml}</div>` : ''}
          ${info.desc ? `<p class="ic-tt-desc">${escHtml(info.desc)}</p>` : ''}
        `;
        tooltip.classList.add('is-visible');
        positionTooltip(el);
      }
    }

    function clearHover(force = false) {
      if (!force && pinnedEl) {
        showItem(pinnedEl, true);
        return;
      }
      pinnedEl = null;
      fig.querySelectorAll<SVGSVGElement>('svg.ic-svg').forEach((svg) => {
        svg.classList.remove('has-hover');
        svg.querySelectorAll<SVGGElement>('[data-item]').forEach((n) => n.classList.remove('is-active'));
      });
      tooltip?.classList.remove('is-visible');
    }

    // 绑定所有 SVG 交互图元
    fig.querySelectorAll<SVGGElement>('svg.ic-svg [data-item]').forEach((el) => {
      el.addEventListener('mouseenter', () => showItem(el, false));
      el.addEventListener('focus', () => showItem(el, false));
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (pinnedEl === el) {
          clearHover(true);
        } else {
          showItem(el, true);
        }
        if (el.dataset.volJump) {
          document.getElementById(`vol-tab-${el.dataset.volJump}`)?.click();
        }
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          showItem(el, true);
          if (el.dataset.volJump) {
            document.getElementById(`vol-tab-${el.dataset.volJump}`)?.click();
          }
        } else if (e.key === 'Escape') {
          clearHover(true);
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          const parentSvg = el.closest('svg');
          if (!parentSvg) return;
          const peers = Array.from(parentSvg.querySelectorAll<SVGGElement>('[data-item]'));
          const idx = peers.indexOf(el);
          if (idx < 0) return;
          const delta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
          peers[(idx + delta + peers.length) % peers.length]?.focus();
        }
      });
    });

    stage?.addEventListener('mouseleave', () => clearHover(false));
    stage?.addEventListener('click', () => clearHover(true));

    // 单行页签切换（遵循 tabs 规范：键盘左右键自动跟焦切页）
    const tabs = Array.from(fig.querySelectorAll<HTMLButtonElement>('[data-ic-tab]'));
    const panels = Array.from(fig.querySelectorAll<HTMLElement>('[data-ic-panel]'));
    const legends = Array.from(fig.querySelectorAll<HTMLElement>('[data-ic-legend]'));

    function selectTab(tab: HTMLButtonElement) {
      const targetId = tab.dataset.icTab || '';
      clearHover(true);
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.setAttribute('tabindex', on ? '0' : '-1');
      });
      tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      panels.forEach((p) => {
        p.hidden = p.dataset.icPanel !== targetId;
      });
      legends.forEach((leg) => {
        leg.hidden = leg.dataset.icLegend !== targetId;
      });
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => selectTab(tab));
      tab.addEventListener('keydown', (e) => {
        let nextIdx = -1;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabs.length - 1;
        if (nextIdx >= 0) {
          e.preventDefault();
          tabs[nextIdx].focus();
          selectTab(tabs[nextIdx]);
        }
      });
    });

    // 政策分差试算滑块
    const simInput = fig.querySelector<HTMLInputElement>('[data-policy-sim]');
    const simGap = fig.querySelector<HTMLElement>('[data-policy-gap]');
    const simOut = fig.querySelector<HTMLElement>('[data-policy-out]');
    if (simInput && simGap && simOut) {
      const updateSim = () => {
        const gap = Number(simInput.value || 8);
        const pct850 = ((gap / 850) * 100).toFixed(2);
        const pct720 = ((gap / 720) * 100).toFixed(2);
        const eqOld = ((gap / 720) * 850).toFixed(1);
        simGap.textContent = `+${gap} 分`;
        simOut.innerHTML = `
          <span>850 分旧制拉动 <strong>+${pct850}%</strong></span>
          <span>720 分新制拉动 <strong>+${pct720}%</strong></span>
          <span>折合旧制 <strong>+${eqOld} 分</strong> 含金量（+18.1% 杠杆）</span>
        `;
      };
      simInput.addEventListener('input', updateSim);
      updateSim();
    }

    // 展开/收起内置数据表
    const tblBtn = fig.querySelector<HTMLButtonElement>('[data-ic-toggle-table]');
    const drawer = fig.querySelector<HTMLElement>('.ic-table-drawer');
    if (tblBtn && drawer) {
      tblBtn.addEventListener('click', () => {
        const willOpen = drawer.hidden;
        drawer.hidden = !willOpen;
        tblBtn.setAttribute('aria-expanded', String(willOpen));
        tblBtn.textContent = willOpen ? '收起数据表' : '查看数据表';
        if (willOpen) enhanceTables(drawer);
      });
    }

    // 导出独立 SVG
    const exportBtn = fig.querySelector<HTMLButtonElement>('[data-ic-export-svg]');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const svg = getActiveSvg();
        if (!svg) return;
        const chartTitle = fig.querySelector('.ic-title')?.textContent?.trim() || `三晋语研_${kind}`;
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
        setTimeout(() => { exportBtn.textContent = orig; }, 1600);
      });
    }

    // 放大精览弹窗
    const zoomBtn = fig.querySelector<HTMLButtonElement>('[data-ic-zoom]');
    if (zoomBtn) {
      zoomBtn.addEventListener('click', () => {
        const dlg = document.getElementById('chart-zoom-dialog') as HTMLDialogElement | null;
        const host = document.getElementById('chart-zoom-host');
        const cap = document.getElementById('chart-zoom-caption');
        if (!dlg || !host) return;

        host.innerHTML = '';
        const clone = fig.cloneNode(true) as HTMLElement;
        delete clone.dataset.icReady;
        clone.classList.remove('ic-figure--compact');
        clone.querySelector('[data-ic-zoom]')?.remove();
        clone.querySelectorAll<HTMLTableElement>('table[data-itbl-ready]').forEach((t) => {
          delete t.dataset.itblReady;
        });
        host.appendChild(clone);
        if (cap) cap.textContent = fig.querySelector('.ic-title')?.textContent?.trim() || '交互矢量图表精览';
        dlg.showModal();
        initInteractiveCharts(host);
      });
    }
  });
}
