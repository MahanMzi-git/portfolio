(() => {
  const carousel = document.querySelector('[data-project-carousel]');
  if (!carousel) return;

  const cards = [...carousel.querySelectorAll('[data-project-card]')];
  const pickers = [...carousel.querySelectorAll('[data-carousel-pick]')];
  const count = carousel.querySelector('.carousel-count');
  const announcement = carousel.querySelector('[data-carousel-announcement]');
  const names = cards.map((card) => card.querySelector('h3').textContent.trim());
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;
  let pointerStart = null;
  let dragging = false;
  let suppressClickUntil = 0;

  function render(nextIndex, announce = false) {
    active = (nextIndex + cards.length) % cards.length;
    const near = parseFloat(getComputedStyle(carousel).getPropertyValue('--near-spread')) || 180;
    const far = parseFloat(getComputedStyle(carousel).getPropertyValue('--side-spread')) || 320;
    const compact = carousel.clientWidth <= 480;
    const positions = {
      0: { x: 0, z: 0, scale: 1, opacity: 1, angle: 0 },
      1: { x: near, z: -72, scale: compact ? 0.76 : 0.82, opacity: 0.88, angle: 32 },
      2: { x: far, z: -150, scale: compact ? 0.58 : 0.64, opacity: 0.68, angle: 46 },
    };

    cards.forEach((card, index) => {
      let offset = index - active;
      if (offset > cards.length / 2) offset -= cards.length;
      if (offset < -cards.length / 2) offset += cards.length;
      const distance = Math.abs(offset);
      const pose = positions[distance];
      const direction = Math.sign(offset);
      card.style.setProperty('--card-x', `${pose.x * direction}px`);
      card.style.setProperty('--card-z', `${pose.z}px`);
      card.style.setProperty('--card-angle', `${-pose.angle * direction}deg`);
      card.style.setProperty('--card-scale', pose.scale);
      card.style.setProperty('--card-opacity', pose.opacity);
      card.style.setProperty('--card-depth', String(30 - distance * 10));
      card.setAttribute('aria-label', `${names[index]}, ${index + 1} of ${cards.length}`);
      card.setAttribute('aria-current', String(index === active));
      card.removeAttribute('aria-hidden');
      card.inert = false;
      pickers[index].setAttribute('aria-pressed', String(index === active));
    });

    const language = document.documentElement.lang === 'fa' ? 'fa' : 'en';
    count.textContent = language === 'fa' ? `${['۱', '۲', '۳', '۴', '۵'][active]} / ۵` : `${active + 1} / ${cards.length}`;
    if (announce) {
      announcement.dataset.en = `Project ${active + 1} of ${cards.length}: ${names[active]}`;
      announcement.dataset.fa = `پروژه ${['۱', '۲', '۳', '۴', '۵'][active]} از ۵: ${names[active]}`;
      announcement.textContent = language === 'fa' ? announcement.dataset.fa : announcement.dataset.en;
    }
  }

  carousel.querySelector('[data-carousel-prev]').addEventListener('click', () => render(active - 1, true));
  carousel.querySelector('[data-carousel-next]').addEventListener('click', () => render(active + 1, true));
  pickers.forEach((button) => button.addEventListener('click', () => render(Number(button.dataset.carouselPick), true)));
  cards.forEach((card, index) => {
    card.addEventListener('click', (event) => {
      if (dragging || event.target.closest('a,button')) return;
      render(index, true);
    });
    card.addEventListener('keydown', (event) => {
      if (event.target !== card || !['Enter', ' '].includes(event.key)) return;
      event.preventDefault();
      render(index, true);
    });
  });

  carousel.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); render(active - 1, true); }
    if (event.key === 'ArrowRight') { event.preventDefault(); render(active + 1, true); }
    if (event.key === 'Home') { event.preventDefault(); render(0, true); }
    if (event.key === 'End') { event.preventDefault(); render(cards.length - 1, true); }
  });

  carousel.addEventListener('click', (event) => {
    if (Date.now() < suppressClickUntil) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  carousel.addEventListener('pointerdown', (event) => {
    if (event.target.closest('button')) return;
    pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
    dragging = false;
  });
  carousel.addEventListener('pointermove', (event) => {
    if (!pointerStart || event.pointerId !== pointerStart.id) return;
    if (Math.abs(event.clientX - pointerStart.x) > 8 && Math.abs(event.clientX - pointerStart.x) > Math.abs(event.clientY - pointerStart.y)) dragging = true;
  });
  carousel.addEventListener('pointerup', (event) => {
    if (!pointerStart || event.pointerId !== pointerStart.id) return;
    const delta = event.clientX - pointerStart.x;
    if (dragging) suppressClickUntil = Date.now() + 450;
    if (dragging && Math.abs(delta) > 36) render(active + (delta < 0 ? 1 : -1), true);
    pointerStart = null;
    window.setTimeout(() => { dragging = false; }, 0);
  });
  carousel.addEventListener('pointercancel', () => { pointerStart = null; dragging = false; });
  carousel.addEventListener('dragstart', (event) => event.preventDefault());

  const resizeObserver = new ResizeObserver(() => {
    const width = carousel.clientWidth;
    const compact = width <= 480;
    carousel.style.setProperty('--near-spread', `${Math.min(compact ? 126 : 280, Math.max(compact ? 92 : 150, width * (compact ? 0.3 : 0.235)))}px`);
    carousel.style.setProperty('--side-spread', `${Math.min(compact ? 172 : 475, Math.max(compact ? 132 : 250, width * (compact ? 0.46 : 0.4)))}px`);
    render(active);
  });
  resizeObserver.observe(carousel);
  reducedMotion.addEventListener?.('change', () => render(active));
  render(0);
})();
