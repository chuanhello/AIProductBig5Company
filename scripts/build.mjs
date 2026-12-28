#!/usr/bin/env node
/**
 * Build script for AIProductBig5Company
 * Reads data/matrix.json, validates schema, and generates:
 *   1. index.html  (standalone editorial matrix page with PNG/PDF/MD/HTML export)
 *   2. README.md   (GitHub landing page with synced Markdown matrix, changelog & sources)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_PATH = path.join(ROOT, 'data', 'matrix.json');
const HTML_PATH = path.join(ROOT, 'index.html');
const README_PATH = path.join(ROOT, 'README.md');

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeMdCell(str) {
  return String(str ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, '<br>')
    .trim();
}

function formatDotDate(isoDate) {
  return String(isoDate).replace(/-/g, '.');
}

function validateData(data) {
  const isoDateRe = /^\d{4}-\d{2}-\d{2}$/;
  if (!isoDateRe.test(data.lastVerified)) {
    throw new Error(`Invalid lastVerified date: ${data.lastVerified}`);
  }
  if (!isoDateRe.test(data.lastContentChange)) {
    throw new Error(`Invalid lastContentChange date: ${data.lastContentChange}`);
  }
  if (!Array.isArray(data.columns) || data.columns.length === 0) {
    throw new Error('columns must be a non-empty array');
  }
  if (!Array.isArray(data.vendors) || data.vendors.length === 0) {
    throw new Error('vendors must be a non-empty array');
  }
  const colIds = data.columns.map((c) => c.id);
  for (const vendor of data.vendors) {
    if (!vendor.id || !vendor.name) {
      throw new Error(`Vendor missing id or name: ${JSON.stringify(vendor)}`);
    }
    for (const colId of colIds) {
      const cell = vendor.cells?.[colId];
      if (!cell || typeof cell.title !== 'string' || !cell.title.trim()) {
        throw new Error(`Vendor "${vendor.name}" missing non-empty title for column "${colId}"`);
      }
      if (typeof cell.description !== 'string') {
        throw new Error(`Vendor "${vendor.name}" description must be a string for column "${colId}"`);
      }
    }
    if (!Array.isArray(vendor.sources) || vendor.sources.length === 0) {
      throw new Error(`Vendor "${vendor.name}" must include at least one source`);
    }
    for (const src of vendor.sources) {
      if (!src.label || !/^https?:\/\//.test(src.url)) {
        throw new Error(`Invalid source in vendor "${vendor.name}": ${JSON.stringify(src)}`);
      }
    }
  }
  if (!Array.isArray(data.changelog) || data.changelog.length === 0) {
    throw new Error('changelog must be a non-empty array');
  }
}

function renderHtml(data) {
  const { meta, columns, vendors, changelog, lastVerified, lastContentChange } = data;
  const dotDate = formatDotDate(lastVerified);

  const theadCols = columns
    .map((col) => {
      const cls = col.groupClass ? ` class="${escapeHtml(col.groupClass)}"` : '';
      return `                    <th${cls} style="width: ${escapeHtml(col.width)};">
                        <div class="editable th-title">${escapeHtml(col.title)}</div>
                        <div class="editable th-sub">${escapeHtml(col.subtitle)}</div>
                    </th>`;
    })
    .join('\n');

  const tbodyRows = vendors
    .map((vendor) => {
      const cellsHtml = columns
        .map((col, idx) => {
          const cell = vendor.cells[col.id];
          const cls = col.groupClass ? ` class="${escapeHtml(col.groupClass)}"` : '';
          const titleClass = idx === 0 ? 'editable cell-title cell-title-chat' : 'editable cell-title';
          const descClass = idx === 0 ? 'editable sub-desc sub-desc-chat' : 'editable sub-desc';
          return `                    <td${cls}>
                        <div class="${titleClass}">${escapeHtml(cell.title)}</div>
                        <div class="${descClass}">${escapeHtml(cell.description)}</div>
                    </td>`;
        })
        .join('\n');

      return `                <!-- ${escapeHtml(vendor.name)} -->
                <tr data-vendor="${escapeHtml(vendor.id)}">
                    <td class="vendor-cell">
                        <div class="editable vendor-name">${escapeHtml(vendor.name)}</div>
                        <button type="button" onclick="deleteRow(this)" class="no-print edit-only row-action" title="刪除此列" aria-label="刪除 ${escapeHtml(vendor.name)}">✕</button>
                    </td>
${cellsHtml}
                </tr>`;
    })
    .join('\n');

  const changelogHtml = changelog
    .slice(0, 12)
    .map((entry) => {
      const items = (entry.changes || [])
        .map((item) => `                        <li>${escapeHtml(item)}</li>`)
        .join('\n');
      return `                <article class="log-entry">
                    <div class="log-entry-head">
                        <span class="log-date">${escapeHtml(entry.date)}</span>
                        <span class="log-summary">${escapeHtml(entry.summary)}</span>
                    </div>
                    <ul class="log-list">
${items}
                    </ul>
                </article>`;
    })
    .join('\n');

  const sourcesHtml = vendors
    .map((vendor) => {
      const links = vendor.sources
        .map(
          (src) =>
            `                            <li><a href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(src.label)}</a></li>`
        )
        .join('\n');
      return `                    <div class="source-group">
                        <h4>${escapeHtml(vendor.name)}</h4>
                        <ul>
${links}
                        </ul>
                    </div>`;
    })
    .join('\n');

  const creditHtml = meta.credit
    ? `\n                    <span class="meta-credit-sep" aria-hidden="true">|</span>\n                    <div class="editable meta-credit" id="meta-credit">${escapeHtml(meta.credit)}</div>`
    : '';

  return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(meta.pageTitle)}（${escapeHtml(dotDate)} 更新）</title>
    <meta name="description" content="${escapeHtml(meta.bottomLeft)}｜每日自動追蹤更新，最後查核：${escapeHtml(lastVerified)}">
    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%23141413'/%3E%3Crect x='4' y='4' width='24' height='24' rx='3' fill='none' stroke='%23C84B28' stroke-width='2' stroke-dasharray='4 2'/%3E%3Ctext x='16' y='21.5' text-anchor='middle' font-family='serif' font-weight='700' font-size='14' fill='%23F5F2EB'%3E5%3C/text%3E%3C/svg%3E">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@600;700;900&display=swap" rel="stylesheet" crossorigin="anonymous">
    <script defer src="https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/dist/html-to-image.js"></script>
    <style>
        :root {
            --bg-page: #E2DFD7;
            --bg-cream: #F5F2EB;
            --header-dark: #141413;
            --accent-terra: #C84B28;
            --accent-terra-hover: #B03E1F;
            --accent-terra-soft: #E07A5F;
            --row-odd: #EFECE6;
            --row-even: #F8F6F2;
            --vendor-bg: #EAE6DF;
            --text-main: #1D1D1B;
            --text-dark: #141413;
            --text-desc: #57534E;
            --text-sub: #6E6A63;
            --text-muted: #7A756C;
            --border-color: #DCD7CD;
        }

        *, *::before, *::after {
            box-sizing: border-box;
        }

        body {
            background-color: var(--bg-page);
            font-family: 'Noto Sans TC', 'Noto Sans CJK TC', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            color: var(--text-main);
            margin: 0;
            padding: 0 0 3rem;
            line-height: 1.5;
            -webkit-font-smoothing: antialiased;
        }

        .serif-title {
            font-family: 'Noto Serif TC', 'Noto Serif CJK TC', Georgia, serif;
        }

        /* 頂部控制工具列 */
        .toolbar {
            position: sticky;
            top: 0;
            z-index: 50;
            background-color: #1C1917;
            color: #F5F5F4;
            padding: 0.7rem 1.5rem;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.14);
            border-bottom: 1px solid #44403C;
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 0.75rem 1rem;
        }

        .toolbar-status {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 0.65rem;
        }

        .badge {
            display: inline-flex;
            align-items: center;
            gap: 0.4rem;
            padding: 0.25rem 0.65rem;
            border-radius: 4px;
            font-size: 0.75rem;
            font-weight: 600;
            letter-spacing: 0.02em;
        }

        .badge-view {
            background-color: rgba(20, 83, 45, 0.72);
            color: #DCFCE7;
            border: 1px solid rgba(74, 222, 128, 0.3);
        }

        .badge-edit {
            background-color: rgba(180, 83, 9, 0.85);
            color: #FEF3C7;
            border: 1px solid rgba(251, 191, 36, 0.35);
        }

        .status-dot {
            width: 7px;
            height: 7px;
            border-radius: 9999px;
            background-color: #4ADE80;
            display: inline-block;
        }

        .badge-edit .status-dot {
            background-color: #FBBF24;
        }

        .toolbar-meta {
            font-size: 0.8rem;
            color: #D6D3D1;
        }

        .toolbar-meta strong {
            color: #FFFFFF;
            font-weight: 600;
        }

        .toolbar-actions {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 0.5rem;
        }

        .btn {
            appearance: none;
            border: 1px solid #57534E;
            background-color: #292524;
            color: #E7E5E4;
            padding: 0.4rem 0.75rem;
            border-radius: 4px;
            font-family: inherit;
            font-size: 0.75rem;
            font-weight: 500;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 0.38rem;
            transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
            text-decoration: none;
        }

        .btn:hover {
            background-color: #44403C;
            color: #FFFFFF;
        }

        .btn:disabled {
            opacity: 0.6;
            cursor: wait;
        }

        .btn-primary {
            background-color: var(--accent-terra);
            border-color: var(--accent-terra);
            color: #FFFFFF;
            font-weight: 600;
        }

        .btn-primary:hover {
            background-color: var(--accent-terra-hover);
            border-color: var(--accent-terra-hover);
        }

        .btn-danger:hover {
            background-color: rgba(127, 29, 29, 0.75);
            border-color: #B91C1C;
        }

        .btn-active {
            border-color: #F97316;
            background-color: rgba(200, 75, 40, 0.22);
            color: #FFF7ED;
        }

        .indicator-dot {
            width: 8px;
            height: 8px;
            border-radius: 9999px;
            background-color: #F97316;
            display: inline-block;
        }

        .indicator-dot.off {
            background-color: #78716C;
        }

        .edit-only {
            display: none !important;
        }

        body.edit-mode .edit-only {
            display: inline-flex !important;
        }

        body.edit-mode button.row-action.edit-only {
            display: inline-block !important;
        }

        /* 簡報畫布容器 */
        .page-wrap {
            max-width: 1392px;
            margin: 1.5rem auto 0;
            padding: 0 1rem;
        }

        .slide-container {
            background-color: var(--bg-cream);
            max-width: 1360px;
            margin: 0 auto;
            padding: 2.05rem 2.9rem;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
            border-radius: 4px;
            position: relative;
        }

        /* 頂部眉標與標題 */
        .meta-top {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 1rem;
            font-size: 11px;
            letter-spacing: 0.2em;
            color: var(--text-muted);
            font-weight: 500;
            margin-bottom: 1.05rem;
            text-transform: uppercase;
        }

        .subtitle-row {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            margin-bottom: 0.35rem;
        }

        .subtitle-rule {
            width: 1.75rem;
            height: 1.5px;
            background-color: var(--accent-terra);
            display: inline-block;
            flex-shrink: 0;
        }

        .subtitle-text {
            font-size: 0.75rem;
            letter-spacing: 0.18em;
            color: var(--accent-terra);
            font-weight: 700;
            text-transform: uppercase;
        }

        .main-title {
            font-size: 2.2rem;
            line-height: 1.25;
            font-weight: 700;
            letter-spacing: -0.02em;
            margin: 0 0 1.2rem;
            color: var(--text-dark);
        }

        .main-title .accent {
            color: var(--accent-terra);
        }

        /* 表格響應式捲動層 */
        .table-scroll {
            width: 100%;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
        }

        /* 矩陣表格與虛線框設計 */
        .matrix-table {
            width: 100%;
            min-width: 1080px;
            border-collapse: separate;
            border-spacing: 0;
            table-layout: fixed;
        }

        .matrix-table th,
        .matrix-table td {
            padding: 0.95rem 1.1rem;
            vertical-align: middle;
            border-bottom: 1px solid var(--border-color);
            position: relative;
            word-break: break-word;
        }

        .matrix-table thead th {
            background-color: var(--header-dark);
            color: #FFFFFF;
            text-align: left;
            font-weight: 700;
            border-bottom: 2px solid var(--accent-terra);
            padding-top: 1.05rem;
            padding-bottom: 1.05rem;
        }

        .th-vendor {
            font-size: 16.5px;
            color: #E7E5E4;
            font-weight: 600;
        }

        .th-title {
            font-size: 15.75px;
            font-weight: 700;
            color: #FFFFFF;
            margin-bottom: 0.18rem;
            line-height: 1.3;
        }

        .th-sub {
            font-size: 12.5px;
            font-weight: 400;
            color: var(--accent-terra-soft);
            line-height: 1.35;
        }

        .matrix-table tbody tr:nth-child(odd) td {
            background-color: var(--row-odd);
        }

        .matrix-table tbody tr:nth-child(even) td {
            background-color: var(--row-even);
        }

        .matrix-table tbody tr td.vendor-cell {
            background-color: var(--vendor-bg);
            font-family: 'Noto Serif TC', 'Noto Serif CJK TC', Georgia, serif;
            color: var(--accent-terra);
            font-weight: 700;
            font-size: 1.32rem;
            line-height: 1.3;
            letter-spacing: -0.01em;
            width: 13%;
        }

        .cell-title {
            font-weight: 700;
            font-size: 17px;
            color: var(--text-dark);
            margin-bottom: 0.35rem;
            line-height: 1.35;
        }

        .cell-title-chat {
            font-size: 18px;
            margin-bottom: 0;
        }

        .sub-desc {
            font-size: 13.75px;
            color: var(--text-desc);
            line-height: 1.55;
        }

        .sub-desc-chat {
            font-size: 13.5px;
            color: var(--text-sub);
            margin-top: 0.25rem;
        }

        .sub-desc:empty {
            display: none;
        }

        /* 紅色虛線群組框 (1、2欄一組，4、5欄一組) */
        .dashed-box-active .col-group-1-left,
        .dashed-box-active .col-group-2-left {
            border-left: 2.5px dashed var(--accent-terra) !important;
        }

        .dashed-box-active .col-group-1-right,
        .dashed-box-active .col-group-2-right {
            border-right: 2.5px dashed var(--accent-terra) !important;
        }

        .dashed-box-active thead th.col-group-1-left,
        .dashed-box-active thead th.col-group-1-right,
        .dashed-box-active thead th.col-group-2-left,
        .dashed-box-active thead th.col-group-2-right {
            border-top: 2.5px dashed var(--accent-terra) !important;
        }

        .dashed-box-active tbody tr:last-child td.col-group-1-left,
        .dashed-box-active tbody tr:last-child td.col-group-1-right,
        .dashed-box-active tbody tr:last-child td.col-group-2-left,
        .dashed-box-active tbody tr:last-child td.col-group-2-right {
            border-bottom: 2.5px dashed var(--accent-terra) !important;
        }

        /* 頁尾 */
        .meta-bottom {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 0.5rem 1rem;
            font-size: 12.5px;
            color: var(--text-muted);
            margin-top: 1.45rem;
            padding-top: 0.45rem;
        }

        .meta-bottom-right-group {
            display: inline-flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 0.6rem;
        }

        .meta-bottom-right {
            letter-spacing: 0.14em;
            text-transform: uppercase;
            font-size: 11.5px;
            font-weight: 500;
        }

        .meta-credit-sep {
            color: #C2BCB2;
            font-size: 11.5px;
            user-select: none;
        }

        .meta-credit {
            font-size: 11.5px;
            font-weight: 500;
            letter-spacing: 0.04em;
            color: var(--text-sub);
            text-transform: none;
        }

        /* 互動編輯模式樣式 */
        [contenteditable="true"] {
            outline: none;
            transition: background-color 0.15s ease, box-shadow 0.15s ease;
            border-radius: 3px;
            cursor: text;
        }

        [contenteditable="true"]:hover {
            background-color: rgba(200, 75, 40, 0.07);
            box-shadow: 0 0 0 2px rgba(200, 75, 40, 0.16);
        }

        [contenteditable="true"]:focus {
            background-color: rgba(255, 255, 255, 0.92);
            color: #141413 !important;
            box-shadow: 0 0 0 2px var(--accent-terra);
        }

        .row-action {
            position: absolute;
            top: 0.45rem;
            left: 0.45rem;
            background: none;
            border: none;
            color: #A8A29E;
            font-size: 11px;
            cursor: pointer;
            opacity: 0;
            transition: opacity 0.2s, color 0.15s;
            padding: 2px 4px;
        }

        tr:hover .row-action {
            opacity: 1;
        }

        .row-action:hover {
            color: #DC2626;
        }

        /* 更新紀錄與來源查證區塊 (不列入列印與 PNG 匯出) */
        .details-panel {
            max-width: 1360px;
            margin: 1.5rem auto 0;
            background-color: #FAF8F4;
            border: 1px solid var(--border-color);
            border-radius: 4px;
            padding: 1.75rem 2.25rem;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.04);
        }

        .details-panel.collapsed {
            display: none;
        }

        .details-grid {
            display: grid;
            grid-template-columns: 1.25fr 1fr;
            gap: 2rem;
        }

        .details-heading {
            font-family: 'Noto Serif TC', 'Noto Serif CJK TC', Georgia, serif;
            font-size: 1.15rem;
            font-weight: 700;
            color: var(--text-dark);
            margin: 0 0 1rem;
            padding-bottom: 0.5rem;
            border-bottom: 2px solid var(--accent-terra);
            display: flex;
            justify-content: space-between;
            align-items: baseline;
        }

        .details-heading small {
            font-family: 'Noto Sans TC', 'Noto Sans CJK TC', sans-serif;
            font-size: 0.75rem;
            font-weight: 400;
            color: var(--text-muted);
        }

        .log-entry {
            margin-bottom: 1.1rem;
            padding-bottom: 1rem;
            border-bottom: 1px solid var(--border-color);
        }

        .log-entry:last-child {
            margin-bottom: 0;
            padding-bottom: 0;
            border-bottom: none;
        }

        .log-entry-head {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 0.6rem;
            margin-bottom: 0.5rem;
        }

        .log-date {
            font-size: 0.75rem;
            font-weight: 700;
            background-color: var(--header-dark);
            color: #FFFFFF;
            padding: 0.15rem 0.5rem;
            border-radius: 3px;
            letter-spacing: 0.04em;
        }

        .log-summary {
            font-size: 0.9rem;
            font-weight: 700;
            color: var(--text-dark);
        }

        .log-list {
            margin: 0;
            padding-left: 1.2rem;
            font-size: 0.84rem;
            color: var(--text-desc);
            line-height: 1.65;
        }

        .log-list li {
            margin-bottom: 0.35rem;
        }

        .sources-grid {
            display: grid;
            grid-template-columns: 1fr;
            gap: 0.85rem;
        }

        .source-group h4 {
            margin: 0 0 0.25rem;
            font-size: 0.86rem;
            font-weight: 700;
            color: var(--accent-terra);
        }

        .source-group ul {
            margin: 0;
            padding-left: 1.1rem;
            font-size: 0.8rem;
            line-height: 1.6;
        }

        .source-group a {
            color: #44403C;
            text-decoration: underline;
            text-underline-offset: 2px;
        }

        .source-group a:hover {
            color: var(--accent-terra);
        }

        /* Toast 提示 */
        .toast {
            position: fixed;
            bottom: 1.25rem;
            right: 1.25rem;
            background-color: #1C1917;
            color: #FFFFFF;
            padding: 0.65rem 1rem;
            border-radius: 5px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.22);
            font-size: 0.84rem;
            z-index: 100;
            opacity: 0;
            transform: translateY(6px);
            pointer-events: none;
            transition: opacity 0.22s ease, transform 0.22s ease;
        }

        .toast.show {
            opacity: 1;
            transform: translateY(0);
        }

        @media (max-width: 960px) {
            .slide-container {
                padding: 1.5rem 1.25rem;
            }
            .main-title {
                font-size: 1.65rem;
            }
            .details-grid {
                grid-template-columns: 1fr;
            }
            .details-panel {
                padding: 1.25rem;
            }
        }

        @media print {
            body {
                background-color: var(--bg-cream);
                padding: 0;
            }
            .no-print {
                display: none !important;
            }
            .page-wrap {
                margin: 0;
                padding: 0;
                max-width: 100%;
            }
            .slide-container {
                margin: 0;
                padding: 1.2rem 1.5rem;
                box-shadow: none;
                max-width: 100%;
                width: 100%;
            }
            .table-scroll {
                overflow: visible;
            }
            .matrix-table {
                min-width: 0;
            }
            @page {
                size: landscape;
                margin: 0.5cm;
            }
        }
    </style>
