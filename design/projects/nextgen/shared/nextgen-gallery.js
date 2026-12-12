(() => {
  const cards = [...document.querySelectorAll('.nextgen-dreams__gallery .nextgen-dreams__card')];
  const activate = card => cards.forEach(item => { const active = item === card; item.classList.toggle('is-active', active); item.setAttribute('aria-pressed', String(active)); });
  cards.forEach(card => {
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', card.querySelector('img').alt);
    card.addEventListener('focus', () => activate(card));
    card.addEventListener('click', () => activate(card));
    card.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(card); } });
  });
  if (cards.length) {
    activate(cards[cards.length - 1]);
    window.setInterval(() => {
      if (document.hidden) return;
      const current = cards.findIndex(card => card.classList.contains('is-active'));
      activate(cards[(current + 1) % cards.length]);
    }, 2000);
  }
})();
