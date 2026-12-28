/* =========================================================
   The SD Group · Shared site behavior
   Runs on every page. Every feature is guarded by an
   element-existence check so pages without certain sections
   degrade gracefully.
   ========================================================= */

/* Lead capture endpoint (Mission Control CRM public intake).
   Must match the deployed backend origin (see the CRM repo's
   docs/deployment/HOSTINGER-VPS-BACKEND.md). Override at runtime by setting
   window.SDG_LEADS_ENDPOINT before this script loads. */
var SDG_LEADS_ENDPOINT = (typeof window !== 'undefined' && window.SDG_LEADS_ENDPOINT) ||
  'https://api.thesdgroup.co/api/v1/public/leads';

/* Keller Williams consumer app search URL (live MLS listings + KW-native lead
   capture). Scoped by map viewport to the Bergen County boundary, and served
   from Sarah's branded subdomain so the search is attributed to her.
   Override at runtime via window.SDG_KW_SEARCH_URL. */
var SDG_KW_SEARCH_URL = (typeof window !== 'undefined' && window.SDG_KW_SEARCH_URL) ||
  'https://sdejesus.kw.com/search/1335153741173760?viewport=41.13447%2C-73.89363%2C40.76203%2C-74.27248';

/* Safety net if the search URL is ever cleared/misconfigured: fall back to
   Sarah's live KW agent site rather than a dead host. */
var SDG_KW_FALLBACK_URL = 'https://kw.com/agent/sarah-de-jesus/2000142585';
function sdgResolveKwUrl(){
  return /^https?:\/\//.test(SDG_KW_SEARCH_URL) &&
    SDG_KW_SEARCH_URL.indexOf('KW_CONSUMER_APP_URL') === -1
    ? SDG_KW_SEARCH_URL : SDG_KW_FALLBACK_URL;
}

window.addEventListener('load', init);

