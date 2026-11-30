import { initInteractiveCharts } from './interactive-charts';
import { enhanceTables } from './interactive-tables';

function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;
  const sync = () => {
    btn.classList.toggle('is-visible', window.scrollY > 460);
  };
  window.addEventListener('scroll', sync, { passive: true });
  sync();
  btn.addEventListener('click', () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
}

function initChartZoomDialog() {
  const dlg = document.getElementById('chart-zoom-dialog') as HTMLDialogElement | null;
  const closeBtn = document.getElementById('chart-zoom-close');
  const host = document.getElementById('chart-zoom-host');
  if (!dlg) return;

  closeBtn?.addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
  dlg.addEventListener('close', () => {
    if (host) host.innerHTML = '';
  });
}

function initScrollHideHeaderFallback() {
  // 遵循 content-first-noise-reduction：仅当不支持 CSS scroll-state 查询时启用轻量脚本降级
  if (typeof CSS !== 'undefined' && CSS.supports('container-type', 'scroll-state')) return;
  const header = document.getElementById('site-header');
  if (!header) return;
  let lastY = window.scrollY;
  window.addEventListener(
    'scroll',
    () => {
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const y = Math.max(0, Math.min(window.scrollY, maxY));
      if (Math.abs(y - lastY) < 6) return;
      const menuOpen = Boolean(document.querySelector('#site-menu:popover-open'));
      const shouldHide = !menuOpen && y > lastY && y > header.offsetHeight + 40;
      header.classList.toggle('is-scroll-hidden', shouldHide);
      lastY = y;
    },
    { passive: true }
  );
}

function boot() {
  initInteractiveCharts(document);
  enhanceTables(document);
  initBackToTop();
  initChartZoomDialog();
  initScrollHideHeaderFallback();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
