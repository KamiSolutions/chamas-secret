/* ============================================
   CHAMA'S SECRET — MAIN JS
   Core: loader, cursor, particle canvas, counters, carousel, forms
   ============================================ */

'use strict';

/* ══════════════════════════════════════
   ENVIRONMENT HELPERS
   ══════════════════════════════════════ */

const prefersReducedMotion =
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const hasFinePointer =
  window.matchMedia && window.matchMedia('(pointer: fine)').matches;

/* ══════════════════════════════════════
   LOADER
   ══════════════════════════════════════ */

function initLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;

  const onLoaded = () => {
    loader.classList.add('loaded');
    document.body.classList.remove('no-scroll');
    setTimeout(() => { loader.style.display = 'none'; }, 800);
  };

  document.body.classList.add('no-scroll');

  // Hide promptly — just enough to let the brand reveal play, not an
  // artificial wait. Reduced-motion users skip the hold entirely.
  const hold = prefersReducedMotion ? 0 : 500;

  if (document.readyState === 'complete') {
    setTimeout(onLoaded, hold);
  } else {
    window.addEventListener('load', () => setTimeout(onLoaded, hold));
  }

  // Safety net: never trap the user behind the loader.
  setTimeout(onLoaded, 4000);
}

/* ══════════════════════════════════════
   CUSTOM CURSOR
   ══════════════════════════════════════ */

function initCursor() {
  // Desktop-only flourish — skip on touch and when motion is reduced.
  if (!hasFinePointer || prefersReducedMotion) return;

  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  let mouseX = 0, mouseY = 0;
  let ringX  = 0, ringY  = 0;
  let raf;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top  = mouseY + 'px';
  });

  function lerp(a, b, t) { return a + (b - a) * t; }

  function animateRing() {
    ringX = lerp(ringX, mouseX, 0.14);
    ringY = lerp(ringY, mouseY, 0.14);
    ring.style.left = ringX + 'px';
    ring.style.top  = ringY + 'px';
    raf = requestAnimationFrame(animateRing);
  }
  animateRing();

  // Hover states
  const hoverTargets = 'a, button, [data-hover], .product-card, .benefit-card, .testimonial-card__inner, .filter-btn, .faq-item__question';

  document.addEventListener('mouseover', e => {
    if (e.target.closest(hoverTargets)) {
      ring.classList.add('is-hovering');
    }
  });

  document.addEventListener('mouseout', e => {
    if (e.target.closest(hoverTargets)) {
      ring.classList.remove('is-hovering');
    }
  });

  document.addEventListener('mousedown', () => ring.classList.add('is-clicking'));
  document.addEventListener('mouseup',   () => ring.classList.remove('is-clicking'));

  // Hide cursor when leaving window
  document.addEventListener('mouseleave', () => {
    dot.style.opacity  = '0';
    ring.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    dot.style.opacity  = '1';
    ring.style.opacity = '1';
  });
}

/* ══════════════════════════════════════
   PARTICLE CANVAS
   ══════════════════════════════════════ */

