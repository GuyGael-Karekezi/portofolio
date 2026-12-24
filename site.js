const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
const mobile = matchMedia('(max-width: 720px)');
const menuLinks = [...nav.querySelectorAll('a')];

function closeMenu(restoreFocus = false) {
  menu.setAttribute('aria-expanded', 'false');
  nav.hidden = mobile.matches;
  if (restoreFocus) menu.focus();
}

function syncMenu() {
  menu.hidden = !mobile.matches;
  closeMenu(mobile.matches && nav.contains(document.activeElement));
}

syncMenu();
mobile.addEventListener('change', syncMenu);
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!open));
  nav.hidden = open;
});

menuLinks.forEach(link => link.addEventListener('click', () => {
  if (!mobile.matches) return;
  const section = document.querySelector(link.hash);
  section.setAttribute('tabindex', '-1');
  section.focus({ preventScroll: true });
  closeMenu();
}));

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu(true);
  }
});

const sections = menuLinks.map(link => document.querySelector(link.hash));
const header = document.querySelector('.site-header');
let framePending = false;

function updateNavigation() {
  const readingLine = header.offsetHeight + 40;
  const current = sections.reduce((active, section) => (
    section.getBoundingClientRect().top <= readingLine ? section : active
  ), null);
  menuLinks.forEach(link => {
    if (current && link.hash === `#${current.id}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  framePending = false;
}

function scheduleNavigationUpdate() {
  if (framePending) return;
  framePending = true;
  requestAnimationFrame(updateNavigation);
}

addEventListener('scroll', scheduleNavigationUpdate, { passive: true });
addEventListener('resize', scheduleNavigationUpdate);
updateNavigation();

if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const reveals = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.add('is-revealing');
      reveals.unobserve(target);
    });
  }, { threshold: .08 });
  document.querySelectorAll('[data-reveal]').forEach(element => reveals.observe(element));
}

document.querySelector('#year').textContent = new Date().getFullYear();
