/* ============================================
   CHAMA'S SECRET — SCROLL ANIMATIONS
   IntersectionObserver + GSAP (if available)
   ============================================ */

'use strict';

const reducedMotion =
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ══════════════════════════════════════
   INTERSECTION OBSERVER REVEALS
   ══════════════════════════════════════ */

function initScrollReveals() {
  const revealClasses = [
    '.reveal',
    '.reveal-left',
    '.reveal-right',
    '.reveal-scale',
    '.stagger-children'
  ];

  const allRevealEls = document.querySelectorAll(revealClasses.join(','));
  if (!allRevealEls.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -60px 0px'
  });

  allRevealEls.forEach(el => observer.observe(el));
}

/* ══════════════════════════════════════
   GSAP HERO ANIMATIONS
   ══════════════════════════════════════ */

function initGSAPAnimations() {
  if (typeof gsap === 'undefined' || reducedMotion) return;

  // Register ScrollTrigger plugin
  if (typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  // Hero entrance (runs after loader finishes)
  const tl = gsap.timeline({ delay: 2.2 });

  // Brand story parallax
  if (typeof ScrollTrigger !== 'undefined') {
    const storyImg = document.querySelector('.brand-story__image');
    if (storyImg) {
      gsap.to(storyImg, {
        yPercent: -12,
        ease: 'none',
        scrollTrigger: {
          trigger: '.brand-story',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.5
        }
      });
    }

    // Founder portrait parallax
    const founderImg = document.querySelector('.founder__portrait');
    if (founderImg) {
      gsap.to(founderImg, {
        yPercent: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: '.founder',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.5
        }
      });
    }

    // CTA title split reveal
    const ctaTitle = document.querySelector('.cta-section__title');
    if (ctaTitle) {
      gsap.from(ctaTitle, {
        opacity: 0,
        y: 50,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: ctaTitle,
          start: 'top 80%'
        }
      });
    }

    // Product cards staggered entrance
    const productCards = document.querySelectorAll('.product-full-card');
    if (productCards.length) {
      gsap.from(productCards, {
        opacity: 0,
        y: 80,
        duration: 0.9,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#productsGrid',
          start: 'top 80%'
        }
      });
    }

    // Timeline items
    const timelineItems = document.querySelectorAll('.timeline-item');
    timelineItems.forEach((item, i) => {
      gsap.from(item, {
        opacity: 0,
        x: i % 2 === 0 ? -60 : 60,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: item,
          start: 'top 80%'
        }
      });
    });

    // Stats row number highlight
    const statNumbers = document.querySelectorAll('.stat-item__number');
    if (statNumbers.length) {
      gsap.from(statNumbers, {
        scale: 0.7,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'back.out(1.7)',
        scrollTrigger: {
          trigger: '.stats-row',
          start: 'top 75%'
        }
      });
    }
  }
}

/* ══════════════════════════════════════
   GOLD LINE ANIMATION ON SECTION LABELS
   ══════════════════════════════════════ */

function initSectionLabels() {
  const labels = document.querySelectorAll('.section-label');

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animation = 'fadeRight 0.7s var(--ease-out) forwards';
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  labels.forEach(label => {
    label.style.opacity = '0';
    obs.observe(label);
  });
}

/* ══════════════════════════════════════
   BENEFIT CARD HOVER GLOW
   ══════════════════════════════════════ */

function initBenefitCards() {
  document.querySelectorAll('.benefit-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      if (typeof gsap !== 'undefined') {
        gsap.to(card, { scale: 1.03, duration: 0.4, ease: 'power2.out' });
      }
    });
    card.addEventListener('mouseleave', () => {
      if (typeof gsap !== 'undefined') {
        gsap.to(card, { scale: 1, duration: 0.4, ease: 'power2.out' });
      }
    });
  });
}

/* ══════════════════════════════════════
   STEP CARDS CHAIN ANIMATION
   ══════════════════════════════════════ */

function initStepCards() {
  const stepsGrid = document.querySelector('.steps-grid');
  if (!stepsGrid || typeof ScrollTrigger === 'undefined' || typeof gsap === 'undefined') return;

  gsap.from('.step-card', {
    opacity: 0,
    y: 50,
    stagger: 0.15,
    duration: 0.8,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: stepsGrid,
      start: 'top 78%'
    }
  });
}

/* ══════════════════════════════════════
   INGREDIENT CARDS ENTRANCE
   ══════════════════════════════════════ */

function initIngredientCards() {
  const grid = document.querySelector('.ingredients-grid');
  if (!grid || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.from('.ingredient-card', {
    opacity: 0,
    scale: 0.85,
    stagger: 0.1,
    duration: 0.7,
    ease: 'back.out(1.5)',
    scrollTrigger: {
      trigger: grid,
      start: 'top 80%'
    }
  });
}

/* ══════════════════════════════════════
   HERO VISUAL FLOAT CARDS
   ══════════════════════════════════════ */

function initFloatCards() {
  if (typeof gsap === 'undefined') return;

  const float1 = document.querySelector('.hero__float-card--1');
  const float2 = document.querySelector('.hero__float-card--2');

  if (float1) {
    gsap.to(float1, {
      y: -12,
      duration: 3.5,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1
    });
  }

  if (float2) {
    gsap.to(float2, {
      y: -16,
      duration: 4.5,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      delay: 0.8
    });
  }
}

/* ══════════════════════════════════════
   VALUE CARDS STAGGER
   ══════════════════════════════════════ */

function initValueCards() {
  const grid = document.querySelector('.values-grid');
  if (!grid || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.from('.value-card', {
    opacity: 0,
    y: 60,
    stagger: 0.12,
    duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: grid,
      start: 'top 80%'
    }
  });
}

/* ══════════════════════════════════════
   INIT
   ══════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  initScrollReveals();
  initSectionLabels();

  // Decorative / scroll-driven GSAP motion is skipped under reduced-motion.
  if (reducedMotion) return;

  initBenefitCards();
  initFloatCards();

  function runGSAP() {
    if (typeof gsap === 'undefined') return;
    initGSAPAnimations();
    initStepCards();
    initIngredientCards();
    initValueCards();
  }

  // GSAP loads via defer — run now if ready, otherwise on window load.
  if (typeof gsap !== 'undefined') runGSAP();
  else window.addEventListener('load', runGSAP);
});
