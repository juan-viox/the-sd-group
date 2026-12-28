/* =========================================================
   The SD Group · Shared partials
   Injects lang toggle, nav, footer, and voice widget into
   [data-partial="..."] placeholders on every page.
   Must run BEFORE site.js (site.js queries these elements).
   ========================================================= */
(function(){
  'use strict';

  // ---- helper: where are we? ----
  var path = location.pathname.replace(/\/index\.html$/, '/');
  if (!path.endsWith('/')) path = path + '/';

  var NAV_LINKS = [
    { href: '/',               key: 'home',          en: 'Home',          es: 'Inicio' },
    { href: '/about/',         key: 'about',         en: 'About',         es: 'Sobre mí' },
    { href: '/method/',          key: 'method',        en: 'Our Process',     es: 'Nuestro Proceso' },
    { href: '/neighborhoods/',   key: 'neighborhoods', en: 'Neighborhoods',   es: 'Barrios' },
    { href: '/home-search/',     key: 'home-search',   en: 'Home Search',     es: 'Buscar Casa' },
    { href: '/home-evaluation/', key: 'home-eval',     en: 'Home Evaluation', es: 'Evaluación' },
    { href: '/contact/',         key: 'contact',       en: 'Contact',         es: 'Contacto' }
  ];

  function isCurrent(href){
    // Exact match for home; prefix match for subpages
    if (href === '/') return path === '/';
    return path.indexOf(href) === 0;
  }

  // ---- LANG TOGGLE ----
  var langHTML =
    '<div class="lang" role="group" aria-label="Language selector">' +
      '<button type="button" data-lang="en" aria-pressed="true">EN</button>' +
      '<button type="button" data-lang="es" aria-pressed="false">ES</button>' +
    '</div>';

  // ---- NAV ----
  var navLinksHTML = NAV_LINKS.map(function(l){
    var cur = isCurrent(l.href) ? ' aria-current="page"' : '';
    return '<li><a href="' + l.href + '"' + cur +
      ' data-en="' + l.en + '" data-es="' + l.es + '">' + l.en + '</a></li>';
  }).join('');

  var overlayLinksHTML = NAV_LINKS.map(function(l){
    return '<li><a href="' + l.href + '"' +
      ' data-en="' + l.en + '" data-es="' + l.es + '">' + l.en + '</a></li>';
  }).join('');

  var navHTML =
    '<nav class="nav" aria-label="Primary">' +
      '<a class="nav__brand" href="/" aria-label="The SD Group home">' +
        '<img class="nav__brand-logo" src="/assets/logo-mark-white.png" alt="The SD Group" />' +
      '</a>' +
      '<ul class="nav__links" role="list">' + navLinksHTML + '</ul>' +
      '<button class="nav__burger" id="navBurger" aria-label="Open menu" aria-expanded="false" aria-controls="navOverlay">' +
        '<span></span><span></span><span></span>' +
      '</button>' +
    '</nav>' +
    '<div class="nav-overlay" id="navOverlay" role="dialog" aria-modal="true" aria-label="Menu">' +
      '<button class="nav-overlay__close" aria-label="Close menu" id="navClose">' +
        '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M2 2L20 20M20 2L2 20" stroke="currentColor" stroke-width="1.2" fill="none"/></svg>' +
      '</button>' +
      '<ul>' + overlayLinksHTML + '</ul>' +
    '</div>';

  // ---- FOOTER ----
  var footerHTML =
    '<footer aria-label="Footer">' +
      '<div class="foot__wrap">' +
        '<div class="foot__top">' +
          '<div class="foot__brand">' +
            '<img class="foot__logo" src="/assets/logo-white-clean.png" alt="The SD Group · The Sarah Dee Group" width="320" height="213" loading="lazy" />' +
            '<a class="foot__kw" href="https://kw.com/agent/sarah-de-jesus/2000142585" target="_blank" rel="noopener" aria-label="Keller Williams Village Square Realty">' +
              '<img class="foot__kw-img" src="/assets/kw-village-square-realty.png?v=20261227" alt="Keller Williams Village Square Realty" width="309" height="112" loading="lazy" />' +
            '</a>' +
            '<p class="foot__agent" data-en="Sarah De Jesus · NJ REALTOR®" data-es="Sarah De Jesus · REALTOR® en NJ">Sarah De Jesus &middot; NJ REALTOR&reg;</p>' +
            '<p class="foot__tag" data-en="Thoughtful guidance for buyers, sellers, and investors across Bergen County. Bilingual by default." data-es="Orientación cuidadosa para compradores, vendedores e inversionistas en todo el Condado de Bergen. Bilingüe por defecto.">Thoughtful guidance for buyers, sellers, and investors across Bergen County. Bilingual by default.</p>' +
            '<div class="foot__badges" role="group" aria-label="Equal Housing Opportunity and REALTOR®">' +
              '<span class="foot__badge">' +
                '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">' +
                  '<path d="M7 22 L24 8 L41 22" />' +
                  '<path d="M11 20 V40 H37 V20" />' +
                  '<rect x="18" y="25" width="12" height="3" fill="currentColor" stroke="none" />' +
                  '<rect x="18" y="31" width="12" height="3" fill="currentColor" stroke="none" />' +
                '</svg>' +
                '<span class="foot__badge-label" data-en="Equal Housing Opportunity" data-es="Igualdad de Oportunidades de Vivienda">Equal Housing Opportunity</span>' +
              '</span>' +
              '<span class="foot__badge">' +
                '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">' +
                  '<rect x="5" y="5" width="38" height="38" stroke="currentColor" stroke-width="2" />' +
                  '<text x="24" y="35" text-anchor="middle" font-family="var(--ff-display), serif" font-weight="600" font-size="30" fill="currentColor">R</text>' +
                '</svg>' +
                '<span class="foot__badge-label">REALTOR&reg;</span>' +
              '</span>' +
            '</div>' +
          '</div>' +
          '<div class="foot__col">' +
            '<h4 data-en="Explore" data-es="Explora">EXPLORE</h4>' +
            '<ul>' +
              '<li><a href="/about/" data-en="About Sarah" data-es="Sobre Sarah">About Sarah</a></li>' +
              '<li><a href="/method/" data-en="The SD Method" data-es="El Método SD">The SD Method</a></li>' +
              '<li><a href="/neighborhoods/" data-en="Neighborhoods" data-es="Barrios">Neighborhoods</a></li>' +
              '<li><a href="/contact/" data-en="Contact" data-es="Contacto">Contact</a></li>' +
            '</ul>' +
          '</div>' +
          '<div class="foot__col">' +
            '<h4 data-en="Contact" data-es="Contacto">CONTACT</h4>' +
            '<ul>' +
              '<li><a href="tel:+12013145696">(201) 314-5696</a></li>' +
              '<li><a href="tel:+12014454300">(201) 445-4300 <span data-en="(office)" data-es="(oficina)">(office)</span></a></li>' +
              '<li><a href="mailto:sdejesus@kw.com">sdejesus@kw.com</a></li>' +
              '<li>74 Godwin Ave, Ridgewood NJ 07450</li>' +
            '</ul>' +
            '<div class="foot__socials" style="margin-top:22px">' +
              '<a href="https://www.facebook.com/thesdgroupco" target="_blank" rel="noopener" aria-label="Facebook">' +
                '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.51 1.54-1.51H16.7V3.62c-.29-.04-1.3-.12-2.46-.12-2.43 0-4.1 1.49-4.1 4.21V9.9H7.4V13h2.74v8h3.36z"/></svg>' +
              '</a>' +
              '<a href="https://www.instagram.com/thesdgroup/" target="_blank" rel="noopener" aria-label="Instagram">' +
                '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor"/></svg>' +
              '</a>' +
              '<a href="https://www.linkedin.com/in/sarahdejesusrealtor" target="_blank" rel="noopener" aria-label="LinkedIn">' +
                '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5A2.5 2.5 0 1 1 0 3.5a2.5 2.5 0 0 1 4.98 0zM.25 8.02h4.45V22H.25V8.02zM8.02 8.02h4.27v1.9h.06c.6-1.13 2.05-2.32 4.22-2.32 4.51 0 5.34 2.97 5.34 6.83V22h-4.45v-6.18c0-1.47-.03-3.37-2.05-3.37-2.06 0-2.37 1.6-2.37 3.26V22H8.02V8.02z"/></svg>' +
              '</a>' +
              '<a href="https://kw.com/agent/sarah-de-jesus/2000142585" target="_blank" rel="noopener" aria-label="Keller Williams profile">' +
                '<span style="font-family:var(--ff-display);font-weight:500;font-size:14px">kw</span>' +
              '</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="foot__bottom">' +
          '<div>' +
            '<p>© 2026 The SD Group · <span data-en="A Keller Williams Village Square Realty brand." data-es="Una marca de Keller Williams Village Square Realty.">A Keller Williams Village Square Realty brand.</span></p>' +
            '<p style="margin-top:6px"><span data-en="Each Keller Williams® office is independently owned and operated." data-es="Cada oficina de Keller Williams® es de propiedad y operación independiente.">Each Keller Williams® office is independently owned and operated.</span></p>' +
            '<p style="margin-top:6px"><a href="/privacy/" data-en="Privacy policy" data-es="Política de privacidad">Privacy policy</a></p>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</footer>';

  // ---- VOICE ASSISTANT ----
  // Nothing from ElevenLabs loads until the visitor has read the notice and
  // agreed to it. The card below stands in for the widget until then, and the
  // yes is remembered for this browser tab only. If the assistant's settings
  // change (recording, how long transcripts are kept, the AI model provider),
  // this notice and /privacy/ have to change with them.
  var VOICE_AGENT_ID = 'agent_1201kpe46cqff3fr1bnaa6m59244';
  var VOICE_OK_KEY = 'sdg-voice-ok';
  var voiceHTML =
    '<div class="vg" id="voiceGate">' +
      '<div class="vg__card" data-vg="start">' +
        '<div class="vg__head"><span class="vg__orb" aria-hidden="true"></span>' +
          '<span data-en="Talk to the SD Group AI concierge" data-es="Habla con el concierge de IA de The SD Group">Talk to the SD Group AI concierge</span></div>' +
        '<button type="button" class="vg__btn" data-vg-open aria-expanded="false" aria-controls="voiceNotice" data-en="Start conversation" data-es="Iniciar conversación">Start conversation</button>' +
      '</div>' +
      '<div class="vg__card vg__card--notice" id="voiceNotice" data-vg="notice" role="dialog" aria-labelledby="voiceNoticeTitle" hidden>' +
        '<p class="vg__title" id="voiceNoticeTitle" tabindex="-1" data-en="Before you start" data-es="Antes de empezar">Before you start</p>' +
        '<p data-en="This is an AI assistant, not me. What you say or type goes to ElevenLabs, the company that runs this assistant, to its affiliates and service providers, and to the company behind the AI model." data-es="Este es un asistente de IA, no soy yo. Lo que digas o escribas llega a ElevenLabs, la empresa que opera este asistente, a sus empresas afiliadas y proveedores de servicios, y a la empresa del modelo de IA.">This is an AI assistant, not me. What you say or type goes to ElevenLabs, the company that runs this assistant, to its affiliates and service providers, and to the company behind the AI model.</p>' +
        '<p data-en="The audio is not kept. A written transcript is saved for 30 days. Please leave out health, financial, and other private details." data-es="El audio no se guarda. La transcripción escrita se guarda 30 días. Por favor, no incluyas datos de salud, financieros ni otros datos privados.">The audio is not kept. A written transcript is saved for 30 days. Please leave out health, financial, and other private details.</p>' +
        '<p><span data-en="Would you rather talk to me?" data-es="¿Prefieres hablar conmigo?">Would you rather talk to me?</span> <a href="tel:+12013145696">(201) 314-5696</a> · <a href="/privacy/#assistant" data-en="Privacy policy" data-es="Política de privacidad">Privacy policy</a></p>' +
        '<div class="vg__actions">' +
          '<button type="button" class="vg__btn" data-vg-yes data-en="Agree and continue" data-es="Aceptar y continuar">Agree and continue</button>' +
          '<button type="button" class="vg__btn vg__btn--quiet" data-vg-no data-en="No thanks" data-es="No, gracias">No thanks</button>' +
        '</div>' +
        '<p class="vg__loading" role="status" data-vg-loading hidden data-en="Connecting to the assistant." data-es="Conectando con el asistente.">Connecting to the assistant.</p>' +
        '<p class="vg__error" role="alert" data-vg-error hidden data-en="The assistant did not load. Please call or text me instead." data-es="El asistente no se cargó. Por favor, llámame o mándame un mensaje de texto.">The assistant did not load. Please call or text me instead.</p>' +
      '</div>' +
    '</div>';

  function inject(selector, html){
    var el = document.querySelector('[data-partial="' + selector + '"]');
    if (el) el.innerHTML = html;
  }

  inject('lang-toggle', langHTML);
  inject('nav', navHTML);
  inject('footer', footerHTML);
  inject('voice-widget', voiceHTML);

  // Pinned, because the notice and /privacy/ describe how this version behaves.
  var VOICE_SRC = 'https://unpkg.com/@elevenlabs/convai-widget-embed@0.35.0';
  var voiceScript = null;
  function loadVoiceScript(){
    if (!voiceScript) voiceScript = new Promise(function(ok, no){
      var s = document.createElement('script');
      s.src = VOICE_SRC;
      s.async = true;
      s.onload = ok;
      s.onerror = function(){ s.remove(); voiceScript = null; no(); };
      document.body.appendChild(s);
    });
    return voiceScript;
  }

  // Without a user-id the widget builds a lasting ID from the visitor's device
  // (a browser fingerprint), stores it and sends it to ElevenLabs. A throwaway
  // number for each page view switches that off.
  function throwawayId(){
    var n = new Uint32Array(4);
    (window.crypto || window.msCrypto).getRandomValues(n);
    return 'visit-' + Array.prototype.map.call(n, function(x){ return x.toString(36); }).join('');
  }

  var voiceHost = document.querySelector('[data-partial="voice-widget"]');
  if (voiceHost){
    var q = function(sel){ return voiceHost.querySelector(sel); };
    var gate = q('#voiceGate'), startCard = q('[data-vg="start"]'), notice = q('#voiceNotice');
    var openBtn = q('[data-vg-open]'), yesBtn = q('[data-vg-yes]');
    var loadingMsg = q('[data-vg-loading]'), errorMsg = q('[data-vg-error]');
    var attempt = 0; // goes up whenever the visitor changes their mind, so a late load is ignored

    var busy = function(on){
      yesBtn.setAttribute('aria-disabled', on ? 'true' : 'false');
      loadingMsg.hidden = !on;
    };
    var remember = function(yes){
      try { if (yes) sessionStorage.setItem(VOICE_OK_KEY, '1'); else sessionStorage.removeItem(VOICE_OK_KEY); } catch (e) {}
    };
    var show = function(open){
      attempt++;
      busy(false);
      errorMsg.hidden = true;
      startCard.hidden = open;
      notice.hidden = !open;
      openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      (open ? q('#voiceNoticeTitle') : openBtn).focus();
    };
    var connect = function(expanded){
      var mine = ++attempt;
      var fail = function(){
        if (mine !== attempt) return;
        remember(false);
        gate.hidden = false;
        if (expanded){ busy(false); errorMsg.hidden = false; errorMsg.scrollIntoView({ block: 'nearest' }); }
      };
      loadVoiceScript().then(function(){
        if (mine !== attempt) return;
        var w = document.createElement('elevenlabs-convai');
        w.setAttribute('agent-id', VOICE_AGENT_ID);
        w.setAttribute('user-id', throwawayId());
        if (expanded) w.setAttribute('default-expanded', 'true');
        voiceHost.appendChild(w);
        // The card stays until the widget has really drawn something.
        var tries = 0;
        var timer = setInterval(function(){
          var drawn = w.shadowRoot && w.shadowRoot.querySelector('button');
          if (mine !== attempt){ clearInterval(timer); w.remove(); return; }
          if (drawn){
            clearInterval(timer);
            remember(true);
            gate.remove();
            if (expanded){ w.setAttribute('tabindex', '-1'); w.focus(); }
          } else if (++tries > 40){
            clearInterval(timer);
            w.remove();
            fail();
          }
        }, 250);
      }).catch(fail);
    };

    openBtn.addEventListener('click', function(){ show(true); });
    q('[data-vg-no]').addEventListener('click', function(){ show(false); });
    yesBtn.addEventListener('click', function(){
      if (yesBtn.getAttribute('aria-disabled') === 'true') return;
      errorMsg.hidden = true;
      busy(true);
      connect(true);
    });
    document.addEventListener('keydown', function(e){
      if (e.key === 'Escape' && gate.isConnected && !notice.hidden) show(false);
    });

    var agreed = false;
    try { agreed = sessionStorage.getItem(VOICE_OK_KEY) === '1'; } catch (e) {}
    if (agreed){ gate.hidden = true; connect(false); }
  }
})();
