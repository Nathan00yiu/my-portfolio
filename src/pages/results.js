import { results } from '../data/results.js';
import { copyText, escapeHtml, safeHref } from '../utils/dom.js';
import { icons } from '../utils/icons.js';
import { getCategoryIcon, renderProjectPipeline } from '../utils/visuals.js';

const CATEGORIES = [
  'All',
  'Vision & Multimodal',
  'Transfer Learning',
  'Embedded Systems',
  'Web Apps',
];

function renderCodePanel({ title, badge, content, variant, copyKey }) {
  return `
    <div class="code-panel code-panel--${variant}">
      <div class="code-panel__header">
        <div class="code-panel__meta">
          <span class="code-panel__title" translate="no">${escapeHtml(title)}</span>
          ${badge ? `<span class="code-panel__badge" translate="no">${escapeHtml(badge)}</span>` : ''}
        </div>
        <button
          type="button"
          class="copy-button"
          data-copy-key="${escapeHtml(copyKey)}"
          aria-label="Copy ${escapeHtml(title)}"
        >
          ${icons.copy}
          <span>Copy</span>
        </button>
      </div>
      <pre class="code-panel__pre" translate="no"><code>${escapeHtml(content)}</code></pre>
    </div>
  `;
}

export function renderResultsPage(container, queryParams = new URLSearchParams()) {
  const initialCategory = queryParams.get('category');
  let activeCategory = CATEGORIES.includes(initialCategory) ? initialCategory : 'All';
  let requestedId = queryParams.get('entry');

  function syncUrl() {
    const nextParams = new URLSearchParams();
    if (activeCategory !== 'All') nextParams.set('category', activeCategory);
    if (requestedId) nextParams.set('entry', requestedId);
    const qs = nextParams.toString();
    window.history.replaceState(null, '', qs ? `#/results?${qs}` : '#/results');
  }

  container.innerHTML = `
    <div class="page-stack">
      <section class="page-intro">
        <div>
          <span class="section-eyebrow">Technical Documentation</span>
          <h1 class="page-title">Code / Results</h1>
          <p class="page-lead">
            Project architectures, evaluation scopes, and technical highlights across vision-language models, web applications, and embedded systems.
          </p>
        </div>

        <div class="filter-bar">
          <div class="filter-pills" id="results-category-pills" role="group" aria-label="Filter results by category">
            ${CATEGORIES.map(
              (cat) => `
              <button
                type="button"
                data-category="${escapeHtml(cat)}"
                aria-pressed="${cat === activeCategory}"
                class="filter-pill${cat === activeCategory ? ' filter-pill--active' : ''}"
              >${escapeHtml(cat)}</button>`
            ).join('')}
          </div>
        </div>
      </section>

      <div class="sr-only" id="results-live-status" aria-live="polite" aria-atomic="true"></div>
      <div class="results-layout" id="results-layout"></div>
    </div>
  `;

  const pillsEl = container.querySelector('#results-category-pills');
  const layoutEl = container.querySelector('#results-layout');
  const liveStatus = container.querySelector('#results-live-status');

  function getFiltered() {
    return activeCategory === 'All'
      ? results
      : results.filter((entry) => entry.category === activeCategory);
  }

  function renderContent(announce = false) {
    const filtered = getFiltered();
    if (filtered.length === 0) {
      layoutEl.innerHTML = `
        <div class="empty-state">
          <p>No results match the selected category.</p>
        </div>
      `;
      if (announce && liveStatus) {
        liveStatus.textContent = 'No results match the selected category.';
      }
      return;
    }

    const activeEntry =
      (requestedId && filtered.find((entry) => entry.id === requestedId)) ||
      (requestedId && results.find((entry) => entry.id === requestedId)) ||
      filtered[0];

    if (announce && liveStatus && activeEntry) {
      liveStatus.textContent = `Showing ${activeEntry.title}.`;
    }

    const sidebarHtml = filtered
      .map((entry) => {
        const isActive = activeEntry && entry.id === activeEntry.id;
        return `
          <button
            type="button"
            data-entry-id="${escapeHtml(entry.id)}"
            aria-current="${isActive ? 'true' : 'false'}"
            class="result-nav-item${isActive ? ' result-nav-item--active' : ''}"
          >
            <div class="result-nav-item__meta">
              <span>${escapeHtml(entry.category)}</span>
            </div>
            <div class="result-nav-item__title">${escapeHtml(entry.title)}</div>
            <div class="result-nav-item__lang">${escapeHtml(entry.date)}</div>
          </button>
        `;
      })
      .join('');

    const specsHtml =
      activeEntry && Array.isArray(activeEntry.specs) && activeEntry.specs.length > 0
        ? `
          <section class="result-section">
            <h3 class="result-section__heading">Evaluation &amp; Architecture Summary</h3>
            <div class="table-wrap">
              <table class="metrics-table">
                <caption class="sr-only">Evaluation and architecture summary for ${escapeHtml(activeEntry.title)}</caption>
                <thead>
                  <tr>
                    <th scope="col">Dimension</th>
                    <th scope="col">Details</th>
                  </tr>
                </thead>
                <tbody>
                  ${activeEntry.specs
                    .map(
                      (s) => `
                    <tr>
                      <td>${escapeHtml(s.label)}</td>
                      <td>${escapeHtml(s.value)}</td>
                    </tr>`
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          </section>`
        : '';

    const metricsHtml =
      activeEntry && Array.isArray(activeEntry.metrics) && activeEntry.metrics.length > 0
        ? `
          <section class="result-section">
            <h3 class="result-section__heading">Measured Results</h3>
            <div class="table-wrap">
              <table class="metrics-table">
                <caption class="sr-only">Measured benchmark results for ${escapeHtml(activeEntry.title)}</caption>
                <thead>
                  <tr>
                    <th scope="col">Metric</th>
                    <th scope="col">Baseline</th>
                    <th scope="col">Optimized</th>
                    <th scope="col">Delta</th>
                  </tr>
                </thead>
                <tbody>
                  ${activeEntry.metrics
                    .map(
                      (m) => `
                    <tr>
                      <td>${escapeHtml(m.label)}</td>
                      <td class="mono" translate="no">${escapeHtml(m.baseline)}</td>
                      <td class="mono" translate="no">${escapeHtml(m.improved)}</td>
                      <td><span class="delta-badge" translate="no">${escapeHtml(m.delta)}</span></td>
                    </tr>`
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          </section>`
        : '';

    const codeSectionHtml =
      activeEntry && (activeEntry.code || activeEntry.output || activeEntry.codeNote)
        ? `
          <section class="result-section stack-md">
            <h3 class="result-section__heading">Code &amp; Output Artifacts</h3>
            ${
              activeEntry.code
                ? renderCodePanel({
                    title: activeEntry.filename || 'snippet',
                    badge: activeEntry.language || '',
                    content: activeEntry.code,
                    variant: 'code',
                    copyKey: 'code',
                  })
                : ''
            }
            ${
              activeEntry.output
                ? renderCodePanel({
                    title: activeEntry.outputLabel || 'output',
                    badge: 'stdout',
                    content: activeEntry.output,
                    variant: 'output',
                    copyKey: 'output',
                  })
                : ''
            }
            ${
              activeEntry.codeNote
                ? `<p class="code-note">${escapeHtml(activeEntry.codeNote)}</p>`
                : ''
            }
          </section>`
        : '';

    const detailHtml = activeEntry
      ? `
        <article class="result-detail">
          <header class="result-detail__header">
            <div class="result-detail__meta">
              <span class="category-label">${getCategoryIcon(activeEntry.category)}<span>${escapeHtml(activeEntry.category)}</span></span>
              <span class="period-badge">${escapeHtml(activeEntry.date)}</span>
            </div>
            <h2 class="result-detail__title">${escapeHtml(activeEntry.title)}</h2>
            <p class="result-detail__summary">${escapeHtml(activeEntry.summary)}</p>
          </header>

          ${
            renderProjectPipeline(activeEntry.id, false)
              ? `<section class="result-section">
                  <h3 class="result-section__heading">System Workflow</h3>
                  ${renderProjectPipeline(activeEntry.id, false)}
                </section>`
              : ''
          }

          <section class="result-section">
            <h3 class="result-section__heading">Objective &amp; Highlights</h3>
            <p class="card-summary">${escapeHtml(activeEntry.problem)}</p>
            <ul class="bullet-list">
              ${activeEntry.findings.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
            </ul>
          </section>

          ${specsHtml}
          ${metricsHtml}
          ${codeSectionHtml}

          ${
            activeEntry.repoUrl
              ? `<div class="result-detail__footer">
                  <a
                    href="${safeHref(activeEntry.repoUrl)}"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="View ${escapeHtml(activeEntry.title)} on GitHub"
                    class="btn btn--secondary"
                  >
                    ${icons.github}
                    <span>View on GitHub</span>
                  </a>
                </div>`
              : ''
          }
        </article>
      `
      : '';

    layoutEl.innerHTML = `
      <aside class="results-sidebar" aria-label="Result entries">${sidebarHtml}</aside>
      ${detailHtml}
    `;

    layoutEl.querySelectorAll('button[data-copy-key]').forEach((btn) => {
      let resetTimer = null;
      btn.addEventListener('click', async () => {
        if (!activeEntry) return;
        const text =
          btn.dataset.copyKey === 'output' ? activeEntry.output : activeEntry.code;
        if (!text) return;
        const ok = await copyText(text);
        if (resetTimer) window.clearTimeout(resetTimer);
        if (ok) {
          btn.innerHTML = `${icons.check}<span>Copied</span>`;
          if (liveStatus) liveStatus.textContent = 'Copied to clipboard.';
        } else {
          btn.innerHTML = `<span>Select &amp; Ctrl+C</span>`;
          if (liveStatus) liveStatus.textContent = 'Clipboard unavailable. Select text and press Ctrl+C to copy.';
        }
        resetTimer = window.setTimeout(() => {
          btn.innerHTML = `${icons.copy}<span>Copy</span>`;
          resetTimer = null;
        }, 1800);
      });
    });
  }

  pillsEl.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-category]');
    if (!btn) return;
    activeCategory = btn.dataset.category;
    requestedId = null;
    syncUrl();
    pillsEl.querySelectorAll('button[data-category]').forEach((pill) => {
      const selected = pill.dataset.category === activeCategory;
      pill.classList.toggle('filter-pill--active', selected);
      pill.setAttribute('aria-pressed', String(selected));
    });
    renderContent(true);
  });

  layoutEl.addEventListener('click', (event) => {
    const navBtn = event.target.closest('button[data-entry-id]');
    if (!navBtn) return;
    requestedId = navBtn.dataset.entryId;
    syncUrl();
    renderContent(true);
  });

  renderContent(false);
}