</head>
<body>

    <!-- 頂部工具列 -->
    <header class="no-print toolbar">
        <div class="toolbar-status">
            <span id="mode-badge" class="badge badge-view">
                <span class="status-dot"></span>
                <span id="mode-badge-text">公開檢視模式</span>
            </span>
            <span class="toolbar-meta">
                每日自動校準 · 最後查核 <strong>${escapeHtml(lastVerified)}</strong> · 內容異動 <strong>${escapeHtml(lastContentChange)}</strong>
            </span>
        </div>

        <div class="toolbar-actions">
            <button type="button" onclick="toggleDetailsPanel()" id="btn-details" class="btn">
                更新紀錄與來源
            </button>
            <button type="button" onclick="toggleEditMode()" id="btn-edit-mode" class="btn">
                切換編輯模式
            </button>
            <button type="button" onclick="toggleDashedBorders()" id="btn-dashed" class="btn">
                <span class="indicator-dot" id="dashed-indicator"></span>
                切換紅框
            </button>
            <button type="button" onclick="addVendorRow()" class="btn edit-only">
                + 新增廠商列
            </button>
            <button type="button" onclick="resetOfficial()" class="btn btn-danger edit-only">
                還原官方最新資料
            </button>
            <button type="button" onclick="exportMarkdown()" class="btn">
                複製 Markdown
            </button>
            <button type="button" onclick="downloadHtml()" class="btn">
                下載 HTML
            </button>
            <button type="button" onclick="exportPng()" id="btn-png" class="btn btn-primary">
                下載 PNG 圖檔
            </button>
            <button type="button" onclick="window.print()" class="btn">
                列印 / PDF
            </button>
        </div>
    </header>

    <!-- 提示 Toast -->
    <div id="toast" class="no-print toast" role="status" aria-live="polite"></div>

    <main class="page-wrap">
        <!-- 簡報主畫布 -->
        <section class="slide-container" id="slide-canvas">

            <!-- 頂部眉標 -->
            <div class="meta-top">
                <div class="editable" id="meta-top-left">${escapeHtml(meta.topLeft)}</div>
                <div class="editable" id="meta-top-right">${escapeHtml(meta.topRight)}</div>
            </div>

            <!-- 副標題 -->
            <div class="subtitle-row">
                <span class="subtitle-rule"></span>
                <span class="editable subtitle-text" id="meta-subtitle">${escapeHtml(meta.subtitle)}</span>
            </div>

            <!-- 主標題 -->
            <h1 class="editable serif-title main-title" id="main-title">
                ${escapeHtml(meta.titlePrefix)}<span class="accent">${escapeHtml(meta.titleHighlight)}</span>${escapeHtml(meta.titleSuffix)}
            </h1>

            <!-- 矩陣表格 -->
            <div class="table-scroll">
                <table class="matrix-table dashed-box-active" id="matrix-table">
                    <thead>
                        <tr>
                            <th style="width: 13%;">
                                <div class="editable th-vendor">${escapeHtml(meta.vendorHeader)}</div>
                            </th>
