const renderFurryName = (canvas) => {
  const title = canvas.parentElement;
  const lines = Array.from(title.querySelectorAll(".first-name, .last-name"));
  const titleRect = title.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  const padding = 20;
  const width = Math.round((titleRect.width + padding * 2) * scale);
  const height = Math.round((titleRect.height + padding * 2) * scale);
  if (!width || !height || !lines.length) return;

  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  const mask = document.createElement("canvas");
  mask.width = width;
  mask.height = height;
  const maskCtx = mask.getContext("2d");

  lines.forEach((line) => {
    const lineRect = line.getBoundingClientRect();
    const style = window.getComputedStyle(line);
    maskCtx.font = `${style.fontWeight} ${parseFloat(style.fontSize) * scale}px ${style.fontFamily}`;
    maskCtx.textAlign = "center";
    const metrics = maskCtx.measureText(line.textContent);
    const centerY = (lineRect.top - titleRect.top + lineRect.height / 2 + padding) * scale;
    const baseline = centerY + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
    maskCtx.fillStyle = "#f7f7f7";
    maskCtx.fillText(line.textContent, (lineRect.left - titleRect.left + lineRect.width / 2 + padding) * scale, baseline);
  });

  const pixels = maskCtx.getImageData(0, 0, width, height).data;
  const alphaAt = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return 0;
    return pixels[(Math.floor(y) * width + Math.floor(x)) * 4 + 3];
  };

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.82)";
  ctx.shadowBlur = 9 * scale;
  ctx.shadowOffsetY = 6 * scale;
  const puffRadius = 4.5 * scale;
  for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 12) {
    ctx.drawImage(mask, Math.cos(angle) * puffRadius, Math.sin(angle) * puffRadius);
  }
  ctx.drawImage(mask, 0, 0);
  ctx.restore();

  ctx.save();
  ctx.globalCompositeOperation = "source-in";
  const bodyGradient = ctx.createLinearGradient(0, 0, 0, height);
  bodyGradient.addColorStop(0, "#ffffff");
  bodyGradient.addColorStop(0.48, "#c7c9cc");
  bodyGradient.addColorStop(1, "#f5f5f5");
  ctx.fillStyle = bodyGradient;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();

  ctx.lineCap = "round";
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  const fiberStep = Math.max(2, Math.round(2.15 * scale));
  for (let y = 1; y < height - 1; y += fiberStep) {
    for (let x = 1; x < width - 1; x += fiberStep) {
      const jitterX = x + (Math.random() - 0.5) * fiberStep;
      const jitterY = y + (Math.random() - 0.5) * fiberStep;
      if (alphaAt(jitterX, jitterY) < 80) continue;
      const angle = -1.3 + (Math.random() - 0.5) * 2.2;
      const length = (4 + Math.random() * 9) * scale;
      const bend = (Math.random() - 0.5) * 3.5 * scale;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      ctx.strokeStyle = Math.random() > 0.44
        ? `rgba(255, 255, 255, ${0.42 + Math.random() * 0.5})`
        : `rgba(75, 80, 88, ${0.18 + Math.random() * 0.34})`;
      ctx.lineWidth = (0.45 + Math.random() * 0.85) * scale;
      ctx.beginPath();
      ctx.moveTo(jitterX, jitterY);
      ctx.quadraticCurveTo(jitterX + dx * length * 0.45 - dy * bend, jitterY + dy * length * 0.45 + dx * bend, jitterX + dx * length, jitterY + dy * length);
      ctx.stroke();
    }
  }
  ctx.restore();

  const radius = Math.max(2, Math.round(3 * scale));
  const step = Math.max(2, Math.round(1.2 * scale));
  const edgePoints = [];
  for (let y = radius; y < height - radius; y += step) {
    for (let x = radius; x < width - radius; x += step) {
      if (alphaAt(x, y) < 100) continue;
      const gx = alphaAt(x - radius, y) - alphaAt(x + radius, y);
      const gy = alphaAt(x, y - radius) - alphaAt(x, y + radius);
      const magnitude = Math.hypot(gx, gy);
      if (magnitude > 70) edgePoints.push([x, y, gx / magnitude, gy / magnitude]);
    }
  }

  ctx.shadowColor = "rgba(255, 255, 255, 0.38)";
  ctx.shadowBlur = 1.5 * scale;
  edgePoints.forEach(([x, y, outwardX, outwardY]) => {
    const hairs = Math.random() > 0.35 ? 5 : 4;
    for (let hair = 0; hair < hairs; hair += 1) {
      const angle = Math.atan2(outwardY, outwardX) + (Math.random() - 0.5) * 1.05;
      const length = (4 + Math.random() * 11) * scale;
      const bend = (Math.random() - 0.5) * 4.5 * scale;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      ctx.strokeStyle = Math.random() > 0.16
        ? `rgba(248, 249, 250, ${0.5 + Math.random() * 0.48})`
        : `rgba(105, 110, 118, ${0.24 + Math.random() * 0.3})`;
      ctx.lineWidth = (0.4 + Math.random() * 1) * scale;
      ctx.beginPath();
      ctx.moveTo(x - dx * scale, y - dy * scale);
      ctx.quadraticCurveTo(x + dx * length * 0.45 - dy * bend, y + dy * length * 0.45 + dx * bend, x + dx * length, y + dy * length);
      ctx.stroke();
    }
  });
};

