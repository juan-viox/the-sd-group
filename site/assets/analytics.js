/* The SD Group · analytics and campaign attribution
   ==================================================
   Loaded in <head> on every page, BEFORE site.js, so campaign parameters are
   captured the moment someone lands, even if they never scroll or click.

   What this file does:
     1. Captures UTM / click-ID parameters and remembers them (first touch and
        last touch) so a lead that converts days later still carries the
        campaign that produced it.
     2. Loads Vercel Web Analytics (page views, visitors, top pages).
     3. Loads Google Analytics 4, but only once a Measurement ID is filled in
        below. Until then nothing is requested and nothing breaks.
     4. Exposes sdgTrack() and sdgAttribution() for site.js to call.

   TO FINISH SETUP: paste the GA4 Measurement ID into SDG_GA4_ID below.
   It looks like G-XXXXXXXXXX. Leave it empty and GA4 stays off. */

(function () {
  'use strict';

  /* ---------------------------------------------------------------- config */

  var SDG_GA4_ID = '';          // <-- paste the G-XXXXXXXXXX id here
  var ATTRIBUTION_DAYS = 90;    // how long a first touch keeps credit
  var STORE_KEY = 'sdg-attribution';

  var PARAMS = [
    'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term',
    'gclid', 'fbclid', 'msclkid', 'ref'
  ];

  /* --------------------------------------------------------------- storage
     Every read and write is guarded. Private windows, blocked site data and
     preview frames can all make these throw or come back empty, and the site
     has to keep working when they do. */

  function readStore() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function writeStore(obj) {
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(obj)); } catch (e) {}
  }

  /* ----------------------------------------------------------- capture utm */

  function readParams() {
    var out = {};
    var found = false;
    try {
      var q = new URLSearchParams(window.location.search);
      for (var i = 0; i < PARAMS.length; i++) {
        var v = q.get(PARAMS[i]);
        if (v) { out[PARAMS[i]] = String(v).slice(0, 120); found = true; }
      }
    } catch (e) { return null; }
    return found ? out : null;
  }

  function classifyReferrer() {
    var r = '';
    try { r = document.referrer || ''; } catch (e) {}
    if (!r) return { source: 'direct', medium: 'none' };
    var host = '';
    try { host = new URL(r).hostname.replace(/^www\./, ''); } catch (e) { return { source: 'direct', medium: 'none' }; }
    if (/thesdgroup\.co$/i.test(host)) return null; // internal navigation, not a new visit
    if (/google\.|bing\.|duckduckgo\.|yahoo\./i.test(host)) return { source: host, medium: 'organic' };
    if (/facebook\.|instagram\.|linkedin\.|t\.co$|twitter\.|x\.com$/i.test(host)) return { source: host, medium: 'social' };
    return { source: host, medium: 'referral' };
  }

  var now = Date.now();
  var store = readStore();

  // Expire a stale first touch so old campaigns stop taking credit.
  if (store && store.first && store.first.ts && (now - store.first.ts) > ATTRIBUTION_DAYS * 864e5) {
    store = null;
  }
  if (!store) store = { first: null, last: null };

  var params = readParams();
  var touch = null;

  if (params) {
    touch = {
      ts: now,
      landing: location.pathname,
      utm_source: params.utm_source || '',
      utm_medium: params.utm_medium || '',
      utm_campaign: params.utm_campaign || '',
      utm_content: params.utm_content || '',
      utm_term: params.utm_term || '',
      click_id: params.gclid || params.fbclid || params.msclkid || params.ref || ''
    };
  } else if (!store.first) {
    var refr = classifyReferrer();
    if (refr) {
      touch = {
        ts: now,
        landing: location.pathname,
        utm_source: refr.source,
        utm_medium: refr.medium,
        utm_campaign: '',
        utm_content: '',
        utm_term: '',
        click_id: ''
      };
    }
  }

  if (touch) {
    if (!store.first) store.first = touch;
    store.last = touch;
    writeStore(store);
  }

  /* Returns the attribution block to attach to a lead. First touch says which
     campaign introduced her to this person. Last touch says what brought them
     back the day they converted. Both are useful and they are often different. */
  window.sdgAttribution = function () {
    var s = readStore() || {};
    var f = s.first || {};
    var l = s.last || {};
    return {
      first_source: f.utm_source || '',
      first_medium: f.utm_medium || '',
      first_campaign: f.utm_campaign || '',
      first_content: f.utm_content || '',
      first_landing: f.landing || '',
      first_seen: f.ts ? new Date(f.ts).toISOString() : '',
      last_source: l.utm_source || '',
      last_medium: l.utm_medium || '',
      last_campaign: l.utm_campaign || '',
      last_content: l.utm_content || '',
      click_id: l.click_id || f.click_id || '',
      page: location.pathname,
      page_title: document.title || '',
      lang: (document.documentElement.getAttribute('lang') || 'en')
    };
  };

  /* --------------------------------------------------- vercel web analytics */

  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  var vs = document.createElement('script');
  vs.defer = true;
  vs.src = '/_vercel/insights/script.js';
  document.head.appendChild(vs);

  /* ------------------------------------------------------------------ ga4 */

  if (SDG_GA4_ID && /^G-[A-Z0-9]+$/i.test(SDG_GA4_ID)) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', SDG_GA4_ID, { send_page_view: true });

    var gs = document.createElement('script');
    gs.async = true;
    gs.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(SDG_GA4_ID);
    document.head.appendChild(gs);
  }

  /* ----------------------------------------------------------- track event
     One call sends an event to whichever of the two systems is live, so the
     rest of the site never has to know which analytics are configured. */

  window.sdgTrack = function (name, params) {
    var payload = params || {};
    try {
      if (typeof window.gtag === 'function') window.gtag('event', name, payload);
    } catch (e) {}
    try {
      if (typeof window.va === 'function') window.va('event', { name: name, data: payload });
    } catch (e) {}
  };
})();
