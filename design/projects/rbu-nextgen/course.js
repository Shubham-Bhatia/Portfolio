const programCards = Array.from(document.querySelectorAll('.program-card'));
const programPicker = document.querySelector('.program-picker');
let isCardTransitioning = false;

function enableCardTransitions() {
  window.setTimeout(() => programPicker?.classList.add('is-ready'), 150);
}

if (document.readyState === 'complete') {
  enableCardTransitions();
} else {
  window.addEventListener('load', enableCardTransitions, { once: true });
}

function activateCard(nextCard, moveFocus = false) {
  const activeCard = programCards.find((card) => card.classList.contains('is-active'));
  if (!nextCard || nextCard === activeCard || isCardTransitioning) return;

  isCardTransitioning = true;
  activeCard?.classList.remove('is-active');
  activeCard?.setAttribute('aria-selected', 'false');
  activeCard?.setAttribute('tabindex', '-1');

  nextCard.classList.add('is-active');
  nextCard.setAttribute('aria-selected', 'true');
  nextCard.setAttribute('tabindex', '0');

  window.setTimeout(() => {
    isCardTransitioning = false;
    if (moveFocus) nextCard.focus({ preventScroll: true });
  }, 1100);
}

programCards.forEach((card, index) => {
  card.addEventListener('click', () => activateCard(card));

  card.addEventListener('keydown', (event) => {
    let nextIndex = index;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      activateCard(card, true);
      return;
    }

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % programCards.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + programCards.length) % programCards.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = programCards.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    activateCard(programCards[nextIndex], true);
  });
});
