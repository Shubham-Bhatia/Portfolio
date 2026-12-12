(() => {
 const panel = document.querySelector('#enquiry');
 if (!panel) return;
 const backdrop = panel.closest('.enquiry__backdrop');
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 let queued = false;
 function render() {
  queued = false;
  if (backdrop) {
   const panelTop = panel.getBoundingClientRect().top - Number(panel.dataset.parallaxOffset || 0);
   const fill = Math.max(0, Math.min(1, (innerHeight * .95 - panelTop) / Math.max(innerHeight * .70, 1)));
   backdrop.style.setProperty('--enquiry-black-height', `${50 + fill * 50}%`);
  }
  if (panel.contains(document.activeElement)) return;
  const rect = panel.getBoundingClientRect();
  const offset = Number(panel.dataset.parallaxOffset || 0);
  const center = rect.top - offset + rect.height / 2;
  const progress = Math.max(-1, Math.min(1, (innerHeight / 2 - center) / (innerHeight / 2 + rect.height / 2)));
  const y = reduced.matches ? 0 : -progress * 16;
  panel.dataset.parallaxOffset = String(y);
  panel.style.translate = `0 ${y}px`;
 }
 function update() { if (!queued) { queued = true; requestAnimationFrame(render); } }
 addEventListener('scroll', update, {passive:true});
 addEventListener('resize', update);
 panel.addEventListener('focusout', update);
 reduced.addEventListener('change', update);
 render();
})();
