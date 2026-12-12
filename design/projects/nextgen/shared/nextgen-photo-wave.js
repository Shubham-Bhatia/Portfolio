(() => {
  const wave = document.querySelector('.programmes-quiet__photos');
  if (!wave) return;
  const photos = [...wave.querySelectorAll('figure')];
  const heights = [40, 65, 52, 82, 68, 100, 68, 82, 52, 65, 40];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  const render = () => {
    frame = 0;
    if (motion.matches) {
      photos.forEach(photo => { photo.style.removeProperty('height'); photo.style.removeProperty('transform'); });
      return;
    }
    const rect = wave.getBoundingClientRect();
    const viewport = window.innerHeight;
    if (rect.bottom < -100 || rect.top > viewport + 100) return;
    const progress = Math.max(0, Math.min(1, (viewport - rect.top) / (viewport + rect.height)));
    const strength = window.innerWidth <= 700 ? 0.6 : 1;
    photos.forEach((photo, index) => {
      const base = heights[index % heights.length];
      const depth = 0.65 + (index % 3) * 0.2;
      const offset = (progress - 0.5) * 38 * depth * strength * (index % 2 ? -1 : 1);
      photo.style.height = `${base * (1 + progress * 0.18)}%`;
      photo.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    });
  };
  const schedule = () => { if (!frame) frame = window.requestAnimationFrame(render); };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  motion.addEventListener('change', schedule);
  schedule();
})();
