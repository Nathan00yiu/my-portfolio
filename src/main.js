import { profile } from './data/profile.js';
import { renderAboutPage } from './pages/about.js';
import { renderProjectsPage } from './pages/projects.js';
import { renderResultsPage } from './pages/results.js';
import { escapeHtml, safeHref } from './utils/dom.js';
import { icons } from './utils/icons.js';

const THEME_STORAGE_KEY = 'portfolio-theme';
const THEME_COLORS = {
  light: '#FFFFFF',
  dark: '#090D16',
};

function getInitialTheme() {
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme, button) {
  document.documentElement.dataset.theme = theme;
  window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.setAttribute('content', THEME_COLORS[theme] || THEME_COLORS.light);
  }
  const next = theme === 'light' ? 'dark' : 'light';
  button.innerHTML = theme === 'light' ? icons.moon : icons.sun;
  button.setAttribute('aria-pressed', String(theme === 'dark'));
  button.setAttribute('aria-label', `Switch to ${next} theme`);
  button.setAttribute('title', `Switch to ${next} theme`);
}

function initChrome() {
  document.title = `${profile.name} — Resume`;
  document.getElementById('brand-mark').textContent = profile.initials;
  document.getElementById('brand-name').textContent = profile.name;
  const footerMark = document.getElementById('footer-mark');
  if (footerMark) footerMark.textContent = profile.initials;
  document.getElementById('footer-identity').textContent =
    `${profile.name} · ${profile.title}`;
  const footerCopyright = document.getElementById('footer-copyright');
  if (footerCopyright) {
    footerCopyright.textContent = `© ${new Date().getFullYear()} ${profile.name}. All rights reserved.`;
  }
  const footerLocation = document.getElementById('footer-location');
  if (footerLocation) {
    footerLocation.textContent = `${profile.location} · ${profile.availability}`;
  }

  document.getElementById('footer-links').innerHTML = profile.socials
    .map((social) => {
      const attrs =
        social.kind === 'email' || social.kind === 'phone'
          ? ''
          : 'target="_blank" rel="noopener noreferrer"';
      return `<a href="${safeHref(social.href)}" ${attrs}>${escapeHtml(social.label)}</a>`;
    })
    .join('');

  const themeButton = document.getElementById('theme-toggle');
  let currentTheme = getInitialTheme();
  applyTheme(currentTheme, themeButton);

  themeButton.addEventListener('click', () => {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    applyTheme(currentTheme, themeButton);
  });

  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  function setMenuOpen(open) {
    mobileNav.hidden = !open;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.textContent = open ? 'Close' : 'Menu';
  }

  menuToggle.addEventListener('click', () => {
    setMenuOpen(mobileNav.hidden);
  });

  mobileNav.addEventListener('click', (event) => {
    if (event.target.closest('a[data-route]')) {
      setMenuOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !mobileNav.hidden) {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });
}

function parseHashRoute() {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart = ''] = raw.split('?');
  const path = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
  return { path, params: new URLSearchParams(queryPart) };
}

function updateActiveNav(path) {
  document.querySelectorAll('a[data-route]').forEach((link) => {
    const isActive = link.dataset.route === path;
    link.classList.toggle('nav-link--active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

function initRouter() {
  const appEl = document.getElementById('app');
  const announcerEl = document.getElementById('route-announcer');
  let cleanupCurrent = null;

  function renderRoute(isHashNavigation = false) {
    if (typeof cleanupCurrent === 'function') {
      cleanupCurrent();
      cleanupCurrent = null;
    }

    const { path, params } = parseHashRoute();
    let pageLabel = 'Resume';

    if (path === '/projects') {
      pageLabel = 'GitHub Projects';
      updateActiveNav('/projects');
      cleanupCurrent = renderProjectsPage(appEl, params) || null;
    } else if (path === '/results') {
      pageLabel = 'Code & Results';
      updateActiveNav('/results');
      cleanupCurrent = renderResultsPage(appEl, params) || null;
    } else {
      updateActiveNav('/');
      cleanupCurrent = renderAboutPage(appEl) || null;
    }

    document.title = `${profile.name} — ${pageLabel}`;
    if (announcerEl) {
      announcerEl.textContent = isHashNavigation ? `Navigated to ${pageLabel}` : '';
    }
    if (isHashNavigation) {
      window.scrollTo(0, 0);
      appEl.focus({ preventScroll: true });
    }
  }

  window.addEventListener('hashchange', () => renderRoute(true));
  renderRoute(false);
}

initChrome();
initRouter();