const furryName = document.querySelector("[data-furry-name]");
if (furryName) {
  const draw = () => renderFurryName(furryName);
  document.fonts?.ready.then(draw);
  window.addEventListener("resize", draw);
}

const alignFurryLetters = () => {
  const title = document.querySelector("[data-furry-title]");
  const layer = title?.querySelector("[data-furry-letter-layer]");
  const letters = Array.from(layer?.querySelectorAll("[data-furry-letter]") || []);
  const lines = Array.from(title?.querySelectorAll(".first-name, .last-name") || []);
  if (!title || !layer || !letters.length || !lines.length) return;

  const characterRects = [];
  lines.forEach((line) => {
    const textNode = Array.from(line.childNodes).find((node) => node.nodeType === Node.TEXT_NODE);
    if (!textNode) return;

    const style = window.getComputedStyle(line);
    const context = document.createElement("canvas").getContext("2d");
    context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;

    Array.from(textNode.textContent || "").forEach((character, index) => {
      const range = document.createRange();
      range.setStart(textNode, index);
      range.setEnd(textNode, index + 1);
      const rangeRect = range.getBoundingClientRect();
      const metrics = context.measureText(character);
      const fontAscent = metrics.fontBoundingBoxAscent || rangeRect.height * 0.8;
      const actualAscent = metrics.actualBoundingBoxAscent || rangeRect.height * 0.72;
      const actualDescent = metrics.actualBoundingBoxDescent || 0;
      const actualLeft = Number.isFinite(metrics.actualBoundingBoxLeft)
        ? metrics.actualBoundingBoxLeft
        : 0;
      const actualRight = Number.isFinite(metrics.actualBoundingBoxRight)
        ? metrics.actualBoundingBoxRight
        : rangeRect.width;

      characterRects.push({
        left: rangeRect.left - actualLeft,
        top: rangeRect.top + fontAscent - actualAscent,
        width: Math.max(1, actualLeft + actualRight),
        height: Math.max(1, actualAscent + actualDescent),
      });
      range.detach();
    });
  });

  if (characterRects.length !== letters.length) return;

  const titleRect = title.getBoundingClientRect();
  letters.forEach((letter, index) => {
    const rect = characterRects[index];
    letter.style.left = `${rect.left - titleRect.left}px`;
    letter.style.top = `${rect.top - titleRect.top}px`;
    letter.style.width = `${rect.width}px`;
    letter.style.height = `${rect.height}px`;
  });
};

const furryTitle = document.querySelector("[data-furry-title]");
if (furryTitle) {
  let alignmentFrame;
  const scheduleFurryAlignment = () => {
    window.cancelAnimationFrame(alignmentFrame);
    alignmentFrame = window.requestAnimationFrame(alignFurryLetters);
  };

  scheduleFurryAlignment();
  document.fonts?.ready.then(scheduleFurryAlignment);
  window.addEventListener("resize", scheduleFurryAlignment);

  if ("ResizeObserver" in window) {
    const furryResizeObserver = new ResizeObserver(scheduleFurryAlignment);
    furryResizeObserver.observe(furryTitle);
  }
}

const firstName = document.querySelector("[data-front-first]");
const lastName = document.querySelector("[data-front-last]");

if (firstName && lastName) {
  const firstWord = firstName.dataset.frontFirst || "SHUBHAM";
  const lastWord = lastName.dataset.frontLast || "BHATIA";
  const timers = [];

  firstWord.split("").forEach((_, index) => {
    timers.push(
      window.setTimeout(() => {
        firstName.textContent = firstWord.slice(0, index + 1);
      }, 300 + index * 120)
    );
  });

  lastWord.split("").forEach((_, index) => {
    timers.push(
      window.setTimeout(() => {
        lastName.textContent = lastWord.slice(0, index + 1);
      }, 300 + firstWord.length * 120 + 220 + index * 120)
    );
  });
}

