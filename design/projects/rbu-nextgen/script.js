document.documentElement.classList.add('js');

const animatedElements = document.querySelectorAll(
  '.brand-lockup, .hero-title__left, .hero-title__right, .hero-visual, .admissions__content, .form-slot'
);

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add('is-visible');
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  animatedElements.forEach((element) => observer.observe(element));
} else {
  animatedElements.forEach((element) => element.classList.add('is-visible'));
}

const featureCallout = document.querySelector('.feature-callout');
const featurePointers = featureCallout
  ? Array.from(featureCallout.querySelectorAll('.feature-pointer'))
  : [];
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const scrambleCharacters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*+-=<>?/[]{}';
let activeFeatureIndex = 0;
let isFeatureAnimating = false;

function getScrambledText(targetText, progress) {
  const settledCharacters = Math.floor(targetText.length * progress);

  return Array.from(targetText, (character, index) => {
    if (/\s/.test(character) || index < settledCharacters) return character;

    const randomIndex = Math.floor(Math.random() * scrambleCharacters.length);
    return scrambleCharacters[randomIndex];
  }).join('');
}

function showNextFeature() {
  if (document.hidden || featurePointers.length < 2 || isFeatureAnimating) return;

  const currentPointer = featurePointers[activeFeatureIndex];
  const nextFeatureIndex = (activeFeatureIndex + 1) % featurePointers.length;
  const nextPointer = featurePointers[nextFeatureIndex];
  const currentHeadline = currentPointer.querySelector('.feature-pointer__headline');
  const currentDetail = currentPointer.querySelector('.feature-pointer__detail');
  const nextHeadlineText = nextPointer.querySelector('.feature-pointer__headline').textContent;
  const nextDetailText = nextPointer.querySelector('.feature-pointer__detail').textContent;
  const originalHeadlineText = currentHeadline.textContent;
  const originalDetailText = currentDetail.textContent;

  if (prefersReducedMotion.matches) {
    currentPointer.classList.remove('is-active');
    currentPointer.setAttribute('aria-hidden', 'true');
    nextPointer.classList.add('is-active');
    nextPointer.setAttribute('aria-hidden', 'false');
    activeFeatureIndex = nextFeatureIndex;
    return;
  }

  const animationDuration = 720;
  const characterChangeInterval = 80;
  const animationStart = window.performance.now();
  let lastCharacterChange = animationStart - characterChangeInterval;
  isFeatureAnimating = true;
  currentPointer.setAttribute('aria-hidden', 'true');
  featureCallout.classList.add('is-scrambling');

  function animateScramble(currentTime) {
    const progress = Math.min((currentTime - animationStart) / animationDuration, 1);
    const easedProgress = 1 - Math.pow(1 - progress, 2);

    if (currentTime - lastCharacterChange >= characterChangeInterval || progress === 1) {
      currentHeadline.textContent = getScrambledText(nextHeadlineText, easedProgress);
      currentDetail.textContent = getScrambledText(nextDetailText, easedProgress);
      lastCharacterChange = currentTime;
    }

    if (progress < 1) {
      window.requestAnimationFrame(animateScramble);
      return;
    }

    currentPointer.classList.remove('is-active');
    nextPointer.classList.add('is-active');
    nextPointer.setAttribute('aria-hidden', 'false');
    currentHeadline.textContent = originalHeadlineText;
    currentDetail.textContent = originalDetailText;
    activeFeatureIndex = nextFeatureIndex;
    isFeatureAnimating = false;
    featureCallout.classList.remove('is-scrambling');
  }

  window.requestAnimationFrame(animateScramble);
}

if (featurePointers.length > 1) {
  window.setInterval(showNextFeature, 4200);
}

const landingPage = document.querySelector('.landing-page');
const siteHeader = document.querySelector('.site-header');
const admissionsPanel = document.querySelector('.admissions');
const admissionsContent = document.querySelector('.admissions__content');
const admissionsHeading = document.querySelector('.admissions h1');
const featureCalloutPanel = document.querySelector('.feature-callout');
const formSlot = document.querySelector('.form-slot');
const heroVisual = document.querySelector('.hero-visual');
const heroTitleLeft = document.querySelector('.hero-title__left');
const heroTitleRight = document.querySelector('.hero-title__right');
const darkLogos = document.querySelectorAll('.brand-logo--dark');
const lightLogos = document.querySelectorAll('.brand-logo--light');
const brandDivider = document.querySelector('.brand-divider');
let admissionsDocumentTop = 1;
let admissionsBaseHeight = 1;
let landingBasePaddingBottom = 0;
let formBaseWidth = 1;
let formBaseHeight = 1;
let heroBaseDocumentTop = 0;
let heroBaseHeight = 1;
let scrollFrameRequested = false;

function clamp(value, minimum, maximum) {
  return Math.min(Math.max(value, minimum), maximum);
}

