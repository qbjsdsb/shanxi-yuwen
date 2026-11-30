const zhCollator = new Intl.Collator('zh-CN', { numeric: true, sensitivity: 'base' });
const reducedMotionQuery = typeof window !== 'undefined'
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : null;

const GRADE_ORDER: Record<string, number> = {
  '七上': 1,
  '七年级上': 1,
  '七下': 2,
  '七年级下': 2,
  '八上': 3,
  '八年级上': 3,
  '八下': 4,
  '八年级下': 4,
  '九上': 5,
  '九年级上': 5,
  '九下': 6,
  '九年级下': 6,
  '全开放': 7,
};

let tableSeq = 0;

function parseSortableNumber(cell: HTMLTableCellElement): number | null {
  if (cell.dataset.value !== undefined && cell.dataset.value !== '') {
    const raw = Number(cell.dataset.value);
    if (!Number.isNaN(raw)) return raw;
  }

  const txt = (cell.textContent || '').trim();
  if (!txt) return null;

  // Grade ordering (七上 -> 九下)
  for (const [k, v] of Object.entries(GRADE_ORDER)) {
    if (txt.startsWith(k)) return v;
  }

  // Tier ordering (T0 / T1 / T2)
  const tierMatch = txt.match(/^T(\d+)/i);
  if (tierMatch) return Number(tierMatch[1]);

  // File size (e.g., 2.1 MB / 345 KB)
  const sizeMatch = txt.match(/^(\d+(?:\.\d+)?)\s*(B|KB|MB|GB)$/i);
  if (sizeMatch) {
    const n = Number(sizeMatch[1]);
    const u = sizeMatch[2].toUpperCase();
    const mult = u === 'GB' ? 1e9 : u === 'MB' ? 1e6 : u === 'KB' ? 1e3 : 1;
    return n * mult;
  }

  // Leading numeric value (e.g., 2026, 84.2%, 40分, 16空, 150分钟, 0.83%, 3次, #01)
  const numMatch = txt.match(/^[~≈约#]*\s*(-?\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:%|分|空|次|字|项|分钟|年|篇|部|题|届)?/);
  if (numMatch && txt.length <= 24) {
    const n = Number(numMatch[1].replaceAll(',', ''));
    if (!Number.isNaN(n)) return n;
  }

  return null;
}

function reorderRows(tbody: HTMLTableSectionElement, orderedRows: HTMLTableRowElement[]): void {
  const hasMoveBefore = Object.hasOwn(Element.prototype, 'moveBefore');
  for (const row of orderedRows) {
    if (hasMoveBefore) {
      (tbody as unknown as { moveBefore(node: Node, child: Node | null): void }).moveBefore(row, null);
    } else {
      tbody.append(row);
    }
  }
}

function tableToMarkdown(table: HTMLTableElement): string {
  const headers = Array.from(table.tHead?.rows[0]?.cells || []).map((c) =>
    (c.textContent || '').replace(/\s+/g, ' ').trim()
  );
  const bodyRows = Array.from(table.tBodies[0]?.rows || [])
    .filter((r) => !r.hidden && !r.classList.contains('itbl-empty-row'))
    .map((r) =>
      Array.from(r.cells).map((c) =>
        (c.textContent || '').replace(/\s+/g, ' ').replaceAll('|', '\\|').trim()
      )
    );

  const lines: string[] = [];
  if (headers.length > 0) {
    lines.push(`| ${headers.join(' | ')} |`);
    lines.push(`| ${headers.map(() => '---').join(' | ')} |`);
  }
  bodyRows.forEach((row) => lines.push(`| ${row.join(' | ')} |`));
  return lines.join('\n');
}

function tableToCsv(table: HTMLTableElement): string {
  const escCsv = (val: string) => `"${val.replaceAll('"', '""')}"`;
  const lines: string[] = [];
  const headers = Array.from(table.tHead?.rows[0]?.cells || []).map((c) =>
    escCsv((c.textContent || '').replace(/\s+/g, ' ').trim())
  );
  if (headers.length > 0) lines.push(headers.join(','));
  Array.from(table.tBodies[0]?.rows || [])
    .filter((r) => !r.hidden && !r.classList.contains('itbl-empty-row'))
    .forEach((r) => {
      const cells = Array.from(r.cells).map((c) =>
        escCsv((c.textContent || '').replace(/\s+/g, ' ').trim())
      );
      lines.push(cells.join(','));
    });
  return '\uFEFF' + lines.join('\n');
}

export function enhanceTables(root: ParentNode = document): void {
  const tables = Array.from(root.querySelectorAll<HTMLTableElement>('table'));

  tables.forEach((table) => {
    if (table.dataset.itblReady === '1' || table.dataset.noEnhance === '1') return;
    const thead = table.tHead;
    const tbody = table.tBodies[0];
    if (!thead || !tbody || thead.rows.length === 0 || tbody.rows.length < 2) return;

    table.dataset.itblReady = '1';
    tableSeq += 1;
    if (!table.id) table.id = `itbl-${tableSeq}`;

    const isPresTable = table.classList.contains('pres-table');
    const isProseTable = Boolean(table.closest('.prose'));
    const hasExternalFilter = table.dataset.externalFilter === 'true';
    const dataRows = Array.from(tbody.rows);
    const colCount = thead.rows[0].cells.length;

    // 1. Ensure accessible scrollable wrapper (.table-wrap) and optional .itbl-shell
    let wrap = table.parentElement?.classList.contains('table-wrap') || table.parentElement?.classList.contains('pres-table-wrap')
      ? table.parentElement
      : null;

    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'table-wrap';
      table.parentNode?.insertBefore(wrap, table);
      wrap.appendChild(table);
    }

    if (!wrap.hasAttribute('tabindex')) wrap.setAttribute('tabindex', '0');
    if (!wrap.hasAttribute('role')) wrap.setAttribute('role', 'region');
    if (!wrap.hasAttribute('aria-label') && !wrap.hasAttribute('aria-labelledby')) {
      const caption = table.caption;
      if (caption) {
        if (!caption.id) caption.id = `${table.id}-cap`;
        wrap.setAttribute('aria-labelledby', caption.id);
      } else {
        wrap.setAttribute('aria-label', '交互数据表格');
      }
    }

    let shell = wrap.parentElement?.classList.contains('itbl-shell') ? wrap.parentElement : null;
    if (!shell && !isPresTable) {
      shell = document.createElement('div');
      shell.className = 'itbl-shell';
      wrap.parentNode?.insertBefore(shell, wrap);
      shell.appendChild(wrap);
    }

    // 2. Visually hidden live status announcer (already in DOM before updates)
    const statusEl = document.createElement('p');
    statusEl.className = 'visually-hidden';
    statusEl.setAttribute('role', 'status');
    (shell || wrap).appendChild(statusEl);

    // 3. Detect column data types & upgrade headers with <button commandfor command="--sort">
    const headerCells = Array.from(thead.rows[0].cells);
    headerCells.forEach((th, colIdx) => {
      const label = (th.textContent || '').trim();
      if (!label || th.dataset.sortable === 'false' || /获取方式|操作/.test(label)) {
        return;
      }

      // Auto-infer numeric column type if not explicitly declared
      if (!th.dataset.type) {
        let numHits = 0;
        let nonEmpty = 0;
        for (const r of dataRows) {
          const cell = r.cells[colIdx];
          if (!cell) continue;
          const t = (cell.textContent || '').trim();
          if (!t) continue;
          nonEmpty++;
          const parsed = parseSortableNumber(cell);
          if (parsed !== null) {
            numHits++;
            cell.dataset.sortNum = String(parsed);
          }
        }
        if (nonEmpty > 0 && numHits / nonEmpty >= 0.7) {
          th.dataset.type = 'number';
        }
      } else if (th.dataset.type === 'number') {
        for (const r of dataRows) {
          const cell = r.cells[colIdx];
          if (!cell) continue;
          const parsed = parseSortableNumber(cell);
          if (parsed !== null) cell.dataset.sortNum = String(parsed);
        }
      }

      // Wrap header label inside native <button type="button"> using Invoker Commands
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sort-btn';
      btn.setAttribute('commandfor', table.id);
      btn.setAttribute('command', '--sort');
      btn.innerHTML = `<span>${label}</span><span class="sort-ind" aria-hidden="true"></span>`;
      th.textContent = '';
      th.appendChild(btn);
    });

    function sortBy(button: HTMLButtonElement) {
      const th = button.closest('th');
      if (!th) return;
      const colIdx = th.cellIndex;
      const colType = th.dataset.type || 'text';
      const direction = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';

      headerCells.forEach((h) => h.removeAttribute('aria-sort'));
      th.setAttribute('aria-sort', direction);

      const factor = direction === 'ascending' ? 1 : -1;
      const sortableRows = Array.from(tbody!.rows).filter((r) => !r.classList.contains('itbl-empty-row'));
      const emptyRow = tbody!.querySelector<HTMLTableRowElement>('tr.itbl-empty-row');

      const keyed = sortableRows.map((row) => {
        const cell = row.cells[colIdx];
        if (!cell) return { row, num: Number.NEGATIVE_INFINITY, str: '' };
        if (colType === 'number') {
          const num = cell.dataset.sortNum !== undefined
            ? Number(cell.dataset.sortNum)
            : (parseSortableNumber(cell) ?? Number.NEGATIVE_INFINITY);
          return { row, num, str: (cell.textContent || '').trim() };
        }
        return {
          row,
          num: 0,
          str: (cell.dataset.value ?? cell.textContent ?? '').trim(),
        };
      });

      keyed.sort((a, b) => {
        if (colType === 'number') {
          if (a.num !== b.num) return factor * (a.num - b.num);
        }
        return factor * zhCollator.compare(a.str, b.str);
      });

      const ordered = keyed.map((k) => k.row);
      if (emptyRow) ordered.push(emptyRow);

      const apply = () => reorderRows(tbody!, ordered);
      const canAnimate = !reducedMotionQuery?.matches && sortableRows.length <= 45;
      const scopedStart = (table as unknown as { startViewTransition?: (cb: () => void) => void }).startViewTransition;

      if (canAnimate && typeof scopedStart === 'function') {
        try {
          scopedStart.call(table, apply);
        } catch {
          apply();
        }
      } else {
        apply();
      }

      const colName = button.querySelector('span')?.textContent?.trim() || '';
      const dirLabel = direction === 'ascending' ? '升序' : '降序';
      statusEl.textContent = `已按「${colName}」${dirLabel}排列，共 ${sortableRows.length} 行`;
    }

    // Wire invoker command listener (and feature-detected fallback only where unsupported)
    table.addEventListener('command', (event: Event) => {
      const ev = event as Event & { command?: string; source?: HTMLElement };
      if (ev.command === '--sort' && ev.source instanceof HTMLButtonElement) {
        sortBy(ev.source);
      }
    });

    if (!('commandForElement' in HTMLButtonElement.prototype)) {
      thead.querySelectorAll<HTMLButtonElement>('button[command="--sort"]').forEach((btn) => {
        btn.addEventListener('click', () => sortBy(btn));
      });
    }

    // 4. Click-to-pin row highlight (super handy on desktop and classroom projection)
    tbody.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (target.closest('a, button, input, select, summary, label')) return;
      const tr = target.closest('tr');
      if (!tr || tr.classList.contains('itbl-empty-row')) return;
      tr.classList.toggle('is-pinned');
    });

    // 5. Build unobtrusive interactive toolbar for non-presentation tables
    if (shell && table.dataset.noToolbar !== '1' && dataRows.length >= 3) {
      const toolbar = document.createElement('div');
      toolbar.className = 'itbl-toolbar no-print';

      const left = document.createElement('div');
      left.className = 'itbl-toolbar-left';

      const meta = document.createElement('span');
      meta.className = 'itbl-meta';
      meta.textContent = `${dataRows.length} 行 · 点击表头排序，点击行可高亮标注`;

      if (!hasExternalFilter && dataRows.length >= 4) {
        const search = document.createElement('input');
        search.type = 'search';
        search.className = 'itbl-search';
        search.placeholder = '表内快速筛选关键词…';
        search.setAttribute('aria-label', '筛选当前表格行');

        const emptyRow = document.createElement('tr');
        emptyRow.className = 'itbl-empty-row';
        emptyRow.hidden = true;
        emptyRow.innerHTML = `<td colspan="${colCount}">未找到匹配该关键词的行</td>`;
        tbody.appendChild(emptyRow);

        search.addEventListener('input', () => {
          const q = search.value.trim().toLowerCase();
          let shown = 0;
          for (const r of dataRows) {
            const ok = !q || (r.textContent || '').toLowerCase().includes(q);
            r.hidden = !ok;
            if (ok) shown++;
          }
          emptyRow.hidden = shown > 0;
          meta.textContent = q
            ? `筛选命中 ${shown} / ${dataRows.length} 行`
            : `${dataRows.length} 行 · 点击表头排序，点击行可高亮标注`;
          statusEl.textContent = `当前表格显示 ${shown} / ${dataRows.length} 行`;
        });

        left.appendChild(search);
      }
      left.appendChild(meta);

      const actions = document.createElement('div');
      actions.className = 'itbl-toolbar-actions';

      // Wide table expand toggle inside long-form prose articles
      if (isProseTable && colCount >= 5) {
        const expandBtn = document.createElement('button');
        expandBtn.type = 'button';
        expandBtn.className = 'itbl-act-btn';
        expandBtn.setAttribute('aria-pressed', 'false');
        expandBtn.textContent = '宽表舒展';
        expandBtn.addEventListener('click', () => {
          const on = !shell!.classList.contains('is-wide-expanded');
          shell!.classList.toggle('is-wide-expanded', on);
          expandBtn.setAttribute('aria-pressed', String(on));
          expandBtn.textContent = on ? '恢复栏宽' : '宽表舒展';
        });
        actions.appendChild(expandBtn);
      }

      // Copy Markdown button
      const copyMdBtn = document.createElement('button');
      copyMdBtn.type = 'button';
      copyMdBtn.className = 'itbl-act-btn';
      copyMdBtn.textContent = '复制表格';
      copyMdBtn.title = '复制当前可见行（Markdown 格式）';
      copyMdBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(tableToMarkdown(table));
          copyMdBtn.classList.add('is-done');
          copyMdBtn.textContent = '已复制 ✓';
          statusEl.textContent = '已将当前表格内容复制到剪贴板';
          setTimeout(() => {
            copyMdBtn.classList.remove('is-done');
            copyMdBtn.textContent = '复制表格';
          }, 1600);
        } catch {
          copyMdBtn.textContent = '请手动复制';
        }
      });
      actions.appendChild(copyMdBtn);

      // Export CSV button
      const csvBtn = document.createElement('button');
      csvBtn.type = 'button';
      csvBtn.className = 'itbl-act-btn';
      csvBtn.textContent = 'CSV';
      csvBtn.title = '导出当前可见行到 Excel / CSV';
      csvBtn.addEventListener('click', () => {
        const csv = tableToCsv(table);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const capText = table.caption?.textContent?.trim() || `三晋语研表格_${table.id}`;
        a.download = `${capText.replace(/[\\/:*?"<>|]/g, '_').slice(0, 36)}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
      actions.appendChild(csvBtn);

      toolbar.appendChild(left);
      toolbar.appendChild(actions);
      shell.insertBefore(toolbar, wrap);
    }
  });
}