const processSection = document.querySelector("[data-process-section]");
const processList = document.querySelector("[data-process-list]");
const processItems = Array.from(document.querySelectorAll("[data-process-item]"));
const processImages = Array.from(document.querySelectorAll("[data-process-image]"));
const processLogos = document.querySelector("[data-process-logos]");
const clientLogos = Array.from(document.querySelectorAll("[data-client-logo]"));

if (processSection && processList && processItems.length && processImages.length) {
  const stickyPanel = processList.closest(".process-sticky");
  const processMedia = processSection.querySelector("[data-process-media]");
  const mobileProcessQuery = window.matchMedia("(max-width: 720px)");
  const maxIndex = processItems.length - 1;
  let activeIndex = -1;
  let processFrame = 0;
  let lastViewportWidth = window.innerWidth;

  const getProcessProgress = () => {
    const rect = processSection.getBoundingClientRect();
    const viewportHeight = stickyPanel?.clientHeight || document.documentElement.clientHeight;
    const scrollable = Math.max(1, rect.height - viewportHeight);
    return Math.min(1, Math.max(0, -rect.top / scrollable));
  };

  const centerProcessListAt = (stepProgress) => {
    if (!stickyPanel) return;

    const lowerIndex = Math.floor(stepProgress);
    const upperIndex = Math.min(maxIndex, Math.ceil(stepProgress));
    const lowerItem = processItems[lowerIndex];
    const upperItem = processItems[upperIndex];
    if (!lowerItem || !upperItem) return;

    let panelCenter = stickyPanel.clientHeight / 2;
    if (mobileProcessQuery.matches && processMedia) {
      const mediaBottom = processMedia.offsetTop + processMedia.offsetHeight;
      const mediaGap = Math.max(52, Math.min(68, stickyPanel.clientHeight * 0.08));
      panelCenter = Math.min(stickyPanel.clientHeight - 48, mediaBottom + mediaGap);
    }

    const lowerCenter = processList.offsetTop + lowerItem.offsetTop + lowerItem.offsetHeight / 2;
    const upperCenter = processList.offsetTop + upperItem.offsetTop + upperItem.offsetHeight / 2;
    const mix = stepProgress - lowerIndex;
    const targetCenter = lowerCenter + (upperCenter - lowerCenter) * mix;
    const nextOffset = Math.round(panelCenter - targetCenter);
    processList.style.setProperty("--process-list-offset", `${nextOffset}px`);
  };

  const setActiveProcessStep = (index) => {
    if (index === activeIndex) return;
    activeIndex = index;

    processItems.forEach((item, itemIndex) => {
      item.classList.toggle("is-active", itemIndex === activeIndex);
      item.classList.toggle("is-revealed", itemIndex <= activeIndex);
    });

    processImages.forEach((image, imageIndex) => {
      image.classList.toggle("is-active", imageIndex === activeIndex);
    });

    if (processLogos) {
      processLogos.classList.toggle("is-active", activeIndex === maxIndex);
    }

    if (activeIndex !== maxIndex && processLogos) {
      processLogos.classList.remove("is-revealing");
    }
  };

  const updateClientLogos = (stepProgress) => {
    if (!processLogos || !clientLogos.length) return;

    const revealStart = maxIndex - 0.5;
    const revealProgress = Math.min(1, Math.max(0, (stepProgress - revealStart) / 0.5));
    const visibleCount = Math.round(revealProgress * clientLogos.length);

    processLogos.classList.toggle("is-revealing", visibleCount > 0);
    clientLogos.forEach((logo, logoIndex) => {
      logo.classList.toggle("is-visible", logoIndex < visibleCount);
    });
  };

  const updateProcessStep = () => {
    const progress = getProcessProgress();
    const stepProgress = progress * maxIndex;
    const nextStep = Math.min(maxIndex, Math.round(stepProgress));
    centerProcessListAt(mobileProcessQuery.matches ? nextStep : stepProgress);
    updateClientLogos(stepProgress);
    setActiveProcessStep(nextStep);
  };

  const scheduleProcessUpdate = () => {
    if (processFrame) return;
    processFrame = window.requestAnimationFrame(() => {
      processFrame = 0;
      updateProcessStep();
    });
  };

  const handleProcessResize = () => {
    const nextViewportWidth = window.innerWidth;
    const isHeightOnlyMobileResize =
      mobileProcessQuery.matches && Math.abs(nextViewportWidth - lastViewportWidth) < 2;
    lastViewportWidth = nextViewportWidth;
    if (!isHeightOnlyMobileResize) scheduleProcessUpdate();
  };

  updateProcessStep();
  window.addEventListener("scroll", scheduleProcessUpdate, { passive: true });
  window.addEventListener("resize", handleProcessResize);
  window.addEventListener("orientationchange", scheduleProcessUpdate);
}

