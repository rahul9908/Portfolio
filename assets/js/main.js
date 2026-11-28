/* ============================================================
   Rahul Tammalla Portfolio — Main JS
============================================================ */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


// === NAVBAR: solid after scroll, hide on scroll-down, show on scroll-up ===
const nav = document.getElementById('nav');
let lastScroll = 0;

window.addEventListener('scroll', () => {
  const current = window.scrollY;
  nav.classList.toggle('scrolled', current > 30);
  if (current <= 0 || current < lastScroll) nav.classList.remove('hidden');
  else if (current > lastScroll && current > 120 && !document.body.classList.contains('drawer-open')) nav.classList.add('hidden');
  lastScroll = current;
}, { passive: true });


// === MOBILE DRAWER ===
const hamburger     = document.getElementById('hamburger');
const drawer        = document.getElementById('drawer');
const drawerClose   = document.getElementById('drawerClose');
const drawerOverlay = document.getElementById('drawerOverlay');

const setDrawer = (open) => {
  drawer.classList.toggle('open', open);
  drawerOverlay.classList.toggle('visible', open);
  document.body.classList.toggle('drawer-open', open);
  document.body.style.overflow = open ? 'hidden' : '';
  hamburger.setAttribute('aria-expanded', String(open));
  (open ? drawerClose : hamburger).focus();
};

hamburger.addEventListener('click', () => setDrawer(true));
drawerClose.addEventListener('click', () => setDrawer(false));
drawerOverlay.addEventListener('click', () => setDrawer(false));
document.querySelectorAll('.drawer-link').forEach(l => l.addEventListener('click', () => setDrawer(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('open')) setDrawer(false); });


// === EXPERIENCE TABS (click + arrow keys, indicator follows the active tab) ===
const tabs      = Array.from(document.querySelectorAll('.exp-tab'));
const panels    = document.querySelectorAll('.exp-panel');
const indicator = document.querySelector('.tab-indicator');

function placeIndicator(btn) {
  if (!indicator || !btn) return;
  indicator.style.setProperty('--ind-y', btn.offsetTop + 'px');
  indicator.style.setProperty('--ind-h', btn.offsetHeight + 'px');
  indicator.style.setProperty('--ind-x', btn.offsetLeft + 'px');
  indicator.style.setProperty('--ind-w', btn.offsetWidth + 'px');
}

function activateTab(btn, focus) {
  tabs.forEach(t => {
    const on = t === btn;
    t.classList.toggle('active', on);
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
  });
  panels.forEach(p => p.classList.toggle('active', p.dataset.panel === btn.dataset.tab));
  placeIndicator(btn);
  if (focus) { btn.focus(); btn.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
}

tabs.forEach((tab, i) => {
  const panel = document.querySelector(`[data-panel="${tab.dataset.tab}"]`);
  tab.id = 'tab-' + tab.dataset.tab;
  if (panel) { panel.id = 'panel-' + tab.dataset.tab; panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', tab.id); tab.setAttribute('aria-controls', panel.id); }
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('keydown', (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (step) { e.preventDefault(); activateTab(tabs[(i + step + tabs.length) % tabs.length], true); }
  });
});
if (tabs.length) {
  activateTab(tabs.find(t => t.classList.contains('active')) || tabs[0]);
  window.addEventListener('resize', () => placeIndicator(document.querySelector('.exp-tab.active')));
}


// === SCROLL REVEAL ===
if (reduceMotion || !('IntersectionObserver' in window)) {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
} else {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  document.querySelectorAll('.other-grid, .build-grid').forEach(grid => {
    grid.querySelectorAll('.reveal').forEach((child, i) => { child.style.transitionDelay = `${Math.min(i, 6) * 60}ms`; });
  });
}


// === ACTIVE NAV LINK ===
const navAnchors = document.querySelectorAll('.nav-links a');
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navAnchors.forEach(a => {
      const on = a.getAttribute('href') === '#' + entry.target.id;
      a.classList.toggle('active-link', on);
      on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-40% 0px -55% 0px' });
document.querySelectorAll('section[id]').forEach(s => sectionObserver.observe(s));


// === STAT COUNTERS ===
const statNums = document.querySelectorAll('.stat-num');
if (reduceMotion) {
  statNums.forEach(el => { el.textContent = el.dataset.target; });
} else {
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target, target = parseInt(el.dataset.target, 10), start = performance.now();
      (function tick(now) {
        const p = Math.min((now - start) / 1400, 1);
        el.textContent = Math.round((1 - Math.pow(1 - p, 3)) * target);
        if (p < 1) requestAnimationFrame(tick);
      })(start);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.6 });
  statNums.forEach(el => counterObserver.observe(el));
}
