import './style.css';

/* ═══════════ Theme toggle ═══════════ */
const root = document.documentElement;
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

function readStoredTheme() {
  try {
    return localStorage.getItem('theme');
  } catch {
    return null;
  }
}

function applyTheme(theme) {
  root.setAttribute('data-theme', theme);
}

applyTheme(readStoredTheme() || (darkQuery.matches ? 'dark' : 'light'));

document.getElementById('theme-toggle').addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try {
    localStorage.setItem('theme', next);
  } catch {
    /* storage unavailable: theme still applies for this visit */
  }
});

darkQuery.addEventListener('change', (e) => {
  if (!readStoredTheme()) applyTheme(e.matches ? 'dark' : 'light');
});

/* ═══════════ Greedy navigation ═══════════ */
const visibleList = document.getElementById('visible-links');
const hiddenList = document.getElementById('hidden-links');
const moreBtn = document.getElementById('greedy-btn');
const navItems = Array.from(visibleList.children);

function closeMenu() {
  hiddenList.hidden = true;
  moreBtn.setAttribute('aria-expanded', 'false');
}

function layoutNav() {
  closeMenu();
  navItems.forEach((li) => visibleList.appendChild(li));
  moreBtn.hidden = true;
  if (visibleList.scrollWidth <= visibleList.clientWidth) return;

  moreBtn.hidden = false;
  while (visibleList.children.length > 1 && visibleList.scrollWidth > visibleList.clientWidth) {
    hiddenList.prepend(visibleList.lastElementChild);
  }
}

moreBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const open = hiddenList.hidden;
  hiddenList.hidden = !open;
  moreBtn.setAttribute('aria-expanded', String(open));
});

document.addEventListener('click', (e) => {
  if (!hiddenList.hidden && !hiddenList.contains(e.target)) closeMenu();
});

hiddenList.addEventListener('click', (e) => {
  if (e.target.closest('a')) closeMenu();
});

let navFrame = 0;
window.addEventListener('resize', () => {
  cancelAnimationFrame(navFrame);
  navFrame = requestAnimationFrame(layoutNav);
});

layoutNav();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutNav);

/* ═══════════ Scrollspy (active nav pill) ═══════════ */
const navLinks = navItems.map((li) => li.querySelector('a'));
const sectionLinks = new Map();
navLinks.forEach((a) => {
  const href = a.getAttribute('href');
  if (href && href.startsWith('#') && href.length > 1) {
    const section = document.getElementById(href.slice(1));
    if (section) sectionLinks.set(section, a);
  }
});

function setActive(link) {
  navLinks.forEach((a) => a.classList.toggle('active', a === link));
}

const sections = Array.from(sectionLinks.keys());

function updateActive() {
  const offset = 96;
  let current = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top - offset <= 0) current = section;
  }
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  if (atBottom) current = sections[sections.length - 1];
  setActive(sectionLinks.get(current));
}

let spyFrame = 0;
window.addEventListener('scroll', () => {
  cancelAnimationFrame(spyFrame);
  spyFrame = requestAnimationFrame(updateActive);
}, { passive: true });
updateActive();

/* ═══════════ Lightbox ═══════════ */
const lightbox = document.getElementById('lightbox');
const lightboxImg = lightbox.querySelector('img');
let lastTrigger = null;

function openLightbox(img, trigger) {
  lightboxImg.src = img.currentSrc || img.src;
  lightboxImg.alt = img.alt;
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
  lastTrigger = trigger;
}

function closeLightbox() {
  lightbox.hidden = true;
  document.body.style.overflow = '';
  if (lastTrigger) lastTrigger.focus();
}

document.querySelectorAll('.life-photo').forEach((btn) => {
  btn.addEventListener('click', () => openLightbox(btn.querySelector('img'), btn));
});

lightbox.addEventListener('click', closeLightbox);

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!lightbox.hidden) closeLightbox();
  else if (!hiddenList.hidden) {
    closeMenu();
    moreBtn.focus();
  }
});
