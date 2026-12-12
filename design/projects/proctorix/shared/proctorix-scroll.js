(() => {
  const section = document.querySelector('.proctorix-gradient-wrap');
  if (!section || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const clamp = value => Math.max(0, Math.min(1, value));
  const phase = (progress, start, end) => clamp((progress - start) / (end - start));
  let ticking = false;
  function update() {
    // The pinned scene plays forward and backward with the visitor's scroll.
    const travel = Math.max(1, section.offsetHeight - 2 * innerHeight);
    const progress = clamp(-section.getBoundingClientRect().top / travel);
    section.style.setProperty('--orbit-left', phase(progress, 0.03, 0.23));
    section.style.setProperty('--orbit-right', phase(progress, 0.23, 0.43));
    section.style.setProperty('--orbit-copy', phase(progress, 0.10, 0.22));
    section.style.setProperty('--orbit-copy-2', phase(progress, 0.20, 0.32));
    section.style.setProperty('--orbit-copy-3', phase(progress, 0.30, 0.42));
    section.style.setProperty('--orbit-upper', phase(progress, 0.43, 0.64));
    section.style.setProperty('--orbit-label-top', phase(progress, 0.65, 0.73));
    section.style.setProperty('--orbit-label-right', phase(progress, 0.72, 0.80));
    section.style.setProperty('--orbit-label-left', phase(progress, 0.79, 0.87));
    ticking = false;
  }
  function schedule() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  update();
})();

(() => {
  const orbit = document.querySelector('.proctorix-orbit');
  if (!orbit) return;
  const mappings = [['top', '.orbit-arc--top, .orbit-hit--top, .proctorix-orbit__label--top'], ['left', '.orbit-arc--left, .orbit-hit--left, .proctorix-orbit__label--left'], ['right', '.orbit-arc--right, .orbit-hit--right, .proctorix-orbit__label--right']];
  mappings.forEach(([key, selector]) => {
    orbit.querySelectorAll(selector + ', .orbit-keyword[data-orbit="' + key + '"]').forEach(target => {
      target.addEventListener('pointerenter', () => { orbit.dataset.active = key; });
      target.addEventListener('pointerleave', () => { delete orbit.dataset.active; });
    });
  });
})();
