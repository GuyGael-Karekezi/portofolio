const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
const mobile = matchMedia('(max-width: 720px)');
const pages = new Map([...document.querySelectorAll('main > section')].map(section => [`#${section.id}`, section]));
const routeLinks = [...document.querySelectorAll('.brand, #nav a')];
let currentPage;

function closeMenu(restoreFocus = false) {
  menu.setAttribute('aria-expanded', 'false');
  nav.hidden = mobile.matches;
  if (restoreFocus) menu.focus();
}

function syncMenu() {
  menu.hidden = !mobile.matches;
  closeMenu(mobile.matches && nav.contains(document.activeElement));
}

function showPage(route, moveFocus = false) {
  const page = pages.get(route) ?? pages.get('#top');
  if (page !== currentPage) {
    if (currentPage) currentPage.classList.remove('page-enter');
    currentPage = page;
    pages.forEach(section => { section.hidden = section !== page; });
    routeLinks.forEach(link => {
      if (link.hash === `#${page.id}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    page.classList.add('page-enter');
  }
  if (moveFocus) {
    const heading = page.querySelector('h1, h2');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
  scrollTo({ top: 0, behavior: 'instant' });
}

syncMenu();
mobile.addEventListener('change', syncMenu);
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!open));
  nav.hidden = open;
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') closeMenu(true);
});

document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[href^="#"]');
  if (!link || !pages.has(link.hash)) return;
  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  showPage(link.hash, true);
  closeMenu();
});

addEventListener('hashchange', () => {
  if (location.hash === '#main') return;
  showPage(location.hash, true);
  closeMenu();
});

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
showPage(location.hash);
document.querySelector('#year').textContent = new Date().getFullYear();

const themeButton = document.querySelector('#theme');
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
const root = document.documentElement;

function updateThemeButton() {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : systemTheme.matches;
  themeButton.setAttribute('aria-pressed', String(dark));
  themeButton.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  document.querySelector('meta[name="theme-color"]').content = dark ? '#151523' : '#f8f7f3';
}

themeButton.hidden = false;
updateThemeButton();
themeButton.addEventListener('click', () => {
  root.dataset.theme = themeButton.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
  try { localStorage.setItem('portfolio-theme', root.dataset.theme); } catch {}
  updateThemeButton();
});
systemTheme.addEventListener('change', updateThemeButton);

const canvas = document.querySelector('#network');
const context = canvas.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

if (context) {
  const points = Array.from({ length: 42 }, (_, index) => ({
    x: ((index * 73 + 19) % 197) / 197,
    y: ((index * 113 + 31) % 199) / 199,
    phase: index * 2.39996,
  }));
  let width, height, frame;
  let lastDraw = 0;

  function draw(time) {
    context.clearRect(0, 0, width, height);
    const smallerScreen = width < 720;
    const reach = smallerScreen ? 113 : 190;
    const phase = time / 6000;
    const nodes = points.slice(0, smallerScreen ? 25 : points.length).map(point => ({
      x: point.x * width + Math.cos(phase + point.phase) * 12,
      y: point.y * height + Math.sin(phase + point.phase) * 12,
    }));
    context.lineWidth = .8;
    nodes.forEach((node, index) => {
      for (let next = index + 1; next < nodes.length; next++) {
        const neighbor = nodes[next];
        const distance = Math.hypot(node.x - neighbor.x, node.y - neighbor.y);
        if (distance > reach) continue;
        context.beginPath();
        context.moveTo(node.x, node.y);
        context.lineTo(neighbor.x, neighbor.y);
        context.strokeStyle = `rgba(112, 106, 207, ${.39 * (1 - distance / reach)})`;
        context.stroke();
      }
      context.beginPath();
      context.arc(node.x, node.y, index % 5 === 0 ? 2 : 1.2, 0, Math.PI * 2);
      context.fillStyle = 'rgba(133, 126, 224, .38)';
      context.fill();
    });
  }

  function animate(time) {
    if (time - lastDraw >= 32) {
      draw(time);
      lastDraw = time;
    }
    frame = requestAnimationFrame(animate);
  }

  function resizeNetwork() {
    const scale = Math.min(devicePixelRatio, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * scale;
    canvas.height = height * scale;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    draw(reducedMotion.matches ? 0 : performance.now());
  }

  function syncNetwork() {
    cancelAnimationFrame(frame);
    resizeNetwork();
    if (!reducedMotion.matches) frame = requestAnimationFrame(animate);
  }

  addEventListener('resize', resizeNetwork);
  reducedMotion.addEventListener('change', syncNetwork);
  syncNetwork();
}
