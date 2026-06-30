/* ============================================
   CHAMA'S SECRET — WHATSAPP HELPER
   --------------------------------------------
   Builds device-aware WhatsApp links from the
   central config (js/config.js) and wires up:
     • the floating WhatsApp button
     • any [data-wa] link (generic enquiry)
     • any [data-wa-product="<id>"] button
       ("Ask About This Product")

   Desktop  → opens WhatsApp Web (web.whatsapp.com)
   Mobile   → opens the WhatsApp app (wa.me)
   ============================================ */

'use strict';

(function () {
  const cfg = window.CHAMA_CONFIG;
  if (!cfg) {
    console.warn('[Chama] config.js must load before whatsapp.js');
    return;
  }

  /* Detect touch / small-screen devices to choose the right WA endpoint. */
  function isMobile() {
    return /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|Mobile/i.test(navigator.userAgent)
      || window.matchMedia('(max-width: 820px)').matches;
  }

  /* Build a universal WhatsApp URL with an optional prefilled message. */
  function buildLink(message) {
    const number = (cfg.WHATSAPP_NUMBER || '').replace(/\D/g, '');
    const text   = encodeURIComponent(message || cfg.WHATSAPP_DEFAULT_MESSAGE || '');
    // wa.me is universal; web.whatsapp.com is friendlier on desktop browsers.
    return isMobile()
      ? `https://wa.me/${number}?text=${text}`
      : `https://web.whatsapp.com/send?phone=${number}&text=${text}`;
  }

  /* Resolve the message for a given product id (falls back to default). */
  function productMessage(productId) {
    const p = cfg.PRODUCTS && cfg.PRODUCTS[productId];
    return (p && p.enquiry) || cfg.WHATSAPP_DEFAULT_MESSAGE;
  }

  /* Open WhatsApp in a new tab. */
  function open(message) {
    window.open(buildLink(message), '_blank', 'noopener');
    if (window.Analytics && Analytics.whatsappClick) Analytics.whatsappClick();
  }

  /* Expose a tiny public API. */
  window.ChamaWhatsApp = { buildLink, open, productMessage };

  /* ── Auto-wire on DOM ready ── */
  document.addEventListener('DOMContentLoaded', () => {
    // Floating button + generic enquiry links
    document.querySelectorAll('.wa-float, [data-wa]').forEach(el => {
      el.setAttribute('href', buildLink(el.dataset.waMessage));
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener');
    });

    // Social links — wire from config (instagram / tiktok / facebook / youtube)
    if (cfg.SOCIAL) {
      document.querySelectorAll('[data-social]').forEach(el => {
        const url = cfg.SOCIAL[el.dataset.social];
        if (url) {
          el.setAttribute('href', url);
          el.setAttribute('target', '_blank');
          el.setAttribute('rel', 'noopener');
        }
      });
    }

    // "Ask About This Product" buttons
    document.querySelectorAll('[data-wa-product]').forEach(el => {
      const id = el.dataset.waProduct;
      el.setAttribute('href', buildLink(productMessage(id)));
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener');
      el.addEventListener('click', () => {
        if (window.Analytics && Analytics.whatsappClick) Analytics.whatsappClick();
      });
    });
  });
})();