const interactionSection = document.querySelector("[data-interaction-section]");
const interactionSticky = interactionSection?.querySelector(".interaction-sticky");
const navbar = document.querySelector("[data-navbar]");
const cafeSection = processSection;
const interactionCards = Array.from(document.querySelectorAll("[data-interaction-card]"));

if (navbar && cafeSection) {
  const updateCafeNavState = () => {
    const rect = cafeSection.getBoundingClientRect();
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    const cafeHasReached = rect.top < viewportHeight * 0.78;
    navbar.classList.toggle("is-cafe-visible", cafeHasReached);
  };

  updateCafeNavState();
  window.addEventListener("scroll", updateCafeNavState, { passive: true });
  window.addEventListener("resize", updateCafeNavState);
}

if (interactionSection && interactionCards.length) {
  let activeInteractionIndex = -1;
  const maxInteractionIndex = interactionCards.length - 1;
  let scrollLockUntil = 0;

  const getInteractionScrollMetrics = () => {
    const sectionTop = interactionSection.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, interactionSection.offsetHeight - window.innerHeight);
    return { sectionTop, scrollable };
  };

  const setActiveInteraction = (index) => {
    if (index === activeInteractionIndex) return;
    activeInteractionIndex = index;

    interactionCards.forEach((card, cardIndex) => {
      card.classList.toggle("is-active", cardIndex === activeInteractionIndex);
    });
  };

  const scrollToInteractionIndex = (index) => {
    const nextIndex = Math.min(maxInteractionIndex, Math.max(0, index));
    const { sectionTop, scrollable } = getInteractionScrollMetrics();
    const targetProgress = (nextIndex / maxInteractionIndex) * 0.98;
    scrollLockUntil = Date.now() + 560;
    setActiveInteraction(nextIndex);
    window.scrollTo({
      top: sectionTop + scrollable * targetProgress,
      behavior: "smooth",
    });
  };

  const updateInteractionSection = () => {
    const rect = interactionSection.getBoundingClientRect();
    const scrollable = Math.max(1, rect.height - window.innerHeight);
    const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
    const fadeProgress = Math.min(1, Math.max(0, 1 - rect.top / (window.innerHeight * 0.38)));
    const cardProgress = Math.min(1, progress / 0.98);

    if (interactionSticky) {
      interactionSticky.style.setProperty("--interaction-fade-opacity", fadeProgress.toFixed(3));
      interactionSticky.style.setProperty("--interaction-fade-y", `${(1 - fadeProgress) * 9}vh`);
    }

    if (Date.now() > scrollLockUntil) {
      setActiveInteraction(Math.min(maxInteractionIndex, Math.round(cardProgress * maxInteractionIndex)));
    }
  };

  interactionCards.forEach((card, cardIndex) => {
    card.addEventListener("click", () => {
      scrollToInteractionIndex(cardIndex);
    });
  });

  window.addEventListener("keydown", (event) => {
    const activeTag = document.activeElement?.tagName?.toLowerCase();
    if (activeTag === "input" || activeTag === "textarea" || activeTag === "select") return;
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;

    const rect = interactionSection.getBoundingClientRect();
    const isInteractionVisible = rect.top < window.innerHeight * 0.84 && rect.bottom > window.innerHeight * 0.16;
    if (!isInteractionVisible) return;

    event.preventDefault();
    scrollToInteractionIndex(activeInteractionIndex + (event.key === "ArrowRight" ? 1 : -1));
  });

  updateInteractionSection();
  window.addEventListener("scroll", updateInteractionSection, { passive: true });
  window.addEventListener("resize", updateInteractionSection);
}

const categoryTabs = Array.from(document.querySelectorAll("[data-category-tab]"));

categoryTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    categoryTabs.forEach((candidate) => {
      const isActive = candidate === tab;
      candidate.classList.toggle("is-active", isActive);
      candidate.setAttribute("aria-selected", isActive ? "true" : "false");
    });
  });
});

const banner = document.querySelector("[data-banner]");
const frontBanner = document.querySelector("[data-front-banner]");

window.createFluidBannerReveal?.({ banner, frontBanner });

const projectDialog = document.querySelector("[data-project-dialog]");
const projectFrame = document.querySelector("[data-project-frame]");
document.querySelectorAll("[data-project-open]").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (!projectDialog || !projectFrame || !projectDialog.showModal) return;
    event.preventDefault();
    const title = link.dataset.projectTitle || "Alfa 51";
    projectDialog.setAttribute("aria-label", `${title} project`);
    projectFrame.title = `${title} project`;
    projectFrame.src = link.href;
    projectDialog.showModal();
  });
});
document.querySelector("[data-project-close]")?.addEventListener("click", () => projectDialog.close());
projectDialog?.addEventListener("close", () => { projectFrame.removeAttribute("src"); });
