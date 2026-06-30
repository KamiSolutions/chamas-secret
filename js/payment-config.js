/* ============================================
   CHAMA'S SECRET — PAYMENT CONFIGURATION
   --------------------------------------------
   Front-end payment architecture, designed Yoco-first
   with PayFast & Stripe ready for future integration.

   🔐 SECURITY
   ----------
   This file is PUBLIC (it ships to the browser). NEVER
   put secret/private API keys here. Only PUBLIC keys
   (e.g. Yoco public key `pk_live_…`, PayFast merchant_id)
   belong client-side. All charges/refunds/webhooks must
   be handled by a server or serverless function using
   SECRET keys stored as environment variables.

   ── HOW TO GO LIVE WITH YOCO (primary) ─────────────────
   1. Create a Yoco Business account → https://www.yoco.com/za/online/
   2. Get your PUBLIC key from the Yoco dashboard.
   3. Paste it into YOCO.publicKey below.
   4. Deploy a server endpoint that creates a Yoco checkout
      (using your SECRET key) and set YOCO.checkoutEndpoint.
   5. Set YOCO.enabled = true.
   The "Shop Now" buttons call ChamaPayments.checkout(productId).
   ════════════════════════════════════════════ */

'use strict';

window.PAYMENT_CONFIG = {
  /* Which provider is currently live. 'yoco' | 'payfast' | 'stripe' */
  ACTIVE_PROVIDER: 'yoco',

  /* Store currency (used for display + provider payloads). */
  CURRENCY: 'ZAR',
  CURRENCY_SYMBOL: 'R',

  /* ── PRIMARY: YOCO ──────────────────────────────── */
  YOCO: {
    enabled: false,                         // ← set true once configured
    publicKey: 'pk_test_REPLACE_ME',        // ← PUBLIC key only
    checkoutEndpoint: '/api/yoco/checkout',  // ← your server route
    scriptUrl: 'https://js.yoco.com/sdk/v1/yoco-sdk-web.js'
  },

  /* ── FUTURE: PAYFAST ────────────────────────────── */
  PAYFAST: {
    enabled: false,
    merchantId: '',
    merchantKey: '',
    sandbox: true,
    returnUrl: '',
    cancelUrl: '',
    notifyUrl: ''                            // server-side ITN handler
  },

  /* ── FUTURE: STRIPE ─────────────────────────────── */
  STRIPE: {
    enabled: false,
    publishableKey: 'pk_test_REPLACE_ME',    // ← PUBLIC key only
    checkoutEndpoint: '/api/stripe/checkout'
  },

  /* ── PRODUCT CATALOGUE (prices in cents) ────────── */
  PRODUCTS: {
    growth:   { id: 'growth',   name: 'Hair Growth Formula', amount: 34900, sku: 'CS-GROWTH-150' },
    moisture: { id: 'moisture', name: 'Hair Moisturizer',    amount: 29900, sku: 'CS-MOIST-200'  }
  }
};

/* ============================================
   PAYMENT FAÇADE
   --------------------------------------------
   A single entry point the UI calls. Routes to the
   active provider. While no provider is enabled it
   gracefully falls back to a WhatsApp order enquiry,
   so "Shop Now" always does something useful.
   ============================================ */

window.ChamaPayments = (function () {
  const cfg = window.PAYMENT_CONFIG;

  function product(productId) {
    return cfg.PRODUCTS[productId] || null;
  }

  function fallbackToWhatsApp(productId) {
    const p = product(productId);
    const msg = p
      ? `Hello Chama's Secret! I'd like to order the ${p.name}. Please share payment & delivery details.`
      : (window.CHAMA_CONFIG && window.CHAMA_CONFIG.WHATSAPP_DEFAULT_MESSAGE);
    if (window.ChamaWhatsApp) window.ChamaWhatsApp.open(msg);
  }

  /* Public: begin checkout for a product id. */
  function checkout(productId) {
    const provider = cfg.ACTIVE_PROVIDER;
    const conf = cfg[(provider || '').toUpperCase()];

    if (window.Analytics && Analytics.ctaClick) {
      Analytics.ctaClick('shop_now', productId);
    }

    if (!conf || !conf.enabled) {
      // Not configured yet → never leave the customer stranded.
      fallbackToWhatsApp(productId);
      return;
    }

    switch (provider) {
      case 'yoco':    return yocoCheckout(productId);
      case 'payfast': return payfastCheckout(productId);
      case 'stripe':  return stripeCheckout(productId);
      default:        return fallbackToWhatsApp(productId);
    }
  }

  /* ── Provider stubs (server does the secret work) ── */
  function yocoCheckout(productId) {
    const p = product(productId);
    fetch(cfg.YOCO.checkoutEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sku: p.sku, amount: p.amount, currency: cfg.CURRENCY })
    })
      .then(r => r.json())
      .then(data => { if (data.redirectUrl) window.location.href = data.redirectUrl; })
      .catch(() => fallbackToWhatsApp(productId));
  }

  function payfastCheckout(productId) { fallbackToWhatsApp(productId); }
  function stripeCheckout(productId)  { fallbackToWhatsApp(productId); }

  return { checkout, product };
})();
