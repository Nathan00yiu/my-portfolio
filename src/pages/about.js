import { profile } from '../data/profile.js';
import { projects } from '../data/projects.js';
import { results } from '../data/results.js';
import { initPageAnimations } from '../utils/animate.js';
import { escapeHtml, safeHref } from '../utils/dom.js';
import { icons } from '../utils/icons.js';
import {
  getCategoryIcon,
  renderCapabilityCharts,
  renderHeroSystemGraphic,
} from '../utils/visuals.js';

export function renderAboutPage(container) {
  const socialsHtml = profile.socials
    .map((social) => {
      const icon = social.kind === 'github' ? icons.github : icons.external;
      const externalAttrs =
        social.kind === 'email' || social.kind === 'phone'
          ? ''
          : 'target="_blank" rel="noopener noreferrer"';
      return `<a href="${safeHref(social.href)}" ${externalAttrs} class="social-chip">${icon}<span>${escapeHtml(social.label)}</span></a>`;
    })
    .join('');

  const bioHtml = profile.bio.map((p) => `<p>${escapeHtml(p)}</p>`).join('');

  const experienceHtml = (profile.experience || [])
    .map(
      (exp) => `
      <article class="timeline-card">
        <div class="timeline-card__head">
          <div>
            <h3 class="card-title">${escapeHtml(exp.role)}</h3>
            <p class="card-subtitle">${escapeHtml(exp.organization)}</p>
          </div>
          ${exp.period ? `<span class="period-badge">${escapeHtml(exp.period)}</span>` : ''}
        </div>
        ${
          Array.isArray(exp.highlights) && exp.highlights.length > 0
            ? `<ul class="bullet-list">${exp.highlights.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
            : ''
        }
        ${
          Array.isArray(exp.tags) && exp.tags.length > 0
            ? `<div class="tag-list">${exp.tags.map((t) => `<span class="tag" translate="no">${escapeHtml(t)}</span>`).join('')}</div>`
            : ''
        }
      </article>`
    )
    .join('');

  const technicalProjectsHtml = profile.technicalProjects
    .map(
      (item) => `
      <article class="timeline-card">
        <div class="timeline-card__head">
          <div>
            <h3 class="card-title">${escapeHtml(item.title)}</h3>
            <p class="card-subtitle">${escapeHtml(item.stack)}</p>
          </div>
        </div>
        <ul class="bullet-list">
          ${item.highlights.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
        </ul>
        <div class="tag-list">
          ${item.tags.map((t) => `<span class="tag" translate="no">${escapeHtml(t)}</span>`).join('')}
        </div>
      </article>`
    )
    .join('');

  const educationHtml = profile.education
    .map(
      (edu) => `
      <article class="surface-card">
        <div class="timeline-card__head">
          <div>
            <h3 class="card-title">${escapeHtml(edu.degree)}</h3>
            <p class="card-subtitle">${escapeHtml(edu.institution)}</p>
          </div>
          <span class="period-badge">${escapeHtml(edu.period)}</span>
        </div>
      </article>`
    )
    .join('');

  const languagesHtml = profile.languages
    .map(
      (lang) =>
        `<span class="tag">${escapeHtml(lang.name)} (${escapeHtml(lang.level)})</span>`
    )
    .join('');

  const skillsHtml = profile.skills
    .map(
      (group) => `
      <div class="skill-group reveal">
        <div class="skill-group__head">
          <span class="skill-group__icon" aria-hidden="true">${getCategoryIcon(group.category)}</span>
          <h3 class="skill-group__title">${escapeHtml(group.category)}</h3>
        </div>
        <div class="tag-list">
          ${group.items.map((skill) => `<span class="tag" translate="no">${escapeHtml(skill)}</span>`).join('')}
        </div>
      </div>`
    )
    .join('');

  container.innerHTML = `
    <div class="page-stack">
      <section class="hero-card">
        <div class="hero-grid">
          <div>
            <span class="status-pill"><span class="status-dot" aria-hidden="true"></span>${escapeHtml(profile.availability)}</span>
            <h1 class="hero-title">${escapeHtml(profile.name)}</h1>
            <p class="hero-subtitle">${escapeHtml(profile.title)} · ${escapeHtml(profile.location)}</p>
            <div class="hero-bio">${bioHtml}</div>
            <div class="hero-actions no-print" style="margin-top: 22px;">
              <a href="#/projects" class="btn btn--primary">
                <span>Explore Projects</span>
                ${icons.arrowRight}
              </a>
              <a href="#/results" class="btn btn--secondary">
                ${icons.chart}
                <span>View Benchmarks</span>
              </a>
              <button type="button" class="btn btn--secondary" id="print-resume-btn">
                ${icons.printer}
                <span>Print / PDF</span>
              </button>
            </div>
          </div>
          ${renderHeroSystemGraphic()}
        </div>
        <div class="social-row">${socialsHtml}</div>
      </section>

      <section class="kpi-strip reveal" aria-label="Key highlights">
        <div class="kpi-item">
          <div class="kpi-item__top">
            <span class="kpi-item__value" data-count-to="10000" data-count-suffix="+" data-count-comma="true" data-count-label="10,000+">10,000+</span>
            <span class="kpi-item__icon" aria-hidden="true">${icons.vision}</span>
          </div>
          <span class="kpi-item__label">Benchmark Images Evaluated</span>
        </div>
        <div class="kpi-item">
          <div class="kpi-item__top">
            <span class="kpi-item__value" data-count-to="${projects.length}" data-count-label="${projects.length}">${projects.length}</span>
            <span class="kpi-item__icon" aria-hidden="true">${icons.github}</span>
          </div>
          <span class="kpi-item__label">Open-Source Repositories</span>
        </div>
        <div class="kpi-item">
          <div class="kpi-item__top">
            <span class="kpi-item__value" data-count-to="${results.length}" data-count-label="${results.length}">${results.length}</span>
            <span class="kpi-item__icon" aria-hidden="true">${icons.chart}</span>
          </div>
          <span class="kpi-item__label">Technical Case Studies</span>
        </div>
        <div class="kpi-item">
          <div class="kpi-item__top">
            <span class="kpi-item__value" data-count-to="${profile.skills.length}" data-count-label="${profile.skills.length}">${profile.skills.length}</span>
            <span class="kpi-item__icon" aria-hidden="true">${icons.layers}</span>
          </div>
          <span class="kpi-item__label">Core Engineering Domains</span>
        </div>
      </section>

      <section class="section-block" aria-labelledby="analytics-heading">
        <div class="section-header">
          <span class="section-eyebrow">Visual Overview</span>
          <h2 id="analytics-heading" class="section-title">Technical Footprint &amp; Scale</h2>
        </div>
        ${renderCapabilityCharts(profile.skills)}
      </section>

      <section class="quick-grid no-print reveal" aria-label="Portfolio sections">
        <a href="#/projects" class="quick-card">
          <div class="quick-card__top">
            <div class="quick-card__eyebrow">GitHub Projects</div>
            <span class="quick-card__arrow" aria-hidden="true">${icons.arrowRight}</span>
          </div>
          <div class="quick-card__value">${projects.length} Repositories</div>
          <p class="quick-card__desc">Visual workflow diagrams, Cantonese NLP, JobsDB scraping, and interactive web apps.</p>
        </a>
        <a href="#/results" class="quick-card">
          <div class="quick-card__top">
            <div class="quick-card__eyebrow">Code / Results</div>
            <span class="quick-card__arrow" aria-hidden="true">${icons.arrowRight}</span>
          </div>
          <div class="quick-card__value">${results.length} Technical Summaries</div>
          <p class="quick-card__desc">Architecture pipelines, evaluation datasets, and deployment specifications.</p>
        </a>
      </section>

      <section class="section-block reveal" aria-labelledby="projects-heading">
        <div class="section-header">
          <span class="section-eyebrow">Engineering &amp; Research</span>
          <h2 id="projects-heading" class="section-title">Key Technical Projects</h2>
        </div>
        <div class="timeline">${technicalProjectsHtml}</div>
      </section>

      <div class="two-col-grid reveal">
        <section class="section-block" aria-labelledby="experience-heading">
          <div class="section-header">
            <span class="section-eyebrow">Career</span>
            <h2 id="experience-heading" class="section-title">Working Experience</h2>
          </div>
          <div class="timeline">${experienceHtml}</div>
        </section>

        <section class="section-block" aria-labelledby="education-heading">
          <div class="section-header">
            <span class="section-eyebrow">Credentials</span>
            <h2 id="education-heading" class="section-title">Education &amp; Languages</h2>
          </div>
          <div class="stack-sm">
            ${educationHtml}
            <article class="surface-card">
              <h3 class="skill-group__title">Languages</h3>
              <div class="tag-list">${languagesHtml}</div>
            </article>
          </div>
        </section>
      </div>

      <section class="section-block" aria-labelledby="skills-heading">
        <div class="section-header">
          <span class="section-eyebrow">Capabilities</span>
          <h2 id="skills-heading" class="section-title">Core Technical Competencies</h2>
        </div>
        <div class="skills-grid">${skillsHtml}</div>
      </section>
    </div>
  `;

  const printBtn = container.querySelector('#print-resume-btn');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  return initPageAnimations(container);
}
