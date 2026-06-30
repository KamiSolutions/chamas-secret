/* ============================================
   CHAMA'S SECRET — NEWSLETTER CMS
   --------------------------------------------
   Pulls articles from a public Google Sheet (read-only,
   no API key) and renders a featured story, a filterable
   /searchable grid, and wires the subscribe form.
   Falls back to NEWSLETTER_CONFIG.FALLBACK_ARTICLES if
   the sheet is unset or unreachable.
   ============================================ */

'use strict';

(function () {
  const cfg = window.NEWSLETTER_CONFIG;
  if (!cfg) { console.warn('[Chama] newsletter-config.js must load first'); return; }

  const els = {};
  let articles = [];
  let activeCategory = 'All';
  let query = '';

  /* ── Fetch from Google Sheets (gviz JSON) ── */
  function fetchArticles() {
    const id = cfg.SHEET_ID;
    if (!id || id.indexOf('REPLACE') === 0) return Promise.reject('no-sheet');

    const url = `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(cfg.SHEET_NAME || 'Sheet1')}`;
    return fetch(url)
      .then(r => r.text())
      .then(parseGviz);
  }

  /* gviz wraps JSON in a JS callback; extract & map to our fields. */
  function parseGviz(text) {
    const json = JSON.parse(text.replace(/^[^(]*\(/, '').replace(/\);?\s*$/, ''));
    const cols = json.table.cols.map(c => (c.label || '').trim());
    const C = cfg.COLUMNS;
    const idx = key => cols.indexOf(C[key]);

    return json.table.rows.map(row => {
      const cell = i => {
        if (i < 0 || !row.c[i]) return '';
        return (row.c[i].f != null ? row.c[i].f : row.c[i].v) || '';
      };
      return {
        title:    String(cell(idx('title'))).trim(),
        category: String(cell(idx('category'))).trim() || 'General',
        date:     String(cell(idx('date'))).trim(),
        summary:  String(cell(idx('summary'))).trim(),
        image:    String(cell(idx('image'))).trim(),
        url:      String(cell(idx('url'))).trim() || '#'
      };
    }).filter(a => a.title);
  }

  /* ── Helpers ── */
  function sortByDateDesc(list) {
    return list.slice().sort((a, b) => {
      const da = Date.parse(a.date), db = Date.parse(b.date);
      if (isNaN(da) && isNaN(db)) return 0;
      if (isNaN(da)) return 1;
      if (isNaN(db)) return -1;
      return db - da;
    });
  }

  function formatDate(d) {
    const t = Date.parse(d);
    if (isNaN(t)) return d;
    return new Date(t).toLocaleDateString('en-ZA', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function visualFor(a, tall) {
    if (a.image) {
      return `<img class="nl-card__img" src="${escapeHtml(a.image)}" alt="${escapeHtml(a.title)}" loading="lazy" />`;
    }
    // Elegant gradient placeholder when no image is supplied.
    return `<div class="nl-card__img nl-card__img--placeholder${tall ? ' nl-card__img--tall' : ''}" aria-hidden="true"><span>${escapeHtml(a.category)}</span></div>`;
  }

  /* ── Render ── */
  function render() {
    const sorted = sortByDateDesc(articles);

    // Featured = newest matching the current filters (or newest overall).
    const filtered = sorted.filter(matches);
    const featured = filtered[0] || sorted[0];

    if (els.featured && featured) {
      els.featured.innerHTML = `
        <a class="nl-featured__link" href="${escapeHtml(featured.url)}">
          <div class="nl-featured__media">${visualFor(featured, true)}</div>
          <div class="nl-featured__body">
            <span class="nl-card__category">${escapeHtml(featured.category)}</span>
            <h2 class="nl-featured__title">${escapeHtml(featured.title)}</h2>
            <p class="nl-featured__summary">${escapeHtml(featured.summary)}</p>
            <span class="nl-card__meta">${escapeHtml(formatDate(featured.date))} · Read article →</span>
          </div>
        </a>`;
    }

    // Grid = the rest (exclude the featured one).
    const rest = filtered.filter(a => a !== featured);
    if (els.grid) {
      els.grid.innerHTML = rest.map(a => `
        <article class="nl-card">
          <a class="nl-card__link" href="${escapeHtml(a.url)}">
            <div class="nl-card__media">${visualFor(a)}</div>
            <div class="nl-card__body">
              <span class="nl-card__category">${escapeHtml(a.category)}</span>
              <h3 class="nl-card__title">${escapeHtml(a.title)}</h3>
              <p class="nl-card__summary">${escapeHtml(a.summary)}</p>
              <span class="nl-card__meta">${escapeHtml(formatDate(a.date))}</span>
            </div>
          </a>
        </article>`).join('');
    }

    if (els.empty) els.empty.hidden = filtered.length > 0;
  }

  function matches(a) {
    const catOk = activeCategory === 'All' || a.category === activeCategory;
    const q = query.toLowerCase();
    const qOk = !q || a.title.toLowerCase().includes(q) || a.summary.toLowerCase().includes(q);
    return catOk && qOk;
  }

  /* ── Category filter chips ── */
  function buildFilters() {
    if (!els.filters) return;
    const cats = ['All', ...Array.from(new Set(articles.map(a => a.category)))];
    els.filters.innerHTML = cats.map((c, i) =>
      `<button class="nl-filter${i === 0 ? ' is-active' : ''}" data-category="${escapeHtml(c)}">${escapeHtml(c)}</button>`
    ).join('');

    els.filters.querySelectorAll('.nl-filter').forEach(btn => {
      btn.addEventListener('click', () => {
        els.filters.querySelectorAll('.nl-filter').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        activeCategory = btn.dataset.category;
        render();
      });
    });
  }

  /* ── Subscribe form ── */
  function initSubscribe() {
    const form = els.subscribe;
    if (!form) return;
    const input = form.querySelector('input[type="email"]');
    const btn = form.querySelector('button[type="submit"]');
    const note = form.querySelector('.nl-subscribe__note');

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!input.value || !input.checkValidity()) { input.reportValidity(); return; }
      const email = input.value.trim();
      btn.disabled = true;
      btn.textContent = 'Subscribing…';

      subscribe(email).then(() => {
        btn.textContent = '✓ Subscribed';
        input.value = '';
        if (note) note.textContent = 'Welcome to the inner circle — check your inbox.';
        if (window.Analytics) Analytics.newsletterSignup();
        setTimeout(() => { btn.disabled = false; btn.textContent = 'Subscribe'; }, 3500);
      }).catch(() => {
        btn.disabled = false;
        btn.textContent = 'Subscribe';
        if (note) note.textContent = 'Something went wrong — please try again or message us on WhatsApp.';
      });
    });
  }

  /* Provider router — see newsletter-config.js. */
  function subscribe(email) {
    const s = cfg.SUBSCRIBE || {};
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
        return Promise.resolve(); // 'none' → accept gracefully
    }
  }

  /* ── Init ── */
  document.addEventListener('DOMContentLoaded', () => {
    els.featured  = document.getElementById('nlFeatured');
    els.grid      = document.getElementById('nlGrid');
    els.filters   = document.getElementById('nlFilters');
    els.empty     = document.getElementById('nlEmpty');
    els.subscribe = document.getElementById('nlSubscribeForm');

    const search = document.getElementById('nlSearch');
    if (search) {
      search.addEventListener('input', () => { query = search.value.trim(); render(); });
    }

    initSubscribe();

    // Only run the article CMS on the newsletter page.
    if (els.grid || els.featured) {
      fetchArticles()
        .catch(() => cfg.FALLBACK_ARTICLES || [])
        .then(list => {
          articles = (list && list.length) ? list : (cfg.FALLBACK_ARTICLES || []);
          buildFilters();
          render();
        });
    }
  });
})();
