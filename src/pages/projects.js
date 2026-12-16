import { profile } from '../data/profile.js';
import { projects as curatedProjects } from '../data/projects.js';
import { initPageAnimations } from '../utils/animate.js';
import { escapeHtml, safeHref } from '../utils/dom.js';
import { syncGitHubProjects } from '../utils/github.js';
import { icons } from '../utils/icons.js';
import { getCategoryIcon, renderProjectPipeline } from '../utils/visuals.js';

const CATEGORIES = [
  'All',
  'AI & Vision',
  'NLP / Text',
  'Data & Scraping',
  'Developer Tools',
  'Games & 3D',
  'Web Apps',
];

function isExternalUrl(url) {
  return typeof url === 'string' && /^https?:\/\//i.test(url);
}

export function renderProjectsPage(container, queryParams = new URLSearchParams()) {
  const initialCategory = queryParams.get('category');
  let activeCategory = CATEGORIES.includes(initialCategory) ? initialCategory : 'All';
  let searchQuery = queryParams.get('q') || '';
  let currentProjects = curatedProjects;
  const controller = new AbortController();

  function syncUrl() {
    const nextParams = new URLSearchParams();
    if (activeCategory !== 'All') nextParams.set('category', activeCategory);
    if (searchQuery.trim()) nextParams.set('q', searchQuery.trim());
    const qs = nextParams.toString();
    window.history.replaceState(null, '', qs ? `#/projects?${qs}` : '#/projects');
  }

  container.innerHTML = `
    <div class="page-stack">
      <section class="page-intro">
        <div class="page-intro__row">
          <div>
            <span class="section-eyebrow">Open-Source Engineering</span>
            <h1 class="page-title">GitHub Projects</h1>
            <p class="page-lead">
              Repositories from <a href="${safeHref(`https://github.com/${profile.githubUsername}`)}" target="_blank" rel="noopener noreferrer" class="inline-link" translate="no">@${escapeHtml(profile.githubUsername)}</a> across AI, research tools, data engineering, games, and interactive web apps.
            </p>
          </div>
          <span class="status-pill" id="github-sync-badge" aria-live="polite" hidden><span class="status-dot" aria-hidden="true"></span>Live GitHub stats synced</span>
        </div>

        <div class="filter-bar">
          <div class="filter-pills" id="project-category-pills" role="group" aria-label="Filter projects by category">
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

          <label class="search-field">
            <span class="sr-only">Search projects</span>
            <input
              type="search"
              id="project-search-input"
              name="project-search"
              autocomplete="off"
              spellcheck="false"
              value="${escapeHtml(searchQuery)}"
              placeholder="Search name, stack, or tag…"
            />
          </label>
        </div>
      </section>

      <div class="sr-only" id="projects-live-status" aria-live="polite" aria-atomic="true"></div>
      <div id="projects-grid-region"></div>
    </div>
  `;

  const pillsEl = container.querySelector('#project-category-pills');
  const searchInput = container.querySelector('#project-search-input');
  const gridRegion = container.querySelector('#projects-grid-region');
  const liveStatus = container.querySelector('#projects-live-status');
  const syncBadge = container.querySelector('#github-sync-badge');

  function updatePills() {
    pillsEl.querySelectorAll('button[data-category]').forEach((btn) => {
      const isSelected = btn.dataset.category === activeCategory;
      btn.classList.toggle('filter-pill--active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });
  }

  function renderGrid(announce = false) {
    const q = searchQuery.trim().toLowerCase();
    const filtered = currentProjects.filter((project) => {
      const catOk = activeCategory === 'All' || project.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        project.name.toLowerCase().includes(q) ||
        project.tagline.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.language.toLowerCase().includes(q) ||
        project.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    if (announce && liveStatus) {
      liveStatus.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? 'project' : 'projects'}.`;
    }

    if (filtered.length === 0) {
      gridRegion.innerHTML = `
        <div class="empty-state">
          <p>No projects match the current filter.</p>
          <button type="button" class="btn btn--secondary" id="reset-projects-filter">
            Reset filters
          </button>
        </div>
      `;
      const resetBtn = gridRegion.querySelector('#reset-projects-filter');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          activeCategory = 'All';
          searchQuery = '';
          searchInput.value = '';
          updatePills();
          syncUrl();
          renderGrid(true);
        });
      }
      return;
    }

    gridRegion.innerHTML = `
      <section class="projects-grid" aria-label="Project list">
        ${filtered
          .map((project) => {
            const externalDemo = isExternalUrl(project.demoUrl)
              ? project.demoUrl
              : isExternalUrl(project.demoRoute)
                ? project.demoRoute
                : null;
            const internalDemo = !externalDemo && project.demoRoute ? project.demoRoute : null;

            return `
          <article class="project-card reveal">
            <div class="project-card__top">
              <div class="project-card__labels">
                <span class="category-label">${getCategoryIcon(project.category)}<span>${escapeHtml(project.category)}</span></span>
                ${project.featured ? '<span class="category-label project-card__featured">Featured</span>' : ''}
              </div>
              <div class="repo-stats" aria-label="Repository statistics">
                <span class="stat-item" title="Language" translate="no">
                  <span class="lang-dot" aria-hidden="true"></span>
                  ${escapeHtml(project.language)}
                </span>
                ${
                  project.stars !== null
                    ? `<span class="stat-item" title="Stars" aria-label="${escapeHtml(project.stars)} stars">
                        ${icons.star}
                        ${escapeHtml(project.stars)}
                      </span>`
                    : ''
                }
                ${
                  project.forks !== null
                    ? `<span class="stat-item" title="Forks" aria-label="${escapeHtml(project.forks)} forks">
                        ${icons.fork}
                        ${escapeHtml(project.forks)}
                      </span>`
                    : ''
                }
              </div>
            </div>

            ${
              project.platforms?.length
                ? `<div class="project-card__platforms" aria-label="Platforms">
                    ${project.platforms.map((platform) => `<span class="category-label">${escapeHtml(platform)}</span>`).join('')}
                  </div>`
                : ''
            }

            <h2 class="project-card__title" translate="no">${escapeHtml(project.name)}</h2>
            <p class="project-card__tagline">${escapeHtml(project.tagline)}</p>
            <p class="project-card__desc">${escapeHtml(project.description)}</p>
            ${
              project.highlights?.length
                ? `<ul class="project-card__highlights" aria-label="Project highlights">
                    ${project.highlights.map((highlight) => `<li>${escapeHtml(highlight)}</li>`).join('')}
                  </ul>`
                : ''
            }
            ${renderProjectPipeline(project.id)}

            <div class="tag-list">
              ${project.tags.map((tag) => `<span class="tag" translate="no">${escapeHtml(tag)}</span>`).join('')}
            </div>

            <div class="project-card__actions">
              <a
                href="${safeHref(project.repoUrl)}"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub repository for ${escapeHtml(project.name)}"
                class="btn btn--secondary btn--sm"
              >
                ${icons.github}
                <span>GitHub Repo</span>
              </a>
              ${
                internalDemo
                  ? `<a
                      href="${safeHref(internalDemo)}"
                      aria-label="${project.has3dDemo ? 'Open interactive 3D demo' : 'Open demo'} for ${escapeHtml(project.name)}"
                      class="btn btn--primary btn--sm"
                    >
                      ${project.has3dDemo ? icons.cube : icons.external}
                      <span>${project.has3dDemo ? '3D Demo' : 'Demo'}</span>
                    </a>`
                  : ''
              }
              ${
                externalDemo
                  ? `<a
                      href="${safeHref(externalDemo)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Live demo for ${escapeHtml(project.name)}"
                      class="btn btn--primary btn--sm"
                    >
                      ${icons.external}
                      <span>Live Demo</span>
                    </a>`
                  : ''
              }
              ${
                project.resultId
                  ? `<a
                      href="#/results?entry=${encodeURIComponent(project.resultId)}"
                      aria-label="Results for ${escapeHtml(project.name)}"
                      class="btn btn--link btn--sm"
                    >
                      <span>Results</span>
                      ${icons.arrowRight}
                    </a>`
                  : ''
              }
            </div>
          </article>`;
          })
          .join('')}
      </section>
    `;

    initPageAnimations(gridRegion);
  }

  pillsEl.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-category]');
    if (!btn) return;
    activeCategory = btn.dataset.category;
    updatePills();
    syncUrl();
    renderGrid(true);
  });

  searchInput.addEventListener('input', (event) => {
    searchQuery = event.target.value;
    syncUrl();
    renderGrid(true);
  });

  renderGrid(false);

  syncGitHubProjects(profile.githubUsername, curatedProjects, controller.signal).then(
    ({ projects, synced }) => {
      if (controller.signal.aborted || !synced) return;
      currentProjects = projects;
      syncBadge.hidden = false;
      renderGrid(false);
    }
  );

  return () => controller.abort();
}