function updateScrollScene() {
  scrollFrameRequested = false;

  if (!landingPage || !admissionsPanel || !heroVisual) return;

  const scrollPosition = window.scrollY;
  const progress = clamp(scrollPosition / admissionsDocumentTop, 0, 1);
  const easedProgress = progress * progress * (3 - (2 * progress));
  const logoProgress = clamp((progress - 0.52) / 0.48, 0, 1);
  const counterScroll = Math.min(scrollPosition, admissionsDocumentTop);
  const isMobile = window.innerWidth <= 760;
  const targetPanelHeight = isMobile
    ? Math.max(admissionsBaseHeight, window.innerHeight + 220)
    : Math.max(admissionsBaseHeight, window.innerHeight);
  const currentPanelHeight = admissionsBaseHeight + ((targetPanelHeight - admissionsBaseHeight) * easedProgress);
  const dividerChannel = Math.round(255 * logoProgress);

  landingPage.classList.add('is-scroll-active');
  landingPage.style.setProperty('--scroll-progress', easedProgress.toFixed(4));
  landingPage.style.paddingBottom = `${landingBasePaddingBottom * (1 - easedProgress)}px`;
  siteHeader.style.transform = `translate3d(0, ${counterScroll}px, 0)`;
  admissionsPanel.style.width = `${90 + (10 * easedProgress)}vw`;
  admissionsPanel.style.minHeight = `${currentPanelHeight}px`;
  admissionsPanel.style.borderRadius = `${1 - easedProgress}px`;
  formSlot.style.width = `${formBaseWidth}px`;
  formSlot.style.height = `${formBaseHeight}px`;
  formSlot.style.minHeight = `${formBaseHeight}px`;

  heroTitleLeft.style.transform = `translate3d(${-62 * easedProgress}vw, 0, 0)`;
  heroTitleRight.style.transform = `translate3d(${62 * easedProgress}vw, 0, 0)`;
  heroTitleLeft.style.opacity = `${1 - progress}`;
  heroTitleRight.style.opacity = `${1 - progress}`;
  const heroCenteredTop = (window.innerHeight - heroBaseHeight) / 2;
  const heroCenterAdjustment = isMobile ? 0 : heroCenteredTop - heroBaseDocumentTop;
  const heroTranslateY = counterScroll + (heroCenterAdjustment * easedProgress);
  const heroCurrentTop = heroBaseDocumentTop - scrollPosition + heroTranslateY;
  heroVisual.style.transform = `translate3d(0, ${heroTranslateY}px, 0)`;

  if (isMobile) {
    admissionsContent.style.transform = 'translate3d(0, 0, 0)';
    admissionsHeading.style.transform = `translate3d(0, ${65 * easedProgress}px, 0)`;
    featureCalloutPanel.style.transform = `translate3d(0, ${260 * easedProgress}px, 0)`;
    formSlot.style.transform = `translate3d(0, ${190 * easedProgress}px, 0)`;
  } else {
    const panelViewportTop = admissionsDocumentTop - scrollPosition;
    const headingUntransformedTop = panelViewportTop
      + admissionsContent.offsetTop
      + admissionsHeading.offsetTop;
    const headingTranslateY = (heroCurrentTop - headingUntransformedTop) * easedProgress;
    const panelSceneTop = admissionsDocumentTop - counterScroll;
    const formUntransformedTop = panelSceneTop + formSlot.offsetTop;
    const formCenteredTop = (window.innerHeight - formBaseHeight) / 2;
    const formTranslateY = (formCenteredTop - formUntransformedTop) * easedProgress;

    admissionsContent.style.transform = `translate3d(${-2 * easedProgress}vw, 0, 0)`;
    admissionsHeading.style.transform = `translate3d(0, ${headingTranslateY}px, 0)`;
    featureCalloutPanel.style.transform = 'translate3d(0, 0, 0)';
    formSlot.style.transform = `translate3d(${4 * easedProgress}vw, ${formTranslateY}px, 0)`;
  }

  darkLogos.forEach((logo) => {
    logo.style.opacity = `${1 - logoProgress}`;
  });
  lightLogos.forEach((logo) => {
    logo.style.opacity = `${logoProgress}`;
  });
  if (brandDivider) {
    brandDivider.style.background = `rgba(${dividerChannel}, ${dividerChannel}, ${dividerChannel}, ${0.16 + (0.34 * logoProgress)})`;
  }
}

function requestScrollSceneUpdate() {
  if (scrollFrameRequested) return;

  scrollFrameRequested = true;
  window.requestAnimationFrame(updateScrollScene);
}

function measureScrollScene() {
  if (!admissionsPanel) return;

  admissionsPanel.style.width = '';
  admissionsPanel.style.minHeight = '';
  landingPage.style.paddingBottom = '';
  formSlot.style.width = '';
  formSlot.style.height = '';
  formSlot.style.minHeight = '';
  formSlot.style.transform = '';
  heroVisual.style.transform = 'translate3d(0, 0, 0)';
  admissionsDocumentTop = admissionsPanel.getBoundingClientRect().top + window.scrollY;
  admissionsBaseHeight = admissionsPanel.getBoundingClientRect().height;
  landingBasePaddingBottom = parseFloat(window.getComputedStyle(landingPage).paddingBottom) || 0;
  formBaseWidth = formSlot.getBoundingClientRect().width;
  formBaseHeight = formSlot.getBoundingClientRect().height;
  heroBaseDocumentTop = heroVisual.getBoundingClientRect().top + window.scrollY;
  heroBaseHeight = heroVisual.getBoundingClientRect().height;
  requestScrollSceneUpdate();
}

window.addEventListener('scroll', requestScrollSceneUpdate, { passive: true });
window.addEventListener('resize', measureScrollScene);
window.addEventListener('load', measureScrollScene);
measureScrollScene();
