(() => {
  const section = document.querySelector('.nextgen-train');
  const track = section?.querySelector('.nextgen-train__track');
  if (!track) return;
  const template = track.querySelector('img');
  if (!template) return;
  const pointer = document.createElement('img');
  pointer.className = 'nextgen-train__pointer';
  pointer.src = new URL('../assets/nextgen/train-poke.svg?v=next-blue', document.currentScript.src).href;
  pointer.alt = '';
  pointer.setAttribute('aria-hidden', 'true');
  section.append(pointer);
  const labels = ['+ Placements', '+ Industry Skills', '+ Certifications', '+ Future Readiness', '+ Industry Exposure', '+ Live Projects', '+ Industry Visits', '+ Case Studies'];
  let labelIndex = 0;
  let count = 0;
  let frame = 0;
  let colourFrame = 0;
  const colourUrl = new URL('../assets/nextgen/train-wagon-colour.svg?v=gradient-black-wheels', document.currentScript.src).href;
  const preload = new Image();
  preload.src = colourUrl;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fit = () => {
    frame = 0;
    const width = track.querySelector('img').getBoundingClientRect().width || 100;
    pointer.style.left = `${width * 2.5}px`;
    pointer.style.top = `${parseFloat(getComputedStyle(section).paddingTop) + width * 160 / 420 + 18}px`;
    pointer.style.transform = 'translate(-50%, 0)';
    // Every repeated half must cover the entire viewport, plus overscan.
    const needed = Math.ceil(Math.max(12, Math.ceil(section.clientWidth / width) + 3) / 12) * 12;
    if (needed !== count) {
      count = needed;
      const groups = [0, 1].map(() => {
        const group = document.createElement('div');
        group.className = 'nextgen-train__group';
        for (let i = 0; i < count; i++) {
          const wagon = document.createElement('span');
          wagon.className = 'nextgen-train__wagon';
          const grey = template.cloneNode(true);
          const blue = template.cloneNode(true);
          grey.loading = blue.loading = 'eager';
          blue.src = colourUrl;
          const label = document.createElement('span');
          label.className = 'nextgen-train__label';
          wagon.append(grey, blue, label);
          group.append(wagon);
        }
        return group;
      });
      track.replaceChildren(...groups);
    }
    for (const wagon of track.querySelectorAll('.nextgen-train__wagon')) wagon.classList.remove('is-coloured');
    cancelAnimationFrame(colourFrame);
    if (reducedMotion.matches) {
      track.style.animation = 'none';
      return;
    }
    // Alternate five and seven wagons between tiny pauses, including at the loop seam.
    const beats = (count / 12) * 2;
    const pause = 0.085;
    const distance = count * width;
    const duration = distance / 110 + beats * pause;
    const keyframes = [{ transform: `translateX(${-distance}px)`, offset: 0 }];
    const stops = [];
    let elapsed = 0;
    let travelled = 0;
    for (let i = 0; i < beats; i++) {
      const step = (i % 2 === 0 ? 5 : 7) * width;
      travelled += step;
      elapsed += step / 110;
      const transform = `translateX(${-distance + travelled}px)`;
      keyframes.push({ transform, offset: elapsed / duration });
      stops.push({ time: elapsed * 1000, index: count - Math.round(travelled / width) + 2 });
      elapsed += pause;
      keyframes.push({ transform, offset: i === beats - 1 ? 1 : elapsed / duration });
    }
    track.style.animation = 'none';
    const started = performance.now();
    const wagons = [...track.querySelectorAll('.nextgen-train__wagon')];
    track.style.transform = `translateX(${-distance}px)`;
    let nextStop = 0;
    let cycle = 0;
    const colourAtPause = () => {
      const time = performance.now() - started;
      const currentCycle = Math.floor(time / (duration * 1000));
      if (currentCycle !== cycle) {
        // Carry visible wagons across the seam, then recycle offscreen wagons as grey.
        const [first, second] = track.children;
        for (let i = 0; i < count; i++) {
          second.children[i].classList.toggle('is-coloured', first.children[i].classList.contains('is-coloured'));
          second.children[i].querySelector('.nextgen-train__label').textContent = first.children[i].querySelector('.nextgen-train__label').textContent;
        }
        for (const wagon of first.children) wagon.classList.remove('is-coloured');
        cycle = currentCycle;
        nextStop = cycle * stops.length;
      }
      while (time >= Math.floor(nextStop / stops.length) * duration * 1000 + stops[nextStop % stops.length].time) {
        const index = stops[nextStop % stops.length].index;
        // Change only the wagon currently at the third visible position.
        wagons[index].querySelector('.nextgen-train__label').textContent = labels[labelIndex++ % labels.length];
        wagons[index].classList.add('is-coloured');
        nextStop++;
      }
      // Approach the wagon before the pause, touch it exactly when it changes,
      // then settle back into a gentle float underneath the third position.
      const eventTime = (n) => Math.floor(n / stops.length) * duration * 1000 + stops[n % stops.length].time;
      const upcoming = eventTime(nextStop) - time;
      const since = nextStop > 0 ? time - eventTime(nextStop - 1) : Infinity;
      const float = 5 + Math.sin(time * Math.PI * 2 / 2400) * 5;
      const smooth = (value) => value * value * (3 - 2 * value);
      let poke = 0;
      if (upcoming >= 0 && upcoming < 240) poke = smooth(1 - upcoming / 240);
      else if (since >= 0 && since < 360) poke = 1 - smooth(since / 360);
      const lift = float * (1 - poke) - 22 * poke;
      const sway = Math.sin(time * Math.PI * 2 / 3200) * 1.8 * (1 - poke);
      const tilt = Math.sin(time * Math.PI * 2 / 2800) * 3 * (1 - poke);
      pointer.style.transform = `translate(calc(-50% + ${sway}px), ${lift}px) rotate(${tilt}deg)`;
      // Position and colour update in the same paint, including the loop boundary.
      const progress = (time % (duration * 1000)) / (duration * 1000);
      let end = 1;
      while (end < keyframes.length - 1 && keyframes[end].offset < progress) end++;
      const from = keyframes[end - 1];
      const to = keyframes[end];
      const ratio = (progress - from.offset) / (to.offset - from.offset);
      const x1 = parseFloat(from.transform.slice(11));
      const x2 = parseFloat(to.transform.slice(11));
      track.style.transform = `translateX(${x1 + (x2 - x1) * ratio}px)`;
      colourFrame = requestAnimationFrame(colourAtPause);
    };
    colourFrame = requestAnimationFrame(colourAtPause);
  };
  window.addEventListener('resize', () => { if (!frame) frame = requestAnimationFrame(fit); }, { passive: true });
  reducedMotion.addEventListener('change', fit);
  fit();
})();
