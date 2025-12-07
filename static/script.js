/* ----------------- Generic Carousel Logic (reusable) -----------------
  - containerEl: root element of carousel
  - slideSelector: selector for slides inside container (".slide" or ".card")
  - options: {auto: true, interval: 3500}
------------------------------------------------------------------------*/
function createCarousel(containerEl, slideSelector, options = {}) {
  const auto = options.auto ?? true;
  const intervalMs = options.interval ?? 3000;

  const slides = Array.from(containerEl.querySelectorAll(slideSelector));
  const prevBtn = containerEl.querySelector('.prev');
  const nextBtn = containerEl.querySelector('.next');
  const dotsWrap = containerEl.querySelector('.dots');

  let current = 0;
  let timer = null;

  // build dots
  slides.forEach((s, i) => {
    const btn = document.createElement('button');
    if (i === 0) btn.classList.add('active');
    btn.addEventListener('click', () => goTo(i, true));
    dotsWrap.appendChild(btn);
  });
  const dots = Array.from(dotsWrap.children);

  function updateUI() {
    slides.forEach((s, i) => {
      s.classList.toggle('active', i === current);
    });
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
    // for card-slider we also mark active class for slight lift
    slides.forEach((s, i) => s.classList.toggle('active', i === current));
  }

  function goTo(index, userTriggered = false) {
    current = (index + slides.length) % slides.length;
    updateUI();
    if (auto && userTriggered) restart();
    // For card slider: scroll the container so active card centered-ish
    if (slideSelector === '.card') {
      const wrap = containerEl.querySelector('.cards-wrap');
      const target = slides[current];
      // center roughly: compute target left minus half visible area
      const left = target.offsetLeft - (wrap.clientWidth - target.offsetWidth) / 2;
      wrap.scrollTo({ left, behavior: 'smooth' });
    }
  }

  function next() { goTo(current + 1, false); }
  function prev() { goTo(current - 1, false); }

  function start() {
    if (!auto) return;
    stop();
    timer = setInterval(() => next(), intervalMs);
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function restart() { stop(); start(); }

  // event listeners
  if (nextBtn) nextBtn.addEventListener('click', () => { next(); restart(); });
  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); restart(); });

  // pause on hover
  containerEl.addEventListener('mouseenter', stop);
  containerEl.addEventListener('mouseleave', start);

  // keyboard support (left/right)
  containerEl.setAttribute('tabindex', '0');
  containerEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { next(); restart(); }
    if (e.key === 'ArrowLeft') { prev(); restart(); }
  });

  // init
  updateUI();
  start();

  return { goTo, next, prev, start, stop };
}

/* ----------------- Init two carousels on page ----------------- */
document.addEventListener('DOMContentLoaded', () => {
  const imageCarousel = document.getElementById('imageCarousel');
  const cardSlider = document.getElementById('cardSlider');

  createCarousel(imageCarousel, '.slide', { auto: true, interval: 3500 });
  createCarousel(cardSlider, '.card', { auto: true, interval: 3500 });
});