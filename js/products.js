/* ============================================
   CHAMA'S SECRET — PRODUCTS PAGE JS
   Filter bar + wishlist interactions
   ============================================ */

'use strict';

/* ══════════════════════════════════════
   PRODUCT FILTER
   ══════════════════════════════════════ */

function initProductFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const grid       = document.getElementById('productsGrid');
  if (!filterBtns.length || !grid) return;

  const cards = grid.querySelectorAll('[data-category]');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active state
      filterBtns.forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      const filter = btn.dataset.filter;

      cards.forEach(card => {
        const category = card.dataset.category;
        const show = filter === 'all' || category === filter;

        if (show) {
          card.style.display = '';
          requestAnimationFrame(() => {
            card.style.opacity  = '1';
            card.style.transform = '';
          });
        } else {
          card.style.opacity   = '0';
          card.style.transform = 'scale(0.95)';
          setTimeout(() => {
            if (btn.dataset.filter !== 'all' && card.dataset.category !== btn.dataset.filter) {
              card.style.display = 'none';
            }
          }, 350);
        }
      });

      // Track with analytics
      if (window.Analytics) {
        window.Analytics.ctaClick('filter_products', filter);
      }
    });
  });

  // Transitions on cards
  cards.forEach(card => {
    card.style.transition = 'opacity 0.4s ease, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
  });
}

/* ══════════════════════════════════════
   WISHLIST TOGGLE
   ══════════════════════════════════════ */

function initWishlist() {
  document.querySelectorAll('.btn-wishlist').forEach(btn => {
    let liked = false;

    btn.addEventListener('click', () => {
      liked = !liked;
      const svg = btn.querySelector('svg path');
      if (svg) {
        svg.style.fill   = liked ? 'var(--gold)' : 'none';
        svg.style.stroke = liked ? 'var(--gold)' : 'currentColor';
      }
      btn.setAttribute('aria-pressed', liked ? 'true' : 'false');
      btn.setAttribute('aria-label', liked ? 'Remove from wishlist' : 'Add to wishlist');

      // Micro animation
      btn.style.transform = 'scale(1.3)';
      setTimeout(() => { btn.style.transform = ''; }, 300);
    });
  });
}

/* ══════════════════════════════════════
   INGREDIENT PILL TOOLTIP
   ══════════════════════════════════════ */

const ingredientInfo = {
  'Baobab Oil':      'Rich in Omegas 3, 6 & 9. Deeply nourishes and strengthens from root to tip.',
  'Rosemary Extract':'Clinically proven to stimulate hair follicles and promote growth.',
  'Black Castor Oil':'Thickens strands and revitalizes dormant follicles.',
  'Moringa':         'The miracle tree — vitamins A, E & amino acids for growth.',
  'Aloe Vera':       'Soothes scalp, balances pH and seals in moisture.',
  'Shea Butter':     'Africa\'s legendary moisturizer — seals hydration and prevents breakage.',
  'Argan Oil':       'Liquid gold — adds shine, softness and fights frizz.',
  'Jojoba Oil':      'Mimics scalp\'s natural sebum — regulates oil production.',
  'Coconut Milk':    'Penetrates the hair shaft to restore elasticity.',
  'Tea Tree Oil':    'Natural antifungal — keeps scalp healthy and flake-free.',
  'Vitamin E':       'Antioxidant protection that repairs and prevents damage.',
  'Keratin':         'Rebuilds the hair\'s protein structure for strength and smoothness.',
  'Marula Oil':      'Rare southern African oil — ultra-lightweight moisture.',
  'Rooibos':         'South African superfood — antioxidants that protect hair from aging.',
  'Manketti':        'Rare Kalahari nut oil — exceptional conditioning and moisture retention.'
};

function initIngredientPills() {
  const pills = document.querySelectorAll('.ingredient-pill');

  let tooltip = document.getElementById('ingredientTooltip');
  if (!tooltip) {
    tooltip = document.createElement('div');
    tooltip.id = 'ingredientTooltip';
    tooltip.setAttribute('role', 'tooltip');
    tooltip.setAttribute('aria-live', 'polite');
    Object.assign(tooltip.style, {
      position: 'fixed',
      background: 'rgba(13,13,13,0.95)',
      border: '1px solid rgba(212,175,55,0.3)',
      borderRadius: '8px',
      padding: '0.6rem 1rem',
      fontSize: '0.75rem',
      lineHeight: '1.5',
      color: '#fff',
      maxWidth: '220px',
      pointerEvents: 'none',
      zIndex: '9000',
      opacity: '0',
      transition: 'opacity 0.2s ease',
      backdropFilter: 'blur(12px)'
    });
    document.body.appendChild(tooltip);
  }

  pills.forEach(pill => {
    const name = pill.textContent.trim();
    const info = ingredientInfo[name];
    if (!info) return;

    pill.setAttribute('title', info);
    pill.setAttribute('aria-label', `${name}: ${info}`);

    pill.addEventListener('mouseenter', e => {
      tooltip.textContent = info;
      tooltip.style.opacity = '1';
      positionTooltip(e, tooltip);
    });

    pill.addEventListener('mousemove', e => {
      positionTooltip(e, tooltip);
    });

    pill.addEventListener('mouseleave', () => {
      tooltip.style.opacity = '0';
    });
  });

  function positionTooltip(e, el) {
    const x = e.clientX + 14;
    const y = e.clientY - 10;
    const { innerWidth, innerHeight } = window;
    const tw = 220;
    const th = 80;
    el.style.left = (x + tw > innerWidth  ? x - tw - 28 : x) + 'px';
    el.style.top  = (y + th > innerHeight ? y - th      : y) + 'px';
  }
}

/* ══════════════════════════════════════
   ORDER BUTTON RIPPLE
   ══════════════════════════════════════ */

function initOrderButtons() {
  document.querySelectorAll('.btn--primary, .btn--ghost').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const rect = this.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height) * 2;

      Object.assign(ripple.style, {
        position:  'absolute',
        width:     size + 'px',
        height:    size + 'px',
        left:      (e.clientX - rect.left - size / 2) + 'px',
        top:       (e.clientY - rect.top  - size / 2) + 'px',
        background:'rgba(255,255,255,0.2)',
        borderRadius: '50%',
        transform: 'scale(0)',
        animation: 'scaleInSpring 0.5s ease forwards',
        pointerEvents: 'none'
      });

      if (this.style.position !== 'absolute' && this.style.position !== 'fixed') {
        this.style.position = 'relative';
      }
      this.style.overflow = 'hidden';
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });
}

/* ══════════════════════════════════════
   SHOP NOW (Yoco-ready checkout)
   ══════════════════════════════════════ */

function initShopButtons() {
  document.querySelectorAll('[data-shop]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      const id = btn.dataset.shop;
      if (window.ChamaPayments) {
        window.ChamaPayments.checkout(id);
      } else if (window.ChamaWhatsApp) {
        window.ChamaWhatsApp.open();
      }
    });
  });
}

/* ══════════════════════════════════════
   INIT
   ══════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  initProductFilter();
  initWishlist();
  initIngredientPills();
  initOrderButtons();
  initShopButtons();
});
