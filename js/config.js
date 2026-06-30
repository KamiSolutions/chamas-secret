/* ============================================
   CHAMA'S SECRET — SITE CONFIGURATION
   --------------------------------------------
   Single source of truth for contact details,
   social links and per-product enquiry messages.

   ⚠️  EDIT THIS FILE — NOT THE HTML — to update
   the WhatsApp number, email or social handles
   across the entire site.
   ============================================ */

'use strict';

window.CHAMA_CONFIG = {
  /* ──────────────────────────────────────────
     CONTACT
     WHATSAPP_NUMBER: full international format,
     digits only (no +, spaces or dashes).
     South Africa example: 27821234567
     ⚠️  TODO: replace the placeholder below with
     the real business WhatsApp number before launch.
     ────────────────────────────────────────── */
  WHATSAPP_NUMBER: '27000000000',          // ← TODO: REPLACE BEFORE LAUNCH
  EMAIL:           'hello@chamassecret.com',
  PHONE_DISPLAY:   '+27 00 000 0000',      // ← TODO: replace (display only)

  /* ──────────────────────────────────────────
     BRAND
     ────────────────────────────────────────── */
  BRAND_NAME: "Chama's Secret",
  LOCATION:   'South Africa',
  SHIPPING:   'Shipping across Africa & worldwide',

  /* ──────────────────────────────────────────
     SOCIAL LINKS
     ────────────────────────────────────────── */
  SOCIAL: {
    instagram: 'https://instagram.com/chamassecret',
    tiktok:    'https://tiktok.com/@chamassecret',
    facebook:  'https://facebook.com/chamassecret',
    youtube:   'https://youtube.com/@chamassecret'
  },

  /* ──────────────────────────────────────────
     DEFAULT WHATSAPP MESSAGE
     Used by the floating button & generic links.
     ────────────────────────────────────────── */
  WHATSAPP_DEFAULT_MESSAGE:
    "Hello Chama's Secret! I'd love to learn more about your haircare range.",

  /* ──────────────────────────────────────────
     PER-PRODUCT ENQUIRY MESSAGES
     Keyed by product id (data-product attribute).
     "Ask About This Product" buttons read from here.
     ────────────────────────────────────────── */
  PRODUCTS: {
    growth: {
      name: 'Hair Growth Formula',
      enquiry:
        "Hello Chama's Secret! I'm interested in the Hair Growth Formula and would like more information."
    },
    moisture: {
      name: 'Hair Moisturizer',
      enquiry:
        "Hello Chama's Secret! I'm interested in the Hair Moisturizer and would like more information."
    }
  }
};