function init(){
  var hasGSAP = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

  /* ---------- LANGUAGE TOGGLE ---------- */
  var langButtons = document.querySelectorAll('.lang button');

  function applyLang(lang){
    document.documentElement.lang = lang;
    try { localStorage.setItem('sdg-lang', lang); } catch(e){}
    langButtons.forEach(function(b){
      b.setAttribute('aria-pressed', b.dataset.lang === lang ? 'true' : 'false');
    });
    // <title>
    var titleEl = document.querySelector('title');
    if (titleEl) {
      var tAttr = titleEl.getAttribute('data-' + lang);
      if (tAttr) titleEl.textContent = tAttr;
    }
    // Every bilingual element
    document.querySelectorAll('[data-en][data-es]').forEach(function(el){
      var txt = el.getAttribute('data-' + lang);
      if (txt != null) el.textContent = txt;
    });
    // Placeholders
    document.querySelectorAll('[data-en-placeholder]').forEach(function(el){
      el.placeholder = el.getAttribute('data-' + lang + '-placeholder') || el.placeholder;
    });
    // Mission text re-split if present
    if (typeof splitMission === 'function') splitMission();
    if (hasGSAP) ScrollTrigger.refresh();
  }

  var initial;
  // A link ending in ?lang=es or ?lang=en wins. Search engines are given these
  // addresses for every page, so they have to open in that language.
  var asked = /[?&]lang=(en|es)(?:&|$)/.exec(window.location.search);
  if (asked) initial = asked[1];
  if (!initial) try { initial = localStorage.getItem('sdg-lang'); } catch(e){}
  if (!initial) initial = (navigator.language && navigator.language.toLowerCase().indexOf('es') === 0) ? 'es' : 'en';
  applyLang(initial);
  langButtons.forEach(function(b){
    b.addEventListener('click', function(){ applyLang(b.dataset.lang); });
  });

  /* ---------- NAV SCROLLED ---------- */
  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function(){
      if (window.scrollY > 80) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- MOBILE NAV ---------- */
  var burger = document.getElementById('navBurger');
  var overlay = document.getElementById('navOverlay');
  var navClose = document.getElementById('navClose');
  if (burger && overlay && navClose) {
    var openNav = function(){ overlay.classList.add('open'); burger.setAttribute('aria-expanded','true'); };
    var closeNav = function(){ overlay.classList.remove('open'); burger.setAttribute('aria-expanded','false'); };
    burger.addEventListener('click', openNav);
    navClose.addEventListener('click', closeNav);
    overlay.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', closeNav); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeNav(); });
  }

  /* ---------- HERO CANVAS FRAME-SCRUB ---------- */
  var canvas = document.getElementById('hero-canvas');
  var fallback = document.getElementById('hero-fallback');
  if (canvas && fallback) {
    var FRAME_COUNT = 121;
    var framePath = function(i){ return '/assets/frames/frame_' + String(i).padStart(4,'0') + '.jpg'; };

    var probeFrame1 = new Image();
    probeFrame1.onload = function(){
      canvas.style.display = 'block';
      fallback.style.display = 'none';
      var ctx = canvas.getContext('2d');
      var frames = new Array(FRAME_COUNT);
      frames[0] = probeFrame1;

      var resize = function(){
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;
        ctx.setTransform(dpr,0,0,dpr,0,0);
        draw(state.i);
      };
      var drawImage = function(img){
        var cw = window.innerWidth, ch = window.innerHeight;
        var ir = img.width / img.height, cr = cw / ch;
        var w,h,x,y;
        if (ir > cr){ h = ch; w = ch * ir; x = (cw - w)/2; y = 0; }
        else        { w = cw; h = cw / ir; x = 0; y = (ch - h)/2; }
        ctx.clearRect(0,0,cw,ch);
        ctx.drawImage(img, x, y, w, h);
      };
      var state = { i: 0 };
      var draw = function(i){
        var img = frames[Math.max(0, Math.min(FRAME_COUNT-1, Math.floor(i)))];
        if (img && img.complete) drawImage(img);
      };
      resize();
      window.addEventListener('resize', resize);

      for (var i = 1; i < FRAME_COUNT; i++){
        var img = new Image();
        img.src = framePath(i+1);
        frames[i] = img;
      }

      if (hasGSAP){
        gsap.to(state, {
          i: FRAME_COUNT - 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '#hero',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.5,
            onUpdate: function(){ draw(state.i); }
          }
        });
      }
    };
    probeFrame1.onerror = function(){
      canvas.style.display = 'none';
      fallback.style.display = 'block';
    };
    probeFrame1.src = framePath(1);
  }

  /* ---------- HERO CONTENT ENTRANCE ---------- */
  if (hasGSAP && document.getElementById('hero')){
    // immediateRender:false so CSS-default (visible) paints first; if RAF stalls, content stays visible
    gsap.fromTo('.hero-eyebrow', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.2, ease: 'power2.out', delay: 0.2, immediateRender: false });
    gsap.fromTo('.hero-title',   { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 1.4, ease: 'power3.out', delay: 0.35, immediateRender: false });
    gsap.fromTo('.hero-sub',     { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1.2, ease: 'power2.out', delay: 0.6, immediateRender: false });
    gsap.fromTo('.hero-ctas',    { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.2, ease: 'power2.out', delay: 0.8, immediateRender: false });
    // Scroll fade-out: explicit fromTo + immediateRender:false so the start state isn't
    // force-rendered at setup (which was leaving opacity stuck at 0 in some cases)
    gsap.fromTo('.hero-content',
      { opacity: 1, y: 0 },
      {
        opacity: 0, y: -40, ease: 'none', immediateRender: false,
        scrollTrigger: { trigger: '#hero', start: 'top top', end: '60% top', scrub: true }
      }
    );
  }

  /* ---------- HERO-LIGHT (sub-pages) entrance ---------- */
  if (hasGSAP && document.querySelector('.hero-light')){
    gsap.fromTo('.hero-light__eyebrow', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power2.out', delay: 0.2, immediateRender: false });
    gsap.fromTo('.hero-light h1',       { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1.3, ease: 'power3.out', delay: 0.3, immediateRender: false });
    gsap.fromTo('.hero-light__sub',     { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.2, ease: 'power2.out', delay: 0.55, immediateRender: false });
  }

  /* ---------- MARQUEE ---------- */
  var marquees = document.querySelectorAll('.marquee__track');
  if (marquees.length){
    var marqueeState = [];
    marquees.forEach(function(tr){
      marqueeState.push({ el: tr, x: 0, dir: +tr.dataset.marqueeDir || 1, base: 30 });
    });
    var lastY = window.scrollY, velocity = 0;
    var tick = function(){
      var y = window.scrollY;
      velocity = velocity * 0.88 + (y - lastY) * 0.12;
      lastY = y;
      marqueeState.forEach(function(m){
        var speed = m.base + Math.min(80, Math.abs(velocity) * 4);
        m.x -= (speed / 60) * m.dir;
        var w = m.el.scrollWidth / 3;
        if (m.x <= -w) m.x += w;
        if (m.x >= 0)  m.x -= w;
        m.el.style.transform = 'translate3d(' + m.x + 'px, 0, 0)';
      });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- MISSION TEXT MASK ---------- */
  var missionEl = document.getElementById('missionText');
  function splitMission(){
    if (!missionEl) return;
    var lang = document.documentElement.lang;
    var raw = missionEl.getAttribute('data-' + lang) || missionEl.textContent;
    missionEl.innerHTML = raw.split(/(\s+)/).map(function(chunk){
      if (/^\s+$/.test(chunk)) return chunk;
      return '<span class="w">' + chunk + '</span>';
    }).join('');
    if (hasGSAP){
      ScrollTrigger.getAll().forEach(function(t){ if (t.vars && t.vars.id === 'mission') t.kill(); });
      var words = missionEl.querySelectorAll('.w');
      ScrollTrigger.create({
        id: 'mission',
        trigger: '#mission',
        start: 'top 75%',
        end: 'bottom 60%',
        scrub: 0.6,
        onUpdate: function(self){
          var p = self.progress;
          words.forEach(function(w, i){
            var t = i / (words.length - 1);
            if (p >= t) w.classList.add('lit');
            else w.classList.remove('lit','gold');
            if (p >= t && p - t < 0.08) w.classList.add('gold');
            else w.classList.remove('gold');
          });
        }
      });
    }
  }
  window.splitMission = splitMission; // expose for applyLang
  splitMission();

  /* ---------- METHOD STICKY STACK ---------- */
  var steps = document.querySelectorAll('.method__step');
  var stepN = document.getElementById('stepN');
  var stepT = document.getElementById('stepT');
  var rail  = document.querySelector('.method__rail-progress');
  if (steps.length && stepN && stepT && rail) {
    if (hasGSAP){
      steps.forEach(function(s, i){
        ScrollTrigger.create({
          trigger: s,
          start: 'top 70%',
          end: 'bottom 40%',
          onEnter: function(){ setStep(i); },
          onEnterBack: function(){ setStep(i); }
        });
      });
    }
    var setStep = function(i){
      steps.forEach(function(s, j){ s.classList.toggle('active', j === i); });
      stepN.textContent = String(i+1).padStart(2,'0');
      var title = steps[i].querySelector('.method__step-title');
      var lang = document.documentElement.lang;
      stepT.textContent = title.getAttribute('data-' + lang) || title.textContent;
      rail.style.setProperty('--p', (i+1) / steps.length);
    };
    setStep(0);
  }

  /* ---------- NEIGHBORHOOD PARALLAX ZOOM ---------- */
  if (hasGSAP){
    document.querySelectorAll('.nbh__tile').forEach(function(tile){
      var bg = tile.querySelector('.nbh__tile-bg');
      if (!bg) return;
      gsap.to(bg, {
        yPercent: -8,
        ease: 'none',
        scrollTrigger: { trigger: tile, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
    if (document.querySelector('.nbh__grid')){
      gsap.fromTo('.nbh__tile',
        { opacity: 0, y: 40 },
        {
          opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.08,
          immediateRender: false,
          scrollTrigger: { trigger: '.nbh__grid', start: 'top 85%' }
        }
      );
    }
  }

  /* ---------- TESTIMONIALS ACCORDION ---------- */
  document.querySelectorAll('.test__item').forEach(function(item){
    var btn = item.querySelector('.test__btn');
    if (!btn) return;
    btn.addEventListener('click', function(){
      var open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open){
        document.querySelectorAll('.test__item').forEach(function(o){
          if (o !== item){
            o.classList.remove('open');
            var ob = o.querySelector('.test__btn');
            if (ob) ob.setAttribute('aria-expanded','false');
          }
        });
      }
    });
  });

  /* ---------- SECTION FADE-INS ---------- */
  if (hasGSAP){
    [
      '#about .about__body > *',
      '.method__intro > *',
      '.nbh__head > *',
      '.test__head > *',
      '.contact__head > *',
      '#newsletter .news__wrap > *',
      '.about__portrait',
      '.teaser__head > *',
      '.teaser__portrait',
      '.teaser__preview-row'
    ].forEach(function(sel){
      if (document.querySelector(sel)){
        gsap.fromTo(sel,
          { opacity: 0, y: 24 },
          {
            opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.08,
            immediateRender: false,
            scrollTrigger: { trigger: sel, start: 'top 85%' }
          }
        );
      }
    });
  }

  /* ---------- FORMS ---------- */
  function isEs(){ return document.documentElement.lang === 'es'; }

  function setStatus(form, message, kind){
    var el = form.querySelector('.form-status');
    if (!el){
      el = document.createElement('p');
      el.className = 'form-status';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      form.appendChild(el);
    }
    el.textContent = message;
    el.setAttribute('data-kind', kind || 'info');
    el.hidden = false;
  }

  /* Reads the "how did you find me" answer off a form. The visitor's own
     answer is the most accurate attribution input at this scale, and it is
     the one that disagrees with the tracking in the interesting cases: the
     click came from a search ad, but they came because a neighbour said so.
     The label is read from data-en so the CRM gets one consistent wording
     whichever language the visitor filled the form in. */
  function heardFrom(form){
    var out = {};
    if (!form) return out;
    var sel = form.querySelector('[name="heard"]');
    if (!sel) return out;
    var slug = (sel.value || '').trim();
    if (!slug) return out;
    var label = slug;
    try {
      var opt = sel.options[sel.selectedIndex];
      label = (opt && (opt.getAttribute('data-en') || opt.textContent) || slug).trim();
    } catch (e) {}
    if (slug === 'other'){
      var other = form.querySelector('[name="heard_other"]');
      var txt = other ? (other.value || '').trim() : '';
      if (txt) label = txt;
    }
    out.heard = slug;
    out.heard_label = label.slice(0, 120);
    return out;
  }

  /* ---------- PERMISSION TO CALL OR TEXT ----------
     The checkbox next to a phone field. If a number was given, the lead carries
     a record of the answer: yes or no, the exact words shown, their version,
     the page, and the time. Change CONSENT_VERSION whenever the wording in the
     three forms changes. No number given means there is nothing to record. */
  var CONSENT_VERSION = '2026-12-28';
  function phoneConsent(form){
    var phone = ((form.querySelector('[name="phone"]') || {}).value || '').trim();
    var box = form.querySelector('[name="phone_consent"]');
    if (!phone || !box) return null;
    var label = form.querySelector('[data-consent-text]');
    return {
      yes: !!box.checked,
      phone: phone.slice(0, 40),
      text: label ? label.textContent.trim() : '',
      lang: isEs() ? 'ES' : 'EN',
      page: location.pathname,
      at: new Date().toISOString()
    };
  }
  function consentRecord(c){
    if (!c) return '';
    var out = ['[ permission to call or text ]'];
    if (c.yes){
      out.push('YES, box ticked for ' + c.phone);
      out.push('When: ' + c.at + ' on ' + c.page + ' (' + c.lang + ', wording ' + CONSENT_VERSION + ')');
      out.push('Wording shown: ' + c.text);
    } else {
      out.push('NO, box left empty for ' + c.phone + '. Answer their request, but no marketing calls or texts.');
      out.push('When: ' + c.at + ' on ' + c.page + ' (' + c.lang + ', wording ' + CONSENT_VERSION + ')');
    }
    return '\n\n' + out.join('\n');
  }

  /* Every lead form funnels through here, so campaign attribution is attached
     in one place. analytics.js remembers which campaign first brought this
     person to the site and which one brought them back the day they filled
     the form in, which is what lets a lead be traced to the email or the
     postcard that produced it weeks later.

     IMPORTANT: the CRM's public lead API accepts exactly eight fields
     (name, email, phone, preferred_language, interest, message, source,
     company) and SILENTLY DROPS anything else. A nested attribution object
     posts fine, returns 200, and then vanishes. So both the campaign and
     the visitor's own answer are folded into source and message, which are
     fields the API keeps. Any other key is stripped here on purpose rather
     than left to disappear server side where nobody would notice.

     source carries short tags because that is the column that sorts and
     filters in a CRM list view. message carries the detail. Both stay off
     an ordinary organic lead that has nothing to report. */
  function submitLead(payload){
    var body = {};
    var k;
    for (k in payload){ if (Object.prototype.hasOwnProperty.call(payload, k)) body[k] = payload[k]; }

    /* Not API fields. Pull them off the body before anything can post them. */
    var heard = body.heard;
    var heardLabel = body.heard_label;
    var consent = body.phone_consent;
    delete body.heard;
    delete body.heard_label;
    delete body.phone_consent;

    /* Read attribution in its own try so a failure here cannot also throw
       away the self-reported answer, which does not depend on it. */
    var a = null;
    try { if (typeof window.sdgAttribution === 'function') a = window.sdgAttribution(); } catch (e) {}

    /* The permission record is built first and on its own, so nothing that goes
       wrong with attribution can cost her the proof of who agreed to what. */
    var tail = consentRecord(consent);

    try {
      /* Only annotate the campaign when the visit actually came from
         somewhere. A direct visit has nothing to say, and stamping every
         ordinary lead with "direct/none" would add noise to the field she
         reads. The self-reported answer is kept whatever the channel. */
      var meaningful = a && (a.first_campaign ||
        (a.first_medium && a.first_medium !== 'none' && a.first_medium !== 'direct'));
      var chan = a ? [a.first_source, a.first_medium].filter(Boolean).join('/') : '';

      var parts = [body.source || 'site'];
      if (heard) parts.push('said:' + heard);
      if (meaningful){
        if (a.first_campaign) parts.push(a.first_campaign);
        if (chan && chan !== a.first_campaign) parts.push(chan);
      }
      if (parts.length > 1) body.source = parts.join(' \u00b7 ').slice(0, 200);

      var lines = [];
      if (heardLabel) lines.push('They said: ' + heardLabel);
      if (meaningful){
        if (a.first_campaign) lines.push('Campaign: ' + a.first_campaign);
        lines.push('Channel: ' + (chan || 'direct'));
        if (a.first_content) lines.push('Variant: ' + a.first_content);
        if (a.first_seen){
          lines.push('First visit: ' + a.first_seen.slice(0, 10) +
                     ', landed on ' + (a.first_landing || '/'));
        }
        if (a.last_campaign && a.last_campaign !== a.first_campaign){
          lines.push('Came back via: ' + a.last_campaign);
        }
      }
      if (lines.length && a) lines.push('Submitted from: ' + a.page + ' (' + String(a.lang || 'en').toUpperCase() + ')');
      if (lines.length) tail += '\n\n[ where this lead came from ]\n' + lines.join('\n');
    } catch (e) {}

    /* The API refuses a message over 4000 characters or a phone over 40, and the
       visitor would only see an error. Trim their own text to fit, never the
       record that follows it. */
    if (body.phone) body.phone = String(body.phone).trim().slice(0, 40);
    if (tail || body.message){
      tail = tail.slice(0, 2500);
      var msg = (body.message == null ? '' : String(body.message)).slice(0, 4000 - tail.length);
      body.message = (msg + tail).replace(/^\s+/, '');
    }

    return fetch(SDG_LEADS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function(res){
      if (!res.ok) throw new Error('HTTP ' + res.status);
      try {
        if (typeof window.sdgTrack === 'function'){
          window.sdgTrack('generate_lead', {
            form_source: (payload && payload.source) || 'unknown',
            interest: (payload && payload.interest) || '',
            page: location.pathname
          });
        }
      } catch (e) {}
      return res;
    });
  }

  var contactForm = document.getElementById('contactForm');
  if (contactForm){
    contactForm.addEventListener('submit', function(e){
      e.preventDefault();
      var form = e.target;
      var btn = form.querySelector('button[type="submit"]');
      var name = (form.querySelector('[name="name"]') || {}).value || '';
      var email = (form.querySelector('[name="email"]') || {}).value || '';
      if (!name.trim() || !email.trim()){
        setStatus(form, isEs() ? 'Por favor completa tu nombre y correo.' : 'Please add your name and email.', 'error');
        return;
      }
      var original = btn.textContent;
      btn.disabled = true;
      btn.textContent = isEs() ? 'Enviando…' : 'Sending…';
      var hf = heardFrom(form);
      submitLead({
        name: name,
        email: email,
        phone: (form.querySelector('[name="phone"]') || {}).value || null,
        preferred_language: (form.querySelector('[name="language"]') || {}).value || null,
        interest: (form.querySelector('[name="interest"]') || {}).value || null,
        message: (form.querySelector('[name="message"]') || {}).value || null,
        source: 'contact-form',
        phone_consent: phoneConsent(form),
        heard: hf.heard,
        heard_label: hf.heard_label,
        company: (form.querySelector('[name="company"]') || {}).value || null
      }).then(function(){
        setStatus(form, isEs() ? 'Gracias · te respondo pronto.' : "Thank you · I'll be in touch.", 'success');
        btn.textContent = isEs() ? 'Enviado' : 'Sent';
        form.querySelectorAll('input, textarea, select').forEach(function(el){ el.disabled = true; });
      }).catch(function(){
        btn.disabled = false;
        btn.textContent = original;
        setStatus(form, isEs()
          ? 'No se pudo enviar. Intenta de nuevo o llama al (201) 314-5696.'
          : "Couldn't send. Please try again or call (201) 314-5696.", 'error');
      });
    });
  }

  /* ---------- KW links: any .js-kw-link opens the KW consumer app ----------
     An explicit data-kw-url wins (per-town for-sale search that carries the
     town's KW place ID, so it lands scoped to that town); otherwise fall back
     to the county-wide search. */
  var kwLinks = document.querySelectorAll('.js-kw-link');
  if (kwLinks.length){
    var kwBase = sdgResolveKwUrl();
    kwLinks.forEach(function(a){
      var explicit = a.getAttribute('data-kw-url');
      a.setAttribute('href', explicit || kwBase);
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
      a.addEventListener('click', function(){
        try {
          if (typeof window.sdgTrack === 'function'){
            window.sdgTrack('kw_search_click', {
              scoped: this.getAttribute('data-kw-url') ? 'town' : 'county',
              label: (this.textContent || '').trim().slice(0, 60),
              page: location.pathname
            });
          }
        } catch (e) {}
      });
    });
  }

  /* ---------- HOME SEARCH: launch KW consumer app ---------- */
  function openKwSearch(query){
    var url = sdgResolveKwUrl();
    /* Only append a text query when the configured URL has no query string of
       its own. Sarah's KW app is scoped by a map viewport (?viewport=...), so
       we open it untouched rather than tack on a param KW would ignore. */
    if (query && url.indexOf('?') === -1){
      url += '?q=' + encodeURIComponent(query);
    }
    window.open(url, '_blank', 'noopener');
  }
  var searchLaunch = document.getElementById('searchLaunch');
  if (searchLaunch){
    searchLaunch.addEventListener('submit', function(e){
      e.preventDefault();
      var q = (e.target.querySelector('[name="query"]') || {}).value || '';
      openKwSearch(q.trim());
    });
  }
  var kwLaunch = document.getElementById('kwLaunch');
  if (kwLaunch){
    kwLaunch.setAttribute('href', sdgResolveKwUrl());
    kwLaunch.setAttribute('target', '_blank');
    kwLaunch.addEventListener('click', function(e){
      e.preventDefault();
      openKwSearch('');
    });
  }

  /* ---------- HOME SEARCH: Bergen County map (Leaflet) ---------- */
  var mapEl = document.getElementById('hs-map');
  if (mapEl && typeof L !== 'undefined'){
    var TOWNS = [
      { name: 'Ridgewood',      lat: 40.9793, lng: -74.1165 },
      { name: 'Wyckoff',        lat: 40.9976, lng: -74.1730 },
      { name: 'Ho-Ho-Kus',      lat: 40.9987, lng: -74.1010 },
      { name: 'Glen Rock',      lat: 40.9629, lng: -74.1332 },
      { name: 'Midland Park',   lat: 40.9915, lng: -74.1424 },
      { name: 'Franklin Lakes', lat: 41.0165, lng: -74.2060 }
    ];
    var map = L.map(mapEl, { scrollWheelZoom: false, attributionControl: true })
      .setView([40.995, -74.155], 12);
    /* OpenStreetMap's own tiles: no key needed, the credit has to stay visible.
       CARTO, used before, began printing "API KEY REQUIRED" across the map. */
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
    }).addTo(map);
    TOWNS.forEach(function(t){
      var m = L.circleMarker([t.lat, t.lng], {
        radius: 9, color: '#141414', weight: 1.5,
        fillColor: '#B59766', fillOpacity: 1
      }).addTo(map);
      m.bindPopup('<strong>' + t.name + '</strong><br><a href="/neighborhoods/">' +
        (isEs() ? 'Ver el barrio →' : 'Explore neighborhood →') + '</a>');
      m.bindTooltip(t.name, { permanent: false, direction: 'top' });
    });
    map.on('click', function(){ /* no-op; markers handle interaction */ });
  }

  /* ---------- HOME SEARCH: curated shortlist lead form ---------- */
  var searchForm = document.getElementById('searchForm');
  if (searchForm){
    searchForm.addEventListener('submit', function(e){
      e.preventDefault();
      var form = e.target;
      var btn = form.querySelector('button[type="submit"]');
      var name = (form.querySelector('[name="name"]') || {}).value || '';
      var email = (form.querySelector('[name="email"]') || {}).value || '';
      if (!name.trim() || !email.trim()){
        setStatus(form, isEs() ? 'Por favor completa tu nombre y correo.' : 'Please add your name and email.', 'error');
        return;
      }
      var original = btn.textContent;
      btn.disabled = true;
      btn.textContent = isEs() ? 'Enviando…' : 'Sending…';
      var hf = heardFrom(form);
      submitLead({
        name: name,
        email: email,
        phone: (form.querySelector('[name="phone"]') || {}).value || null,
        preferred_language: (form.querySelector('[name="language"]') || {}).value || null,
        interest: 'Home search',
        message: (form.querySelector('[name="message"]') || {}).value || null,
        source: 'home-search',
        phone_consent: phoneConsent(form),
        heard: hf.heard,
        heard_label: hf.heard_label,
        company: (form.querySelector('[name="company"]') || {}).value || null
      }).then(function(){
        setStatus(form, isEs() ? 'Gracias · Sarah te preparará una lista pronto.' : "Thank you · Sarah will build your shortlist soon.", 'success');
        btn.textContent = isEs() ? 'Enviado' : 'Sent';
        form.querySelectorAll('input, textarea, select').forEach(function(el){ el.disabled = true; });
      }).catch(function(){
        btn.disabled = false;
        btn.textContent = original;
        setStatus(form, isEs()
          ? 'No se pudo enviar. Intenta de nuevo o llama al (201) 314-5696.'
          : "Couldn't send. Please try again or call (201) 314-5696.", 'error');
      });
    });
  }

  /* ---------- HOME EVALUATION: valuation request ---------- */
  var evalForm = document.getElementById('evalForm');
  if (evalForm){
    evalForm.addEventListener('submit', function(e){
      e.preventDefault();
      var form = e.target;
      var btn = form.querySelector('button[type="submit"]');
      var name = (form.querySelector('[name="name"]') || {}).value || '';
      var email = (form.querySelector('[name="email"]') || {}).value || '';
      var address = (form.querySelector('[name="address"]') || {}).value || '';
      if (!name.trim() || !email.trim() || !address.trim()){
        setStatus(form, isEs() ? 'Completa la dirección, tu nombre y tu correo.' : 'Please add the address, your name, and email.', 'error');
        return;
      }
      var original = btn.textContent;
      btn.disabled = true;
      btn.textContent = isEs() ? 'Enviando…' : 'Sending…';
      var hf = heardFrom(form);
      submitLead({
        name: name,
        email: email,
        phone: (form.querySelector('[name="phone"]') || {}).value || null,
        preferred_language: (form.querySelector('[name="language"]') || {}).value || null,
        interest: 'Home valuation',
        message: (isEs() ? 'Solicitud de valuación para: ' : 'Home valuation request for: ') + address.trim(),
        source: 'home-evaluation',
        phone_consent: phoneConsent(form),
        heard: hf.heard,
        heard_label: hf.heard_label,
        company: (form.querySelector('[name="company"]') || {}).value || null
      }).then(function(){
        setStatus(form, isEs() ? 'Gracias · Sarah preparará tu evaluación y te contactará.' : "Thank you · Sarah will prepare your valuation and reach out.", 'success');
        btn.textContent = isEs() ? 'Enviado' : 'Sent';
        form.querySelectorAll('input, textarea, select').forEach(function(el){ el.disabled = true; });
      }).catch(function(){
        btn.disabled = false;
        btn.textContent = original;
        setStatus(form, isEs()
          ? 'No se pudo enviar. Intenta de nuevo o llama al (201) 314-5696.'
          : "Couldn't send. Please try again or call (201) 314-5696.", 'error');
      });
    });
  }

  var newsForm = document.getElementById('newsForm');
  if (newsForm){
    newsForm.addEventListener('submit', function(e){
      e.preventDefault();
      var form = e.target;
      var btn = form.querySelector('button');
      var input = form.querySelector('input[type="email"], input[name="email"]');
      var email = (input || {}).value || '';
      if (!email.trim()){
        setStatus(form, isEs() ? 'Ingresa tu correo.' : 'Please enter your email.', 'error');
        return;
      }
      var original = btn.textContent;
      btn.disabled = true;
      btn.textContent = isEs() ? 'Enviando…' : 'Sending…';
      submitLead({
        name: 'Newsletter subscriber',
        email: email,
        preferred_language: document.documentElement.lang || null,
        interest: 'Newsletter',
        source: 'newsletter',
        company: (form.querySelector('[name="company"]') || {}).value || null
      }).then(function(){
        form.classList.add('done');
        btn.textContent = isEs() ? 'Suscrito · Gracias' : 'Subscribed · Thank you';
        if (input) input.disabled = true;
        setStatus(form, isEs() ? 'Estás en la lista. Sin spam, nunca.' : "You're on the list. No spam, ever.", 'success');
      }).catch(function(){
        btn.disabled = false;
        btn.textContent = original;
        setStatus(form, isEs() ? 'No se pudo suscribir. Intenta de nuevo.' : "Couldn't subscribe. Please try again.", 'error');
      });
    });
  }

  /* ---------- "HOW DID YOU FIND ME" FREE TEXT ---------- */
  document.querySelectorAll('select[name="heard"]').forEach(function(sel){
    var form = sel.form || sel.closest('form');
    if (!form) return;
    var wrap = form.querySelector('[data-heard-other]');
    if (!wrap) return;
    function sync(){
      var on = sel.value === 'other';
      wrap.hidden = !on;
      if (!on){
        var i = wrap.querySelector('input');
        if (i) i.value = '';
      }
    }
    sel.addEventListener('change', sync);
    sync();
  });

  /* ---------- SMOOTH SCROLL (in-page anchors only) ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click', function(e){
      var id = a.getAttribute('href');
      if (id && id.length > 1){
        var t = document.querySelector(id);
        if (t){ e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      }
    });
  });
}
