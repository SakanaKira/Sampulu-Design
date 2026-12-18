const menuButton = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('#mobile-nav');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

menuButton?.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!expanded));
  menuButton.setAttribute('aria-label', expanded ? 'Buka navigasi' : 'Tutup navigasi');
  mobileNav.hidden = expanded;
});

mobileNav?.addEventListener('click', (event) => {
  if (!event.target.closest('a')) return;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Buka navigasi');
  mobileNav.hidden = true;
});

const filterButtons = document.querySelectorAll('.filter-button');
const projectCards = document.querySelectorAll('.project-card');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    projectCards.forEach((card) => {
      card.hidden = filter !== 'all' && card.dataset.category !== filter;
    });
  });
});

const carousel = document.querySelector('.hero');
const slides = [...document.querySelectorAll('.hero-slide')];
const dots = [...document.querySelectorAll('.slide-dot')];
let activeSlide = 0;

function showSlide(index) {
  if (!slides.length) return;
  activeSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, position) => {
    const active = position === activeSlide;
    slide.classList.toggle('is-active', active);
    slide.setAttribute('aria-hidden', String(!active));
    slide.inert = !active;
  });
  dots.forEach((dot, position) => {
    const active = position === activeSlide;
    dot.classList.toggle('is-active', active);
    if (active) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
  });
}

dots.forEach((dot) => dot.addEventListener('click', () => {
  showSlide(Number(dot.dataset.goTo));
}));
carousel?.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight') { event.preventDefault(); showSlide(activeSlide + 1); }
  if (event.key === 'ArrowLeft') { event.preventDefault(); showSlide(activeSlide - 1); }
});
showSlide(0);

const filmstrip = document.querySelector('.about-filmstrip');
const filmstripFrames = [...document.querySelectorAll('.filmstrip-track figure')];
let activeFilmFrame = 0;
function showFilmFrame(index) {
  if (!filmstripFrames.length) return;
  activeFilmFrame = (index + filmstripFrames.length) % filmstripFrames.length;
  filmstripFrames.forEach((frame, position) => frame.classList.toggle('is-active', position === activeFilmFrame));
}
filmstrip?.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    showFilmFrame(activeFilmFrame + (event.key === 'ArrowRight' ? 1 : -1));
  }
});

const heroNavObserver = new IntersectionObserver(([entry]) => {
  document.querySelector('.hero')?.classList.toggle('has-scrolled', !entry.isIntersecting);
}, { threshold: 0.08 });
if (carousel) heroNavObserver.observe(carousel);

const sectionRail = document.querySelector('.section-rail');
const railLinks = [...document.querySelectorAll('.section-rail a')];
if (sectionRail && 'IntersectionObserver' in window) {
  const railObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      railLinks.forEach((link) => {
        if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-42% 0px -42% 0px' });
  railLinks.forEach((link) => {
    const section = document.querySelector(link.hash);
    if (section) railObserver.observe(section);
  });
}

const parallaxLayers = document.querySelectorAll('[data-parallax]');
const hero = document.querySelector('.hero');
const siteHeader = document.querySelector('.header');
let parallaxFrame = 0;

function updateParallax() {
  parallaxFrame = 0;
  if (siteHeader) siteHeader.classList.toggle('is-scrolled', window.scrollY > 54);
  if (reducedMotion.matches || !hero) return;
  const heroBounds = hero.getBoundingClientRect();
  if (heroBounds.bottom < 0 || heroBounds.top > window.innerHeight) return;

  const offset = Math.max(-heroBounds.height, Math.min(window.innerHeight, -heroBounds.top));
  parallaxLayers.forEach((layer) => {
    const speed = Number(layer.dataset.parallax) || 0;
    layer.style.transform = `translate3d(0, ${Math.round(offset * speed)}px, 0)`;
  });
}

function requestParallaxUpdate() {
  if (!parallaxFrame) parallaxFrame = window.requestAnimationFrame(updateParallax);
}

window.addEventListener('scroll', requestParallaxUpdate, { passive: true });
window.addEventListener('resize', requestParallaxUpdate, { passive: true });
reducedMotion.addEventListener('change', requestParallaxUpdate);
requestParallaxUpdate();

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  document.documentElement.classList.add('motion-ready');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

  document.querySelectorAll('.about-grid,.about-values,.section-heading,.service-card,.project-card,.news-card,.clients-row,.contact-inner').forEach((item) => {
    item.classList.add('reveal-on-scroll');
    revealObserver.observe(item);
  });
}

if ('IntersectionObserver' in window) {
  const sectionLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach((link) => {
        if (link.hash === `#${entry.target.id}`) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    });
  }, { rootMargin: '-28% 0px -62% 0px' });

  document.querySelectorAll('main section[id]').forEach((section) => sectionObserver.observe(section));
}

const clientSlider = document.querySelector('.client-slider');
const clientTrack = document.querySelector('.client-track');
let clientIndex = 0;
function moveClients(step) {
  if (!clientTrack) return;
  const count = clientTrack.children.length;
  clientIndex = (clientIndex + step + count) % count;
  clientTrack.style.setProperty('--client-index', clientIndex);
}
document.querySelectorAll('[data-client-step]').forEach(button => button.addEventListener('click', () => moveClients(Number(button.dataset.clientStep))));
clientSlider?.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    moveClients(event.key === 'ArrowRight' ? 1 : -1);
  }
});

if (filmstrip && filmstripFrames.length && 'IntersectionObserver' in window) {
  let timer;
  let visible = false;
  let paused = false;
  const syncTimer = () => {
    clearInterval(timer);
    if (visible && !paused && !reducedMotion.matches && !document.hidden)
      timer = setInterval(() => showFilmFrame(activeFilmFrame + 1), 5000);
  };
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncTimer(); }).observe(filmstrip);
  filmstrip.addEventListener('mouseenter', () => { paused = true; syncTimer(); });
  filmstrip.addEventListener('mouseleave', () => { paused = false; syncTimer(); });
  filmstrip.addEventListener('focusin', () => { paused = true; syncTimer(); });
  filmstrip.addEventListener('focusout', () => { paused = false; syncTimer(); });
  document.addEventListener('visibilitychange', syncTimer);
  reducedMotion.addEventListener('change', syncTimer);
}

const newsGrid = document.querySelector('.news-grid');
if (newsGrid && 'IntersectionObserver' in window && !reducedMotion.matches) {
  newsGrid.classList.add('news-motion');
  new IntersectionObserver(([entry]) => {
    newsGrid.classList.toggle('news-visible', entry.isIntersecting);
  }, { threshold: 0.12 }).observe(newsGrid);
}
document.querySelector('.gallery-prev')?.addEventListener('click', () => showFilmFrame(activeFilmFrame - 1));
document.querySelector('.gallery-next')?.addEventListener('click', () => showFilmFrame(activeFilmFrame + 1));

if (clientSlider && !reducedMotion.matches) {
  let clientTimer;
  const stopClientTimer = () => clearInterval(clientTimer);
  const startClientTimer = () => {
    stopClientTimer();
    if (!document.hidden) clientTimer = setInterval(() => moveClients(1), 4000);
  };
  clientSlider.addEventListener('mouseenter', stopClientTimer);
  clientSlider.addEventListener('mouseleave', startClientTimer);
  clientSlider.addEventListener('focusin', stopClientTimer);
  clientSlider.addEventListener('focusout', event => {
    if (!clientSlider.contains(event.relatedTarget) && !clientSlider.matches(':hover')) startClientTimer();
  });
  document.addEventListener('visibilitychange', startClientTimer);
  startClientTimer();
}