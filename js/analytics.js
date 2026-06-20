/* ============================================
   CHAMA'S SECRET — ANALYTICS
   ============================================

   SETUP INSTRUCTIONS:
   1. Replace GA_MEASUREMENT_ID with your actual Google Analytics 4 ID (format: G-XXXXXXXXXX)
   2. Insert the two script tags below into the <head> of every HTML page
   3. Uncomment the gtag calls once you have a real measurement ID

   ── HEAD TAG SCRIPTS (paste into <head> of all pages) ─────────────────────

   <!-- Google tag (gtag.js) - Google Analytics 4 -->
   <script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
   <script>
     window.dataLayer = window.dataLayer || [];
     function gtag(){ dataLayer.push(arguments); }
     gtag('js', new Date());
     gtag('config', 'GA_MEASUREMENT_ID');
   </script>

   ─────────────────────────────────────────────────────────────────────────── */

const Analytics = (() => {
  // Replace with your GA4 measurement ID when ready
  const GA_ID = 'GA_MEASUREMENT_ID';

  // Safely call gtag — no-ops if not loaded
  function track(eventName, params = {}) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    }
  }

  // Page view (called automatically via gtag config, but useful for SPA)
  function pageView(pagePath, pageTitle) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'page_view', {
        page_path: pagePath || window.location.pathname,
        page_title: pageTitle || document.title
      });
    }
  }

  // Product view
  function productView(productName, productId) {
    track('view_item', {
      currency: 'ZAR',
      items: [{ item_name: productName, item_id: productId }]
    });
  }

  // CTA click
  function ctaClick(ctaLabel, destination) {
    track('select_content', {
      content_type: 'cta',
      content_id: ctaLabel,
      destination: destination
    });
  }

  // Contact form submission
  function formSubmit(formName) {
    track('generate_lead', { form_name: formName });
  }

  // Newsletter signup
  function newsletterSignup() {
    track('sign_up', { method: 'newsletter' });
  }

  // WhatsApp click
  function whatsappClick() {
    track('contact', { method: 'whatsapp' });
  }

  return { pageView, productView, ctaClick, formSubmit, newsletterSignup, whatsappClick };
})();

// Auto-wire WhatsApp button tracking
document.addEventListener('DOMContentLoaded', () => {
  const waBtn = document.querySelector('.wa-float');
  if (waBtn) {
    waBtn.addEventListener('click', () => Analytics.whatsappClick());
  }

  // Track CTA clicks
  document.querySelectorAll('[href="products.html"]').forEach(link => {
    link.addEventListener('click', () => Analytics.ctaClick('shop_now', 'products'));
  });
});

window.Analytics = Analytics;
