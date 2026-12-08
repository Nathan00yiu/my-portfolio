import { profile } from '../data/profile.js';
import { projects } from '../data/projects.js';
import { results } from '../data/results.js';
import { escapeHtml, safeHref } from '../utils/dom.js';
import { icons } from '../utils/icons.js';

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
      <div class="skill-group">
        <h3 class="skill-group__title">${escapeHtml(group.category)}</h3>
        <div class="tag-list">
          ${group.items.map((skill) => `<span class="tag" translate="no">${escapeHtml(skill)}</span>`).join('')}
        </div>
      </div>`
    )
    .join('');

  container.innerHTML = `
    <div class="page-stack">
      <section class="hero-card">
        <div class="hero-top">
          <div>
            <span class="status-pill">${escapeHtml(profile.availability)}</span>
            <h1 class="hero-title">${escapeHtml(profile.name)}</h1>
            <p class="hero-subtitle">${escapeHtml(profile.title)} · ${escapeHtml(profile.location)}</p>
          </div>
          <div class="hero-actions no-print">
            <button type="button" class="btn btn--secondary" id="print-resume-btn">
              ${icons.printer}
              <span>Print / PDF Resume</span>
            </button>
            <a href="#/projects" class="btn btn--primary">
              <span>Explore Projects</span>
              ${icons.arrowRight}
            </a>
          </div>
        </div>
        <div class="hero-bio">${bioHtml}</div>
        <div class="social-row">${socialsHtml}</div>
      </section>

      <section class="quick-grid no-print" aria-label="Portfolio sections">
        <a href="#/projects" class="quick-card">
          <div class="quick-card__eyebrow">GitHub Projects</div>
          <div class="quick-card__value">${projects.length} Repositories</div>
          <p class="quick-card__desc">Vision-language fusion, Cantonese conversion, and JobsDB scraping repositories.</p>
        </a>
        <a href="#/results" class="quick-card">
          <div class="quick-card__eyebrow">Code / Results</div>
          <div class="quick-card__value">${results.length} Technical Summaries</div>
          <p class="quick-card__desc">Evaluation datasets, model architectures, and deployment details.</p>
        </a>
      </section>

      <section class="section-block" aria-labelledby="projects-heading">
        <div class="section-header">
          <h2 id="projects-heading" class="section-title">Key Technical Projects</h2>
        </div>
        <div class="timeline">${technicalProjectsHtml}</div>
      </section>

      <div class="two-col-grid">
        <section class="section-block" aria-labelledby="education-heading">
          <div class="section-header">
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

        <section class="section-block" aria-labelledby="experience-heading">
        <div class="section-header">
          <h2 id="experience-heading" class="section-title">Working Experience</h2>
        </div>
        <div class="timeline">${experienceHtml}</div>
        </section>

        <section class="section-block" aria-labelledby="skills-heading">
          <div class="section-header">
            <h2 id="skills-heading" class="section-title">Key Skills</h2>
          </div>
          <div class="surface-card stack-md">${skillsHtml}</div>
        </section>
      </div>
    </div>
  `;

  const printBtn = container.querySelector('#print-resume-btn');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }
}
