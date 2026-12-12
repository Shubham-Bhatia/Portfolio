(() => {
  const section = document.querySelector('.google-scroll-reveal');
  if (!section) return;
  const panels = [...section.querySelectorAll('.google-scroll-reveal__panel')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = v => Math.max(0, Math.min(1, v));
  const smooth = v => { const t = clamp(v); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  let frame = 0;
  function draw() {
    frame = 0;
    const rect = section.getBoundingClientRect();
    const vh = window.innerHeight;
    const vw = document.documentElement.clientWidth;
    const progress = reduced.matches ? 1 : clamp(-rect.top / Math.max(1, rect.height - vh));
    const morph = smooth(progress / .48);
    const spread = smooth((progress - .40) / .48);
    const portraitWidth = Math.min(vw * .22, 360);
    const gap = Math.min(vw * .022, 32);
    const landscapeWidth = Math.min(vw * .72, 1050);
    const landscapeHeight = Math.min(vh * .46, 470);
    const portraitHeight = Math.min(vh * .64, 590);
    const width = lerp(landscapeWidth, portraitWidth, morph);
    const height = lerp(landscapeHeight, portraitHeight, morph);
    // Keep the main panel centred as two rear panels slide out.
    const slots = [0, -1, 1];
    panels.forEach((panel, i) => {
      panel.style.width = `${width}px`;
      panel.style.height = `${height}px`;
      const x = slots[i] * (portraitWidth + gap) * spread;
      const y = i === 0 ? 0 : (1 - spread) * 12;
      panel.style.transform = `translate(-50%, -50%) translate3d(${x}px,${y}px,0)`;
      panel.style.opacity = i === 0 ? '1' : String(smooth((progress - .4) / .16));
      panel.style.borderRadius = `${lerp(32, 22, morph)}px`;
      const label = panel.querySelector('.google-scroll-reveal__label');
      if (label) {
        const reveal = smooth((progress - .78) / .16);
        label.style.opacity = String(reveal);
        label.style.transform = `translateY(${(1 - reveal) * 8}px)`;
      }
    });
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  reduced.addEventListener('change', schedule);
  schedule();
})();
