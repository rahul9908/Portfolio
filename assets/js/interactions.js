/* Micro-interactions: tab glide, magnetic buttons, skeleton handoff. Loaded after main.js. */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Skeleton handoff for the slow iframes (3D world, Recall)
  document.querySelectorAll('.world-frame, .phone-frame').forEach(frame => {
    const iframe = frame.querySelector('iframe');
    if (!iframe) return;
    const sk = document.createElement('div');
    sk.className = 'frame-skeleton'; sk.setAttribute('aria-hidden', 'true');
    frame.prepend(sk);
    const ready = () => frame.classList.add('frame-ready');
    iframe.addEventListener('load', ready, { once: true });
    setTimeout(ready, 9000);   // never leave a shimmer forever
  });

  if (reduce) return;

  // Tab pill glide: stretch toward the new tab first, then pull the trailing edge in
  const ind = document.querySelector('.tab-indicator');
  if (ind) {
    const horizontal = () => window.matchMedia('(max-width: 820px)').matches;
    let prev = document.querySelector('.exp-tab.active');
    document.querySelectorAll('.exp-tab').forEach(tab => tab.addEventListener('click', () => glide(tab)));
    document.querySelectorAll('.exp-tab').forEach(tab => tab.addEventListener('focus', () => { if (tab.classList.contains('active')) glide(tab); }));
    function glide(tab) {
      if (!prev || prev === tab) { prev = tab; return; }
      const [pos, size] = horizontal() ? ['offsetLeft', 'offsetWidth'] : ['offsetTop', 'offsetHeight'];
      const [vp, vs] = horizontal() ? ['--ind-x', '--ind-w'] : ['--ind-y', '--ind-h'];
      const a0 = prev[pos], a1 = a0 + prev[size], b0 = tab[pos], b1 = b0 + tab[size];
      const s = Math.min(a0, b0), e = Math.max(a1, b1);
      ind.style.setProperty(vp, s + 'px'); ind.style.setProperty(vs, (e - s) + 'px');   // leading edge out
      setTimeout(() => { ind.style.setProperty(vp, b0 + 'px'); ind.style.setProperty(vs, (b1 - b0) + 'px'); }, 170);  // trailing edge catches up
      prev = tab;
    }
  }

  // Magnetic buttons (mouse only)
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll('.hero-cta .btn-primary, .hero-cta .btn-outline, .world-cta, .contact-inner .btn-large').forEach(btn => {
    btn.classList.add('magnetic');
    const label = document.createElement('span');
    label.className = 'mag-label';
    while (btn.firstChild) label.appendChild(btn.firstChild);
    btn.appendChild(label);
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      btn.classList.add('is-pulling');
      btn.style.transform = `translate(${dx * 0.22}px, ${dy * 0.3}px)`;
      label.style.transform = `translate(${dx * 0.1}px, ${dy * 0.12}px)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.classList.remove('is-pulling');
      btn.style.transform = ''; label.style.transform = '';
    });
  });
})();

// Intro video: swap the thumbnail for the YouTube player on click
document.querySelectorAll('.intro-play').forEach(btn => btn.addEventListener('click', () => {
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${btn.dataset.video}?autoplay=1&rel=0`;
  f.title = btn.getAttribute('aria-label').replace('Play ', '');
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.allowFullscreen = true;
  btn.replaceWith(f);
  f.focus();
}));
