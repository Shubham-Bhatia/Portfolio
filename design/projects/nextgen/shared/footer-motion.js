(() => {
 const section = document.querySelector('.footer-end--reference');
 if (!section) return;
 const content = section.querySelectorAll('.footer-end__top, .footer-end__offices');
 const logo = section.querySelector('.footer-end__background-brand');
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 let queued = false;
 function render() {
  queued = false;
  const top = section.getBoundingClientRect().top + scrollY;
  const start = top - innerHeight;
  const end = Math.max(start + 1, document.documentElement.scrollHeight - innerHeight);
  const progress = Math.max(0, Math.min(1, (scrollY - start) / (end - start)));
  const remaining = reduced.matches ? 0 : 1 - progress;
  content.forEach(el => { el.style.transform = `translate3d(0,${remaining * 50}px,0)`; });
  if (logo) logo.style.transform = `translate3d(0,${remaining * 120}px,0)`;
 }
 function update() { if (!queued) { queued = true; requestAnimationFrame(render); } }
 addEventListener('scroll', update, { passive: true });
 addEventListener('resize', update);
 reduced.addEventListener('change', update);
 render();
})();