${theadCols}
                        </tr>
                    </thead>
                    <tbody id="matrix-tbody">
${tbodyRows}
                    </tbody>
                </table>
            </div>

            <!-- 底部頁尾 -->
            <div class="meta-bottom">
                <div class="editable" id="meta-bottom-left">${escapeHtml(meta.bottomLeft)}</div>
                <div class="meta-bottom-right-group">
                    <div class="editable meta-bottom-right" id="meta-bottom-right">${escapeHtml(meta.bottomRightPrefix)} ${escapeHtml(dotDate)}</div>${creditHtml}
                </div>
            </div>

        </section>

        <!-- 更新紀錄與官方來源查證區塊 -->
        <section class="no-print details-panel collapsed" id="details-panel" aria-label="更新紀錄與資料來源">
            <div class="details-grid">
                <div>
                    <h2 class="details-heading">
                        <span>版本更新紀錄 (Changelog)</span>
                        <small>最後查核：${escapeHtml(lastVerified)}</small>
                    </h2>
${changelogHtml}
                </div>
                <div>
                    <h2 class="details-heading">
                        <span>官方查證來源 (Sources)</span>
                        <small>點擊驗證最新公告</small>
                    </h2>
                    <div class="sources-grid">
${sourcesHtml}
                    </div>
                </div>
            </div>
        </section>
    </main>

    <script>
        const DATA_VERSION = '${escapeHtml(lastVerified)}';
        const STORAGE_KEY = 'huashu_ai_matrix_draft_' + DATA_VERSION;
        let officialHTML = '';
        let isEditMode = false;
        let toastTimer = null;

        window.addEventListener('DOMContentLoaded', () => {
            const canvas = document.getElementById('slide-canvas');
            officialHTML = canvas.innerHTML;

            canvas.addEventListener('input', () => {
                if (isEditMode) {
                    localStorage.setItem(STORAGE_KEY, canvas.innerHTML);
                }
            });
        });

        function showToast(message) {
            const toast = document.getElementById('toast');
            toast.textContent = message;
            toast.classList.add('show');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => {
                toast.classList.remove('show');
            }, 2600);
        }

        function setEditableState(enabled) {
            document.querySelectorAll('#slide-canvas .editable').forEach((el) => {
                if (enabled) {
                    el.setAttribute('contenteditable', 'true');
                } else {
                    el.removeAttribute('contenteditable');
                }
            });
        }

        function toggleEditMode() {
            const canvas = document.getElementById('slide-canvas');
            const badge = document.getElementById('mode-badge');
            const badgeText = document.getElementById('mode-badge-text');
            const btn = document.getElementById('btn-edit-mode');

            isEditMode = !isEditMode;
            document.body.classList.toggle('edit-mode', isEditMode);

            if (isEditMode) {
                const draft = localStorage.getItem(STORAGE_KEY);
                if (draft && draft !== canvas.innerHTML) {
                    canvas.innerHTML = draft;
                }
                setEditableState(true);
                badge.classList.remove('badge-view');
                badge.classList.add('badge-edit');
                badgeText.textContent = '互動編輯模式';
                btn.classList.add('btn-active');
                btn.textContent = '退出編輯模式';
                showToast('已開啟編輯模式，點擊畫布文字即可暫時修改並匯出。');
            } else {
                setEditableState(false);
                badge.classList.remove('badge-edit');
                badge.classList.add('badge-view');
                badgeText.textContent = '公開檢視模式';
                btn.classList.remove('btn-active');
                btn.textContent = '切換編輯模式';
                showToast('已切換回公開檢視模式。');
            }
        }

        function toggleDetailsPanel() {
            const panel = document.getElementById('details-panel');
            const btn = document.getElementById('btn-details');
            const isHidden = panel.classList.toggle('collapsed');
            btn.classList.toggle('btn-active', !isHidden);
            if (!isHidden) {
                panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }

        function toggleDashedBorders() {
            const table = document.getElementById('matrix-table');
            const indicator = document.getElementById('dashed-indicator');
            table.classList.toggle('dashed-box-active');
            indicator.classList.toggle('off', !table.classList.contains('dashed-box-active'));
            if (isEditMode) {
                localStorage.setItem(STORAGE_KEY, document.getElementById('slide-canvas').innerHTML);
            }
        }

        function addVendorRow() {
            const tbody = document.getElementById('matrix-tbody');
            const tr = document.createElement('tr');
            tr.innerHTML = \`
                <td class="vendor-cell">
                    <div class="editable vendor-name" contenteditable="true">新廠商</div>
                    <button type="button" onclick="deleteRow(this)" class="no-print edit-only row-action" title="刪除此列">✕</button>
                </td>
                <td class="col-group-1-left">
                    <div class="editable cell-title cell-title-chat" contenteditable="true">產品名稱</div>
                    <div class="editable sub-desc sub-desc-chat" contenteditable="true"></div>
                </td>
                <td class="col-group-1-right">
                    <div class="editable cell-title" contenteditable="true">產品名稱</div>
                    <div class="editable sub-desc" contenteditable="true">產品定位與功能描述</div>
                </td>
                <td>
                    <div class="editable cell-title" contenteditable="true">產品名稱</div>
                    <div class="editable sub-desc" contenteditable="true">產品定位與功能描述</div>
                </td>
                <td class="col-group-2-left">
                    <div class="editable cell-title" contenteditable="true">產品名稱</div>
                    <div class="editable sub-desc" contenteditable="true">產品定位與功能描述</div>
                </td>
                <td class="col-group-2-right">
                    <div class="editable cell-title" contenteditable="true">產品名稱</div>
                    <div class="editable sub-desc" contenteditable="true">產品定位與功能描述</div>
                </td>
            \`;
            tbody.appendChild(tr);
            if (isEditMode) {
                localStorage.setItem(STORAGE_KEY, document.getElementById('slide-canvas').innerHTML);
            }
        }

        function deleteRow(btn) {
            const tr = btn.closest('tr');
            if (tr && document.querySelectorAll('#matrix-tbody tr').length > 1) {
                tr.remove();
                if (isEditMode) {
                    localStorage.setItem(STORAGE_KEY, document.getElementById('slide-canvas').innerHTML);
                }
            }
        }

        function resetOfficial() {
            if (confirm('確定要放棄本機修改，還原為官方最新查核版本（' + DATA_VERSION + '）嗎？')) {
                const canvas = document.getElementById('slide-canvas');
                canvas.innerHTML = officialHTML;
                localStorage.removeItem(STORAGE_KEY);
                setEditableState(isEditMode);
                showToast('已還原至官方最新版本（' + DATA_VERSION + '）。');
            }
        }

        function buildMarkdownTable() {
            const table = document.getElementById('matrix-table');
            const headers = Array.from(table.querySelectorAll('thead th')).map((th) => {
                const divs = th.querySelectorAll('.editable');
                if (divs.length >= 2) {
                    return divs[0].innerText.trim() + ' (' + divs[1].innerText.trim() + ')';
                }
                return th.innerText.trim();
            });

            let md = '| ' + headers.join(' | ') + ' |\\n';
            md += '| ' + headers.map(() => '---').join(' | ') + ' |\\n';

            const rows = table.querySelectorAll('tbody tr');
            rows.forEach((row) => {
                const cells = Array.from(row.querySelectorAll('td')).map((td, idx) => {
                    if (idx === 0) {
                        const vendorEl = td.querySelector('.vendor-name');
                        return '**' + (vendorEl ? vendorEl.innerText.trim() : td.innerText.trim()) + '**';
                    }
                    const titleEl = td.querySelector('.cell-title');
                    const descEl = td.querySelector('.sub-desc');
                    const t = titleEl ? titleEl.innerText.trim() : td.innerText.trim();
                    const d = descEl ? descEl.innerText.trim() : '';
                    return d ? '**' + t + '**<br>' + d : '**' + t + '**';
                });
                md += '| ' + cells.join(' | ') + ' |\\n';
            });
            return md;
        }

        async function exportMarkdown() {
            const md = buildMarkdownTable();
            try {
                await navigator.clipboard.writeText(md);
                showToast('已複製最新 Markdown 表格至剪貼簿！');
            } catch {
                const ta = document.createElement('textarea');
                ta.value = md;
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                ta.remove();
                showToast('已複製最新 Markdown 表格至剪貼簿！');
            }
        }

        function downloadHtml() {
            const wasEdit = isEditMode;
            if (wasEdit) setEditableState(false);
            const htmlDoc = '<!DOCTYPE html>\\n' + document.documentElement.outerHTML;
            if (wasEdit) setEditableState(true);

            const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'ai-five-giants-matrix-' + DATA_VERSION + '.html';
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            showToast('已下載獨立 HTML 檔案！');
        }

        async function exportPng() {
            const btn = document.getElementById('btn-png');
            const canvasEl = document.getElementById('slide-canvas');
            if (!window.htmlToImage) {
                showToast('PNG 匯出元件載入中或離線無法載入，請改用「列印 / PDF」。');
                return;
            }
            const originalText = btn.textContent;
            btn.disabled = true;
            btn.textContent = '產生 PNG 中...';

            const wasEdit = isEditMode;
            if (wasEdit) setEditableState(false);

            const options = {
                pixelRatio: 2,
                backgroundColor: '#F5F2EB',
                cacheBust: true,
                filter: (node) => !(node.classList && node.classList.contains('no-print')),
            };

            try {
                let dataUrl;
                try {
                    dataUrl = await window.htmlToImage.toPng(canvasEl, options);
                } catch {
                    dataUrl = await window.htmlToImage.toPng(canvasEl, { ...options, skipFonts: true });
                }
                const a = document.createElement('a');
                a.href = dataUrl;
                a.download = 'ai-five-giants-matrix-' + DATA_VERSION + '.png';
                document.body.appendChild(a);
                a.click();
                a.remove();
                showToast('已匯出高解析 PNG 圖檔！');
            } catch (err) {
                console.error('PNG export failed:', err);
                showToast('PNG 匯出失敗，請改用「列印 / PDF」。');
            } finally {
                if (wasEdit) setEditableState(true);
                btn.disabled = false;
                btn.textContent = originalText;
            }
        }
    </script>
</body>
</html>
`;
}

function renderReadme(data) {
  const { meta, columns, vendors, changelog, lastVerified, lastContentChange } = data;

  const headerRow = [
    escapeMdCell(meta.vendorHeader),
    ...columns.map((c) => `${escapeMdCell(c.title)}<br><sub>${escapeMdCell(c.subtitle)}</sub>`),
  ];
  const sepRow = headerRow.map(() => '---');

  const bodyRows = vendors.map((v) => {
    const rowCells = [
      `**${escapeMdCell(v.name)}**`,
      ...columns.map((c) => {
        const cell = v.cells[c.id];
        const t = escapeMdCell(cell.title);
        const d = escapeMdCell(cell.description);
        return d ? `**${t}**<br>${d}` : `**${t}**`;
      }),
    ];
    return `| ${rowCells.join(' | ')} |`;
  });

  const mdTable = [
    `| ${headerRow.join(' | ')} |`,
    `| ${sepRow.join(' | ')} |`,
    ...bodyRows,
  ].join('\n');

  const changelogMd = changelog
    .slice(0, 10)
    .map((entry) => {
      const bullets = (entry.changes || []).map((c) => `- ${c}`).join('\n');
      return `### ${entry.date} — ${entry.summary}\n\n${bullets}`;
    })
    .join('\n\n');

  const sourcesMd = vendors
    .map((v) => {
      const links = v.sources.map((s) => `- [${s.label}](${s.url})`).join('\n');
      return `### ${v.name}\n${links}`;
    })
    .join('\n\n');

  return `# ${meta.pageTitle}

> **每日自動追蹤校準**｜最後查核日期：**\`${lastVerified}\`**｜最後內容異動：**\`${lastContentChange}\`**
>
> 線上互動圖表（支援高解析 **PNG 匯出**、**PDF 列印**、**Markdown 複製**與**單檔 HTML 下載**）：開啟本專案根目錄的 [\`index.html\`](./index.html)（啟用 GitHub Pages 後可直接由 \`https://chuanhello.github.io/AIProductBig5Company/\` 公開檢視）。

## 最新圖表預覽（每日自動產出）

![${meta.pageTitle}（${lastVerified} 查核）](./assets/ai-five-giants-matrix.png)

> 高解析圖檔路徑：[\`assets/ai-five-giants-matrix.png\`](./assets/ai-five-giants-matrix.png)（2x Retina PNG，依照 HUASHU 簡報主題配色與紅框配置自動渲染）。

---

## 產品對位總覽矩陣

${mdTable}

---

## 更新紀錄 (Changelog)

${changelogMd}

---

## 官方查證來源 (Sources)

${sourcesMd}

---

## 專案結構與維護方式

- \`data/matrix.json\`：單一資料來源（Single Source of Truth），包含所有廠商欄位、查核日期、更新紀錄與官方來源。
- \`scripts/build.mjs\`：零相依 Node.js 建置腳本，負責驗證資料結構並自動同步產生 \`index.html\` 與 \`README.md\`。
- \`scripts/render_image.py\`：以本機無頭 Chrome + Playwright 將 \`index.html\` 主畫布渲染為高解析 2x PNG 圖檔（\`assets/ai-five-giants-matrix.png\`）。
- \`index.html\`：自給自足的簡報風格網頁（不需後端與外部建置工具），可直接透過 GitHub Pages 公開分享或嵌入網頁。
- \`assets/ai-five-giants-matrix.png\`：每日更新同步產出的高解析靜態簡報圖檔，可直接下載分享或嵌入文章。

重新產生圖表、圖檔與文件：

\`\`\`bash
node scripts/build.mjs
python3 scripts/render_image.py
\`\`\`
`;
}

function main() {
  const raw = fs.readFileSync(DATA_PATH, 'utf8');
  const data = JSON.parse(raw);
  validateData(data);

  const html = renderHtml(data);
  const readme = renderReadme(data);

  fs.writeFileSync(HTML_PATH, html, 'utf8');
  fs.writeFileSync(README_PATH, readme, 'utf8');

  console.log(`Built index.html (${Buffer.byteLength(html)} bytes) and README.md (${Buffer.byteLength(readme)} bytes)`);
  console.log(`Verified date: ${data.lastVerified} | Last content change: ${data.lastContentChange}`);
}

main();
