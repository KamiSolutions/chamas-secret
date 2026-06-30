/* ============================================
   CHAMA'S SECRET — NEWSLETTER CONFIGURATION
   --------------------------------------------
   Controls the Google Sheets content source AND the
   email-subscription provider. No secret API keys here
   (this file ships to the browser) — see notes below.
   ============================================ */

'use strict';

window.NEWSLETTER_CONFIG = {

  /* ════════════════════════════════════════
     1) CONTENT SOURCE — GOOGLE SHEETS (CMS)
     ────────────────────────────────────────
     The client edits a Google Sheet; the site reads it.
     No code changes needed to publish a new article.

     SETUP
     -----
     a) Create a Google Sheet with a header row EXACTLY:
        Title | Category | Date | Summary | Image URL | Article URL
     b) File → Share → "Anyone with the link" (Viewer).
     c) Copy the Sheet ID from the URL:
        https://docs.google.com/spreadsheets/d/THIS_IS_THE_ID/edit
     d) Paste it into SHEET_ID below.
     e) (Optional) set SHEET_NAME to the tab name (default: Sheet1).

     The CMS reads via the public gviz endpoint (read-only,
     no key required). Dates are shown as written; ISO
     (YYYY-MM-DD) sorts newest-first automatically.
     ════════════════════════════════════════ */
  SHEET_ID:   'REPLACE_WITH_YOUR_GOOGLE_SHEET_ID',   // ← TODO
  SHEET_NAME: 'Sheet1',

  /* Column header → field map (change here if you rename headers). */
  COLUMNS: {
    title:   'Title',
    category:'Category',
    date:    'Date',
    summary: 'Summary',
    image:   'Image URL',
    url:     'Article URL'
  },

  /* Shown if the sheet is empty / unreachable, so the page never looks broken. */
  FALLBACK_ARTICLES: [
    {
      title: 'The Handmade Difference: Why Small Batches Matter',
      category: 'Brand',
      date: '2024-05-02',
      summary: 'A look inside how each Chama’s Secret formula is blended by hand — and why that changes everything for your hair.',
      image: '',
      url: '#'
    },
    {
      title: 'Building Your 4-Week Hair Growth Ritual',
      category: 'Rituals',
      date: '2024-04-18',
      summary: 'Treat, seal, repeat. A simple, consistent routine using both formulas to transform your crown in a month.',
      image: '',
      url: '#'
    },
    {
      title: 'Baobab, Shea & Moringa: Africa’s Botanical Trio',
      category: 'Ingredients',
      date: '2024-03-30',
      summary: 'Meet three of the powerhouse African ingredients behind our formulas, and the science of why they work.',
      image: '',
      url: '#'
    }
  ],

  /* ════════════════════════════════════════
     2) EMAIL SUBSCRIPTION
     ────────────────────────────────────────
     Choose ONE provider. Public form actions / public
     IDs only — never paste a private/secret API key here.
     For Mailchimp & ConvertKit the public form POST works
     client-side. For Brevo, proxy through a serverless
     endpoint that holds the secret key.

     While PROVIDER is 'none', signups are accepted with a
     success message (no network call) so nothing breaks.
     ════════════════════════════════════════ */
  SUBSCRIBE: {
    PROVIDER: 'none',   // 'none' | 'mailchimp' | 'brevo' | 'convertkit'

    // Mailchimp: your embedded-form post URL (…/post?u=…&id=…)
    MAILCHIMP_FORM_ACTION: '',

    // ConvertKit: public form id (https://app.convertkit.com → Form → embed)
    CONVERTKIT_FORM_ID: '',

    // Brevo: a serverless endpoint you control that calls Brevo with the secret key
    BREVO_PROXY_ENDPOINT: ''
  }
};
