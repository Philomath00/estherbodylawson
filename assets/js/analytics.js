/* Esther Body-Lawson — cookie consent + Google Tag Manager loader.
   GTM container: GTM-T6V827WP (set up GA4 config tag G-3KZQTWKHKJ inside GTM — see DEPLOY.md).
   GTM is only injected after the visitor accepts analytics cookies; on decline, nothing loads.
   The standard <noscript> GTM fallback is intentionally omitted so that visitors with
   JavaScript disabled are never tracked without being able to consent. */
(function () {
  'use strict';
  var GTM_ID = 'GTM-T6V827WP';
  var STORAGE_KEY = 'ebl-cookie-consent'; // 'accepted' | 'declined'

  function loadGTM() {
    if (window.__gtmLoaded) return;
    window.__gtmLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    document.head.appendChild(script);
  }

  function getConsent() {
    try { return window.localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }
  function setConsent(value) {
    try { window.localStorage.setItem(STORAGE_KEY, value); } catch (e) {}
  }

  var consent = getConsent();
  if (consent === 'accepted') loadGTM();

  document.addEventListener('DOMContentLoaded', function () {
    var banner = document.querySelector('[data-cookie-banner]');
    if (!banner) return;
    if (consent === 'accepted' || consent === 'declined') return;

    banner.hidden = false;
    requestAnimationFrame(function () { banner.classList.add('is-visible'); });

    var acceptBtn = banner.querySelector('[data-cookie-accept]');
    var declineBtn = banner.querySelector('[data-cookie-decline]');
    function dismiss() {
      banner.classList.remove('is-visible');
      setTimeout(function () { banner.hidden = true; }, 500);
    }
    if (acceptBtn) acceptBtn.addEventListener('click', function () {
      setConsent('accepted'); loadGTM(); dismiss();
    });
    if (declineBtn) declineBtn.addEventListener('click', function () {
      setConsent('declined'); dismiss();
    });
  });
})();
