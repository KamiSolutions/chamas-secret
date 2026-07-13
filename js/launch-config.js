/* ============================================
   CHAMA'S SECRET — LAUNCH CONFIGURATION
   --------------------------------------------
   Single source of truth for the "Coming Soon"
   gate. Used by:
     • index.html   (inline guard — redirects to
                      coming-soon.html before launch)
     • coming-soon.html / js/coming-soon.js
                     (countdown + auto-redirect
                      to index.html at launch)

   TO DISABLE THE COMING SOON PAGE AFTER LAUNCH:
   Delete the "COMING SOON GUARD" script block at
   the top of index.html's <head>, then optionally
   remove coming-soon.html, css/coming-soon.css and
   js/coming-soon.js. Nothing else on the site
   depends on this file.
   ============================================ */

'use strict';

window.CHAMA_LAUNCH = {
  // South African Standard Time is UTC+2 year-round (no DST).
  LAUNCH_DATE: '2026-08-01T00:00:00+02:00',
  MAIN_SITE_URL: 'index.html'
};
