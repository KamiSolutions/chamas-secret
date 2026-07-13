/* ============================================
   CHAMA'S SECRET — COMING SOON PAGE LOGIC
   --------------------------------------------
   Countdown to js/launch-config.js LAUNCH_DATE,
   floating gold particle background, and the
   (placeholder) newsletter signup.
   ============================================ */

'use strict';

(function () {
  const launchCfg = window.CHAMA_LAUNCH;
  if (!launchCfg) {
    console.warn('[Chama] launch-config.js must load before coming-soon.js');
    return;
  }
  const LAUNCH_DATE = new Date(launchCfg.LAUNCH_DATE);
  const MAIN_SITE_URL = launchCfg.MAIN_SITE_URL || 'index.html';

  // Bypass entirely if we're already past launch.
  if (new Date() >= LAUNCH_DATE) {
    window.location.replace(MAIN_SITE_URL);
    return;
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCountdown();
    initParticles();
    initNewsletter();
  });

  /* ── Countdown ── */
  function initCountdown() {
    const els = {
      days: document.getElementById('csDays'),
      hours: document.getElementById('csHours'),
      minutes: document.getElementById('csMinutes'),
      seconds: document.getElementById('csSeconds')
    };

    function pad(n) { return String(n).padStart(2, '0'); }

    function tick() {
      const diff = LAUNCH_DATE - new Date();

      if (diff <= 0) {
        window.location.replace(MAIN_SITE_URL);
        return;
      }

      const days    = Math.floor(diff / 86400000);
      const hours   = Math.floor((diff % 86400000) / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);

      setUnit(els.days, pad(days));
      setUnit(els.hours, pad(hours));
      setUnit(els.minutes, pad(minutes));
      setUnit(els.seconds, pad(seconds));
    }

    function setUnit(el, value) {
      if (!el || el.textContent === value) return;
      el.textContent = value;
      el.classList.remove('is-tick');
      void el.offsetWidth; // restart animation
      el.classList.add('is-tick');
    }

    tick();
    setInterval(tick, 1000);
  }

  /* ── Floating gold particles ── */
  function initParticles() {
    const canvas = document.getElementById('csCanvas');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width, height, particles;

    function resize() {
      width = canvas.width = canvas.offsetWidth * devicePixelRatio;
      height = canvas.height = canvas.offsetHeight * devicePixelRatio;
    }

    function makeParticles() {
      const count = Math.min(60, Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 22000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: (Math.random() * 1.6 + 0.4) * devicePixelRatio,
        vy: (Math.random() * 0.25 + 0.05) * devicePixelRatio,
        vx: (Math.random() - 0.5) * 0.1 * devicePixelRatio,
        a: Math.random() * 0.5 + 0.15
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      particles.forEach(p => {
        p.y -= p.vy;
        p.x += p.vx;
        if (p.y < -10) p.y = height + 10;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212, 175, 55, ${p.a})`;
        ctx.fill();
      });
      if (!reduceMotion) requestAnimationFrame(draw);
    }

    resize();
    makeParticles();
    draw();

    window.addEventListener('resize', () => {
      resize();
      makeParticles();
      if (reduceMotion) draw();
    });
  }

  /* ── Newsletter (placeholder — wires to NEWSLETTER_CONFIG.SUBSCRIBE) ── */
  function initNewsletter() {
    const form = document.getElementById('csNewsletterForm');
    if (!form) return;
    const input = form.querySelector('input[type="email"]');
    const btn = form.querySelector('button[type="submit"]');
    const note = document.getElementById('csFormNote');
    const nlCfg = window.NEWSLETTER_CONFIG || {};

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!input.value || !input.checkValidity()) { input.reportValidity(); return; }

      const email = input.value.trim();
      btn.disabled = true;
      btn.textContent = 'Sending…';

      subscribe(email, nlCfg.SUBSCRIBE || {})
        .then(() => {
          btn.textContent = "✓ You're on the list";
          input.value = '';
          if (note) note.textContent = "Thank you — we'll let you know the moment we launch.";
          if (window.Analytics && Analytics.newsletterSignup) Analytics.newsletterSignup();
        })
        .catch(() => {
          if (note) note.textContent = 'Something went wrong — please try again or message us on WhatsApp.';
        })
        .finally(() => {
          setTimeout(() => { btn.disabled = false; btn.textContent = 'Notify Me'; }, 3500);
        });
    });

    function subscribe(email, s) {
      switch (s.PROVIDER) {
        case 'mailchimp':
          if (!s.MAILCHIMP_FORM_ACTION) return Promise.resolve();
          return fetch(s.MAILCHIMP_FORM_ACTION + '&EMAIL=' + encodeURIComponent(email), { mode: 'no-cors' });
        case 'convertkit':
          if (!s.CONVERTKIT_FORM_ID) return Promise.resolve();
          return fetch(`https://app.convertkit.com/forms/${s.CONVERTKIT_FORM_ID}/subscriptions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email_address: email })
          });
        case 'brevo':
          if (!s.BREVO_PROXY_ENDPOINT) return Promise.resolve();
          return fetch(s.BREVO_PROXY_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
          });
        default:
          return Promise.resolve(); // 'none' → accept gracefully, no network call
      }
    }
  }
})();