function initParticles() {
  if (prefersReducedMotion) return;     // no ambient motion for reduced-motion users

  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let particles = [];
  let W, H;
  let raf;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  const PARTICLE_COUNT = window.innerWidth < 768 ? 40 : 80;

  function createParticle() {
    return {
      x:      Math.random() * W,
      y:      Math.random() * H,
      r:      Math.random() * 2.5 + 0.5,
      vx:     (Math.random() - 0.5) * 0.4,
      vy:     -(Math.random() * 0.6 + 0.2),
      alpha:  Math.random() * 0.6 + 0.2,
      life:   0,
      maxLife:Math.random() * 300 + 200
    };
  }

  function initParticles() {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = createParticle();
      p.life = Math.random() * p.maxLife;
      particles.push(p);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    particles.forEach((p, i) => {
      p.life += 1;
      p.x   += p.vx;
      p.y   += p.vy;

      // Fade in / out
      const lifeRatio = p.life / p.maxLife;
      const alpha = lifeRatio < 0.2
        ? p.alpha * (lifeRatio / 0.2)
        : lifeRatio > 0.8
          ? p.alpha * ((1 - lifeRatio) / 0.2)
          : p.alpha;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(212, 175, 55, ${alpha})`;
      ctx.fill();

      // Respawn
      if (p.life >= p.maxLife || p.y < -10) {
        particles[i] = createParticle();
      }
    });

    raf = requestAnimationFrame(draw);
  }

  resize();
  initParticles();
  draw();

  const resizeObs = new ResizeObserver(resize);
  resizeObs.observe(canvas.parentElement);
}

/* ══════════════════════════════════════
   TESTIMONIAL CAROUSEL
   ══════════════════════════════════════ */

function initCarousel() {
  const track  = document.getElementById('testimonialTrack');
  const prev   = document.getElementById('testimonialPrev');
  const next   = document.getElementById('testimonialNext');
  const dotsEl = document.getElementById('testimonialDots');
  if (!track) return;

  const slides = track.querySelectorAll('.testimonial-card');
  const dots   = dotsEl ? dotsEl.querySelectorAll('.testimonials__dot') : [];
  let current  = 0;
  let autoTimer;

  function goTo(idx) {
    current = (idx + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => {
      d.classList.toggle('is-active', i === current);
      d.setAttribute('aria-selected', i === current ? 'true' : 'false');
    });
  }

  function startAuto() {
    autoTimer = setInterval(() => goTo(current + 1), 5500);
  }

  function stopAuto() {
    clearInterval(autoTimer);
  }

  if (prev) prev.addEventListener('click', () => { stopAuto(); goTo(current - 1); startAuto(); });
  if (next) next.addEventListener('click', () => { stopAuto(); goTo(current + 1); startAuto(); });

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { stopAuto(); goTo(i); startAuto(); });
  });

  // Touch/swipe support
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      stopAuto();
      goTo(diff > 0 ? current + 1 : current - 1);
      startAuto();
    }
  });

  // Pause auto-rotation on hover and keyboard focus (a11y).
  const carousel = document.getElementById('testimonialCarousel');
  if (carousel) {
    carousel.addEventListener('mouseenter', stopAuto);
    carousel.addEventListener('mouseleave', startAuto);
    carousel.addEventListener('focusin', stopAuto);
    carousel.addEventListener('focusout', startAuto);
  }
  // Announce slide changes politely.
  const wrapper = track.closest('.testimonials__track-wrapper');
  if (wrapper) wrapper.setAttribute('aria-live', 'polite');

  // Honour reduced motion: no auto-rotation.
  goTo(0);
  if (!prefersReducedMotion) startAuto();
}

/* ══════════════════════════════════════
   ANIMATED COUNTERS
   ══════════════════════════════════════ */

function initCounters() {
  const statsRow = document.getElementById('statsRow');
  if (!statsRow) return;

  const counters = statsRow.querySelectorAll('[data-count]');
  let triggered  = false;

  function animateCounter(el) {
    const target   = parseInt(el.dataset.count, 10);
    const suffix   = el.querySelector('span') ? el.querySelector('span').textContent : '';
    const duration = 1800;
    const start    = performance.now();

    function update(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased    = 1 - Math.pow(1 - progress, 3);
      const val      = Math.round(eased * target);
      el.textContent = val + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  }

  const obs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !triggered) {
      triggered = true;
      counters.forEach(c => animateCounter(c));
      obs.disconnect();
    }
  }, { threshold: 0.3 });

  obs.observe(statsRow);
}

/* ══════════════════════════════════════
   FOOTER YEAR
   ══════════════════════════════════════ */

function setFooterYear() {
  document.querySelectorAll('#footerYear').forEach(el => {
    el.textContent = new Date().getFullYear();
  });
}

/* ══════════════════════════════════════
   FORM HANDLING
   ══════════════════════════════════════ */

function initForms() {
  // Contact form
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');
  if (contactForm && formSuccess) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }
      // Simulate submission (replace with real API call)
      const submitBtn = contactForm.querySelector('[type="submit"]');
      submitBtn.textContent = 'Sending…';
      submitBtn.disabled = true;

      setTimeout(() => {
        contactForm.style.display = 'none';
        formSuccess.style.display = 'block';
        if (window.Analytics) Analytics.formSubmit('contact');
      }, 1200);
    });
  }

  // Newsletter forms (footer + any [data-newsletter] form)
  document.querySelectorAll('#footerNewsletterForm, [data-newsletter]').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      const btn   = form.querySelector('button[type="submit"]');
      if (!input.value || !input.checkValidity()) return;
      btn.textContent = '✓ Done!';
      btn.style.background = '#2a9d5c';
      input.value = '';
      if (window.Analytics) Analytics.newsletterSignup();
      setTimeout(() => {
        btn.textContent = 'Subscribe';
        btn.style.background = '';
      }, 3000);
    });
  });
}

/* ══════════════════════════════════════
   FAQ ACCORDION
   ══════════════════════════════════════ */

function initFAQ() {
  // Supports any number of FAQ lists on a page (#faqList and/or .faq-list).
  const lists = document.querySelectorAll('#faqList, .faq-list');
  if (!lists.length) return;

  lists.forEach(faqList => {
    faqList.querySelectorAll('.faq-item__question').forEach(btn => {
      btn.addEventListener('click', () => {
        const item   = btn.closest('.faq-item');
        const isOpen = item.classList.contains('is-open');
        const answer = item.querySelector('.faq-item__answer');

        // Close all within this list
        faqList.querySelectorAll('.faq-item').forEach(i => {
          i.classList.remove('is-open');
          i.querySelector('.faq-item__question').setAttribute('aria-expanded', 'false');
          const a = i.querySelector('.faq-item__answer');
          if (a) a.setAttribute('aria-hidden', 'true');
        });

        // Open clicked (if it was closed)
        if (!isOpen) {
          item.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
          if (answer) answer.setAttribute('aria-hidden', 'false');
        }
      });
    });
  });
}

/* ══════════════════════════════════════
   SMOOTH SCROLL FOR ANCHOR LINKS
   ══════════════════════════════════════ */

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/* ══════════════════════════════════════
   PARALLAX (lightweight scroll-based)
   ══════════════════════════════════════ */

function initParallax() {
  if (prefersReducedMotion) return;

  const hero = document.querySelector('.hero');
  if (!hero) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const glow    = hero.querySelector('.hero__glow');
        if (glow && scrollY < window.innerHeight) {
          glow.style.transform = `translate(-50%, calc(-50% + ${scrollY * 0.3}px))`;
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* ══════════════════════════════════════
   PRODUCT CARD 3D TILT
   ══════════════════════════════════════ */

function initCardTilt() {
  if (!hasFinePointer || prefersReducedMotion) return;  // pointer-driven 3D tilt

  const cards = document.querySelectorAll('.product-card, .product-full-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) / (rect.width  / 2);
      const dy     = (e.clientY - cy) / (rect.height / 2);
      card.style.transform = `perspective(1000px) rotateY(${dx * 5}deg) rotateX(${-dy * 5}deg) scale(1.02)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
      setTimeout(() => { card.style.transition = ''; }, 500);
    });

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.1s ease';
    });
  });
}

/* ══════════════════════════════════════
   MAGNETIC BUTTONS
   Premium pull-toward-cursor effect on [data-magnetic].
   Desktop + motion-on only.
   ══════════════════════════════════════ */

function initMagnetic() {
  if (!hasFinePointer || prefersReducedMotion) return;

  document.querySelectorAll('[data-magnetic]').forEach(el => {
    const strength = 0.35;
    el.style.transition = 'transform 0.4s var(--ease-out)';

    el.addEventListener('mousemove', e => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - (rect.left + rect.width / 2);
      const y = e.clientY - (rect.top + rect.height / 2);
      el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
    });

    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });
}

/* ══════════════════════════════════════
   INIT
   ══════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initCursor();
  initParticles();
  initCarousel();
  initCounters();
  setFooterYear();
  initForms();
  initFAQ();
  initSmoothScroll();
  initParallax();
  initCardTilt();
  initMagnetic();
});
