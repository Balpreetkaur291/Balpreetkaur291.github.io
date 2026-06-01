// --- Utilities ---
const $ = (sel, parent = document) => parent.querySelector(sel);
const $$ = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));

// --- Theme (dark/light) ---
const THEME_KEY = 'balpreet-theme';
function applyTheme(theme) {
  const body = document.body;
  if (theme === 'dark') body.classList.add('dark');
  else body.classList.remove('dark');
}
function detectInitialTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved) return saved;
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? 'dark' : 'light';
}
function toggleTheme() {
  const current = document.body.classList.contains('dark') ? 'dark' : 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  localStorage.setItem(THEME_KEY, next);
}
function setupThemeButtons() {
  const btn = $('#themeToggle');
  const btnMobile = $('#themeToggleMobile');
  btn?.addEventListener('click', toggleTheme);
  btnMobile?.addEventListener('click', toggleTheme);
}

// --- Mobile sheet menu ---
function setupSheet() {
  const sheet = $('#sheet');
  const menuBtn = $('.menu-btn');
  const closeSheet = $('#closeSheet');
  if (!sheet || !menuBtn || !closeSheet) return;

  const open = () => { sheet.classList.add('open'); sheet.setAttribute('aria-hidden','false'); };
  const close = () => { sheet.classList.remove('open'); sheet.setAttribute('aria-hidden','true'); };

  menuBtn.addEventListener('click', open);
  closeSheet.addEventListener('click', (e) => { e.preventDefault(); close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
}

// --- Scroll reveal ---
function setupReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('show');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => io.observe(el));
}

// --- Scrollspy for nav ---
function setupScrollspy() {
  const ids = ['about','experience','projects','skills','education','contact'];
  const navLinks = $$('.nav-links a').filter(a => a.getAttribute('href').startsWith('#'));
  const spy = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const id = entry.target.id;
      const link = navLinks.find(a => a.getAttribute('href') === '#' + id);
      if (link) link.classList.toggle('active', entry.isIntersecting);
    });
  }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
  ids.forEach(id => { const el = document.getElementById(id); if (el) spy.observe(el); });
}

// --- Year ---
function setYear() { const el = $('#year'); if (el) el.textContent = new Date().getFullYear(); }

// --- URL safety (defend against javascript: etc.) ---
function safeHref(url) {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (trimmed.startsWith('#')) return trimmed;
  try {
    const u = new URL(trimmed, location.origin);
    return ['http:', 'https:'].includes(u.protocol) ? u.href : null;
  } catch { return null; }
}

// --- Projects loader (CLS-safe skeleton) ---
async function loadProjects() {
  const grid = $('#projectsGrid');
  if (!grid) return;
  grid.classList.add('skeleton');
  grid.setAttribute('aria-busy', 'true');
  grid.innerHTML = '<div class="sk"></div><div class="sk"></div><div class="sk"></div>';

  try {
    const res = await fetch('projects.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch projects.json');
    const items = await res.json();
    if (!Array.isArray(items)) throw new Error('projects.json must be an array');

    grid.classList.remove('skeleton');
    grid.removeAttribute('aria-busy');
    grid.innerHTML = '';
    items.forEach(p => grid.appendChild(renderProjectCard(p)));
  } catch (err) {
    grid.classList.remove('skeleton');
    grid.removeAttribute('aria-busy');
    grid.innerHTML = `<div class="muted">Could not load projects. ${escapeHtml(err.message)}</div>`;
  }
}

function renderProjectCard(p) {
  const card = document.createElement('article');
  card.className = 'project-card';

  const live = safeHref(p.live);
  const repo = safeHref(p.repo);
  const paper = safeHref(p.paper);

  card.innerHTML = `
    <h3>${escapeHtml(p.title || 'Untitled Project')}</h3>
    <p>${escapeHtml(p.description || '')}</p>
    <div class="pills small">${(p.tags || []).map(t => `<span class="pill">${escapeHtml(t)}</span>`).join('')}</div>
    <div class="links">
      ${live ? `<a class="btn" href="${live}" target="_blank" rel="noopener noreferrer">Live ↗</a>` : ''}
      ${repo ? `<a class="btn" href="${repo}" target="_blank" rel="noopener noreferrer">Code ↗</a>` : ''}
      ${paper ? `<a class="btn" href="${paper}" target="_blank" rel="noopener noreferrer">Paper ↗</a>` : ''}
    </div>
  `;
  return card;
}

function escapeHtml(s) {
  return String(s)
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'",'&#039;');
}

// --- Init ---
(function init() {
  applyTheme(detectInitialTheme());
  setupSheet();
  setupReveal();
  setupScrollspy();
  setYear();
  setupThemeButtons();
  loadProjects();
})();
