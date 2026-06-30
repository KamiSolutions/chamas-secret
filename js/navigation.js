/* ============================================
   CHAMA'S SECRET — NAVIGATION JS
   Glassmorphism on scroll + Mobile menu
   ============================================ */

'use strict';

function initNavigation() {
  const nav        = document.getElementById('nav');
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!nav) return;

  /* ── Scroll: transparent → glassmorphism ── */
  let lastScroll = 0;
  let ticking    = false;

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;

        // Glass effect
        nav.classList.toggle('is-scrolled', scrollY > 40);

        // Smart hide on scroll down (hide after 300px)
        if (scrollY > 300) {
          if (scrollY > lastScroll + 5) {
            nav.style.transform = 'translateY(-100%)';
          } else if (scrollY < lastScroll - 5) {
            nav.style.transform = 'translateY(0)';
          }
        } else {
          nav.style.transform = 'translateY(0)';
        }

        lastScroll = scrollY;
        ticking = false;
      });
      ticking = true;
    }
  }

  nav.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), background 0.5s ease, border-color 0.5s ease, box-shadow 0.5s ease';
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ── Mobile menu toggle ── */
  if (!hamburger || !mobileMenu) return;

  let isOpen = false;

  const focusable = () => Array.from(
    mobileMenu.querySelectorAll('a[href], button:not([disabled])')
  );

  function openMenu() {
    isOpen = true;
    hamburger.classList.add('is-open');
    mobileMenu.classList.add('is-open');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileMenu.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    // Move focus into the dialog.
    const first = focusable()[0];
    if (first) first.focus();
  }

  function closeMenu() {
    isOpen = false;
    hamburger.classList.remove('is-open');
    mobileMenu.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    // Return focus to the trigger.
    hamburger.focus();
  }

  hamburger.addEventListener('click', () => {
    isOpen ? closeMenu() : openMenu();
  });

  // Close on mobile link click
  mobileMenu.querySelectorAll('.nav__mobile-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Keyboard: Escape closes, Tab is trapped within the open menu.
  document.addEventListener('keydown', e => {
    if (!isOpen) return;
    if (e.key === 'Escape') { closeMenu(); return; }
    if (e.key === 'Tab') {
      const items = focusable();
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    }
  });

  /* ── Active link highlighting ── */
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('is-active');
    } else {
      link.classList.remove('is-active');
    }
  });
}

document.addEventListener('DOMContentLoaded', initNavigation);
