# Chama's Secret — Premium Handmade African Haircare

A luxury, static (HTML/CSS/vanilla-JS) brand site for two hero products: the **Hair Growth Formula** and the **Hair Moisturizer**. Black-and-gold identity, storytelling product pages, WhatsApp-first enquiries, a Yoco-ready checkout, and a Google-Sheets-powered newsletter journal.

No build step. No framework. Just open `index.html` or deploy the folder.

---

## 📁 Structure

```
index.html            Home (hero · 2 products · why · testimonials · newsletter CTA)
products.html         Storytelling pages for the two products (#growth, #moisture, #ritual)
about.html            Brand story, founder, timeline
newsletter.html       The Journal — articles from Google Sheets + subscribe
contact.html          Concise contact (form, WhatsApp, social, details)

css/                  variables → animations → global → page styles
js/
  config.js           ★ Contact number, email, socials, product enquiry messages
  payment-config.js   ★ Yoco-first checkout (PayFast/Stripe ready)
  newsletter-config.js★ Google Sheet ID + email-provider settings
  whatsapp.js         Device-aware WhatsApp links + social wiring
  newsletter-cms.js   Fetches & renders the journal from Google Sheets
  main.js             Loader, cursor, particles, carousel, forms, FAQ, magnetic buttons
  navigation.js       Sticky nav + accessible mobile menu (focus-trapped)
  animations.js       Scroll reveals + GSAP (reduced-motion aware)
  products.js         Shop-now wiring, ingredient tooltips, ripples
  analytics.js        GA4 hooks (placeholder ID)
assets/favicon.svg    Gold monogram favicon
robots.txt, sitemap.xml
```

★ = the only files you normally need to edit. **Never put secret API keys in any `js/` file** — they ship to the browser.

---

## ⚙️ Configuration (do this before launch)

### 1. WhatsApp & contact details — `js/config.js`
```js
WHATSAPP_NUMBER: '27821234567',   // international format, digits only, no +
EMAIL:           'hello@chamassecret.com',
SOCIAL: { instagram: '…', tiktok: '…', facebook: '…', youtube: '…' }
```
Every WhatsApp link, the floating button, the "Ask About This Product" buttons, and all social icons read from here. Desktop opens WhatsApp Web; mobile opens the app.

### 2. Payments (Yoco) — `js/payment-config.js`
"Shop Now" calls `ChamaPayments.checkout(productId)`. **Until a provider is enabled it safely falls back to a WhatsApp order enquiry**, so the button always works.

To go live with Yoco:
1. Create a Yoco Business account and get your **public** key.
2. Set `YOCO.publicKey` and `YOCO.enabled = true`.
3. Deploy a server endpoint (holding your **secret** key) that creates a Yoco checkout and returns `{ redirectUrl }`; point `YOCO.checkoutEndpoint` at it.

PayFast and Stripe blocks are stubbed in the same file for future use. Product prices live in `PAYMENT_CONFIG.PRODUCTS` (amounts in cents).

### 3. Newsletter content (Google Sheets CMS) — `js/newsletter-config.js`
The client edits a Google Sheet; the site reads it live — no code changes to publish.

1. Create a Google Sheet with this **exact header row**:

   | Title | Category | Date | Summary | Image URL | Article URL |
   |-------|----------|------|---------|-----------|-------------|
   | Building Your 4-Week Ritual | Rituals | 2024-04-18 | Treat, seal, repeat… | https://… | https://… |

   - **Date** in `YYYY-MM-DD` sorts newest-first automatically.
   - **Image URL** optional — an elegant gradient placeholder shows if blank.
2. **Share → Anyone with the link → Viewer.**
3. Copy the Sheet ID from the URL (`/spreadsheets/d/THIS_ID/edit`) into `SHEET_ID`.
4. (Optional) set `SHEET_NAME` to your tab name.

If the sheet is unset/unreachable, `FALLBACK_ARTICLES` render so the page never looks broken. The page also has live **search** and **category filters**.

### 4. Newsletter subscriptions — `js/newsletter-config.js` → `SUBSCRIBE`
Set `PROVIDER` to `mailchimp`, `convertkit`, or `brevo` and fill the matching public field. While it's `'none'`, signups are accepted gracefully (no network call). Brevo should be proxied through a serverless endpoint that holds the secret key.

### 5. Analytics (optional) — `js/analytics.js`
Replace `GA_MEASUREMENT_ID` and add the gtag snippet to each `<head>` (instructions in-file). CTA, WhatsApp, form and newsletter events are pre-wired.

---

## 🖼 Adding real product photos

Every visual is a drop-in slot. Search the HTML for `Drop-in product photo` comments and replace the placeholder `<figure>` / icon with, e.g.:

```html
<img class="product-feature__photo" src="assets/growth.webp"
     width="640" height="720" alt="Chama's Secret Hair Growth Formula bottle">
```

Use **WebP**, always include `width`/`height` (prevents layout shift), and keep `loading="lazy"` for below-the-fold images. Newsletter article images come straight from the sheet's *Image URL* column.

Recommended assets to add later: `assets/og-image.jpg` (1200×630, referenced by Open Graph tags) and product/founder/lifestyle photography.

---

## ♿ Accessibility & motion

- Skip-to-content link, `<main>` landmarks, visible keyboard focus rings.
- Mobile menu is a focus-trapped dialog; Esc closes and returns focus.
- The custom cursor is desktop-only (`pointer: fine`); touch users get a native cursor.
- Full `prefers-reduced-motion` support — particles, parallax, GSAP, the carousel auto-rotate and the floating button all stand down.

---

## 🚀 Deploy

Static host (Vercel config included in `vercel.json`):
```bash
npx serve .          # local preview at http://localhost:3000
```
Push to Vercel/Netlify/any static host. Update the absolute URLs in the canonical/OG tags and `sitemap.xml`/`robots.txt` if the domain changes.

---

© Chama's Secret. Built as a refinement of the existing luxury site — black & gold identity preserved.
