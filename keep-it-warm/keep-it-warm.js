/*
  Keep It Warm: a small hidden rhythm game for Simple Solutions.
  Plain JavaScript, no libraries, no network calls, no cookies, no storage.
  Open it with window.KeepItWarm.open(), close it with Esc or the X button.
*/
(function () {
  'use strict';
  if (window.KeepItWarm) return;

  var CONFIG = {
    contactUrl: '#book',        // where "Let's talk" goes; #book is the homepage "Let's talk" section
    shareUrl: '',               // empty means the current page plus #keep-it-warm
    shareTitle: 'Keep It Warm',
    shareText: 'I just played Keep It Warm, a tiny game about replying to leads before they go cold.',
    sound: true
  };
  var user = window.KeepItWarmConfig || {};
  for (var k in user) if (Object.prototype.hasOwnProperty.call(user, k)) CONFIG[k] = user[k];

  /* ---------- look ---------- */
  var C = {
    ink: '#10151C', mint: '#3EE0A6', mintDark: '#0B7A55', mintSoft: '#E6FAF2',
    cold: '#8DB4E2', coldDark: '#4F7FB8', line: 'rgba(16,21,28,0.10)'
  };
  var SANS = '"Instrument Sans", "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  var SERIF = '"Instrument Serif", Georgia, "Times New Roman", serif';

  var CSS = [
    ':host{all:initial}',
    '*{box-sizing:border-box}',
    '.kiw{position:fixed;inset:0;z-index:1;font-family:' + SANS + ';color:' + C.ink + ';touch-action:none;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;outline:none;overscroll-behavior:contain}',
    '.scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(247,248,247,.30),rgba(247,248,247,.55));opacity:0;transition:opacity .35s ease}',
    '.kiw.on .scrim{opacity:1}',
    '.panel{position:absolute;left:0;right:0;bottom:0;background:rgba(255,255,255,.72);-webkit-backdrop-filter:blur(18px) saturate(1.4);backdrop-filter:blur(18px) saturate(1.4);border-top:1px solid rgba(255,255,255,.95);box-shadow:0 -18px 50px rgba(16,21,28,.08),inset 0 1px 0 rgba(255,255,255,.9);transform:translateY(105%);transition:transform .45s cubic-bezier(.2,.8,.2,1)}',
    '.kiw.on .panel{transform:none}',
    '.panel .hint{position:absolute;left:0;right:0;top:12px;text-align:center;font-size:13px;letter-spacing:.01em;color:rgba(16,21,28,.62);padding:0 16px;pointer-events:none}',
    'canvas{position:absolute;inset:0;width:100%;height:100%;display:block}',
    '.controls{position:absolute;left:0;right:0;bottom:calc(14px + env(safe-area-inset-bottom));display:flex;justify-content:center;align-items:center;gap:22px;opacity:0;transform:translateY(20px);transition:opacity .4s ease .15s,transform .4s ease .15s}',
    '.kiw.on .controls{opacity:1;transform:none}',
    'button{font:inherit;color:inherit;border:0;margin:0;cursor:pointer;-webkit-appearance:none;appearance:none;touch-action:manipulation}',
    'button:focus-visible,a:focus-visible{outline:3px solid ' + C.mintDark + ';outline-offset:3px}',
    '.round{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.85);border:1px solid rgba(16,21,28,.10);transition:transform .12s ease,background .2s}',
    '.round:active{transform:scale(.94)}',
    '.round svg{width:20px;height:20px}',
    '.tap{width:76px;height:76px;border-radius:50%;background:' + C.mint + ';display:grid;place-items:center;transition:transform .08s ease}',
    '.tap svg{width:32px;height:32px}',
    '.tap.hit{transform:scale(.9)}',
    '.hud{position:absolute;left:calc(14px + env(safe-area-inset-left));top:calc(14px + env(safe-area-inset-top));display:flex;flex-direction:column;align-items:flex-start;gap:8px;pointer-events:none;opacity:0;transition:opacity .3s}',
    '.kiw.on .hud{opacity:1}',
    '.pill{background:rgba(255,255,255,.78);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.95);box-shadow:0 6px 20px rgba(16,21,28,.08);border-radius:999px}',
    '.score{display:inline-flex;align-items:baseline;gap:8px;padding:4px 16px 6px;font-family:' + SERIF + ';font-size:30px;line-height:1;min-width:96px}',
    '.mult{font-family:' + SANS + ';font-size:13px;font-weight:600;color:' + C.mintDark + '}',
    '.lives{display:flex;gap:6px;padding:7px 10px;width:max-content}',
    '.lives i{width:12px;height:12px;border-radius:50%;background:' + C.mint + ';box-shadow:0 0 0 2px ' + C.mintSoft + ';transition:background .3s,box-shadow .3s}',
    '.lives i.off{background:transparent;box-shadow:inset 0 0 0 2px ' + C.cold + '}',
    '.pipe{display:flex;align-items:center;gap:8px;padding:6px 12px;font-size:12px;font-weight:600;width:max-content}',
    '.pipe .segs{display:flex;gap:3px}',
    '.pipe .segs b{width:14px;height:8px;border-radius:4px;background:rgba(16,21,28,.10);transition:background .2s}',
    '.pipe .segs b.on{background:' + C.mint + '}',
    '.pipe .booked{color:' + C.mintDark + '}',
    '.top{position:absolute;right:calc(14px + env(safe-area-inset-right));top:calc(14px + env(safe-area-inset-top));display:flex;gap:10px;opacity:0;transition:opacity .3s}',
    '.kiw.on .top{opacity:1}',
    '.top .round{width:44px;height:44px}',
    '.card{position:absolute;left:50%;top:var(--card-top,40%);transform:translate(-50%,-50%);width:min(92vw,380px);max-height:calc(100% - 24px);overflow:auto;padding:22px 22px 20px;border-radius:24px;background:rgba(255,255,255,.80);-webkit-backdrop-filter:blur(20px) saturate(1.4);backdrop-filter:blur(20px) saturate(1.4);border:1px solid rgba(255,255,255,.95);box-shadow:0 24px 60px rgba(16,21,28,.14);text-align:center;touch-action:auto}',
    '.card[hidden]{display:none}',
    '.card h2{font-family:' + SERIF + ';font-weight:400;font-size:34px;line-height:1.05;margin:0 0 8px}',
    '.card h2 em{color:' + C.mintDark + '}',
    '.card p{margin:0 0 12px;font-size:15px;line-height:1.45;color:rgba(16,21,28,.78)}',
    '.card .small{font-size:13px;color:rgba(16,21,28,.58);margin-bottom:16px}',
    '.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 22px;border-radius:999px;background:' + C.mint + ';color:#07090d;font-weight:600;font-size:15px;text-decoration:none;transition:transform .12s ease,filter .2s}',
    '.btn:hover{filter:brightness(1.04)}',
    '.btn:active{transform:scale(.97)}',
    '.btn.soft{background:' + C.mintSoft + ';color:' + C.mintDark + '}',
    '.row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}',
    '.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0 16px}',
    '.stats div{background:rgba(255,255,255,.7);border:1px solid rgba(16,21,28,.06);border-radius:16px;padding:10px 6px}',
    '.stats b{display:block;font-family:' + SERIF + ';font-weight:400;font-size:28px;line-height:1.1}',
    '.stats span{font-size:12px;color:rgba(16,21,28,.6)}',
    '.cta{margin:2px 0 14px;padding:14px;border-radius:18px;background:' + C.mintSoft + '}',
    '.cta p{margin:0 0 10px;color:' + C.ink + ';font-weight:600}',
    '.panel .hint{transition:color .25s}',
    '.panel .hint.tip{color:' + C.mintDark + ';font-weight:600}',
    '.card.over{top:50%}',
    '.card .cx{position:absolute;top:10px;right:10px;width:36px;height:36px}',
    '.card .cx svg{width:16px;height:16px}',
    '.report{text-align:left;margin:0 0 14px;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.7);border:1px solid rgba(16,21,28,.06)}',
    '.report h3{margin:0 0 8px;font-size:13px;font-weight:600;letter-spacing:.02em;color:rgba(16,21,28,.6);text-transform:uppercase}',
    '.report .r{display:grid;grid-template-columns:1fr auto;align-items:center;gap:2px 10px;font-size:14px;margin:6px 0}',
    '.report .r b{font-weight:600;font-variant-numeric:tabular-nums}',
    '.report .bar{grid-column:1/3;height:6px;border-radius:3px;background:rgba(141,180,226,.35);overflow:hidden}',
    '.report .bar i{display:block;height:100%;background:' + C.mint + ';border-radius:3px}',
    '.report .note{margin:10px 0 0;font-size:13px;color:rgba(16,21,28,.62)}',
    '.insight{margin:0 0 12px;font-size:15px;line-height:1.45;color:' + C.ink + '}',
    '.toast{position:absolute;left:50%;top:calc(16px + env(safe-area-inset-top));transform:translate(-50%,-8px);padding:9px 16px;font-size:13px;font-weight:600;opacity:0;transition:opacity .25s,transform .25s;pointer-events:none;white-space:nowrap}',
    '.toast.show{opacity:1;transform:translate(-50%,0)}',
    '.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}',
    '@media (max-width:420px){.card h2{font-size:30px}.score{font-size:26px;min-width:84px}.controls{gap:18px}}',
    '@media (max-height:560px){.card{padding:16px}.card h2{font-size:26px}.card p{font-size:14px}}',
    '.kiw.lite .panel,.kiw.lite .pill,.kiw.lite .card{-webkit-backdrop-filter:none;backdrop-filter:none}',
    '.kiw.lite .panel{background:rgba(255,255,255,.94)}',
    '.kiw.lite .pill{background:rgba(255,255,255,.95)}',
    '.kiw.lite .card{background:rgba(255,255,255,.97)}',
    '@media (prefers-reduced-motion:reduce){.panel,.controls,.scrim{transition:none}}'
  ].join('\n');

  var ICON = {
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8l7.4-4.3M8.3 13.2l7.4 4.3"/></svg>',
    reply: '<svg viewBox="0 0 24 24" fill="none" stroke="#07090d" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z"/><path d="M8.5 10.2l2.2 2.2 4.6-4.6"/></svg>',
    soundOn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    soundOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>'
  };

  var HTML = [
    '<div class="kiw" role="dialog" aria-modal="true" aria-label="Keep It Warm, a mini game" tabindex="-1">',
    '<div class="scrim"></div>',
    '<div class="panel"><div class="hint">Tap in time to reply before leads go cold</div></div>',
    '<canvas aria-hidden="true"></canvas>',
    '<div class="hud">',
    '  <div class="pill score"><span data-score>000</span><span class="mult" data-mult></span></div>',
    '  <div class="pill lives" data-lives aria-label="3 lives left"><i></i><i></i><i></i></div>',
    '  <div class="pill pipe" data-pipe><span>Pipeline</span><span class="segs"><b></b><b></b><b></b><b></b><b></b></span><span class="booked">Booked <span data-booked>0</span></span></div>',
    '</div>',
    '<div class="top">',
    '  <button class="round" data-mute aria-label="Turn sound off">' + ICON.soundOn + '</button>',
    '  <button class="round" data-close aria-label="Close game">' + ICON.close + '</button>',
    '</div>',
    '<div class="controls">',
    '  <button class="round" data-close aria-label="Close game">' + ICON.close + '</button>',
    '  <button class="tap" data-tap aria-label="Reply">' + ICON.reply + '</button>',
    '  <button class="round" data-share aria-label="Share">' + ICON.share + '</button>',
    '</div>',
    '<div class="pill toast" data-toast role="status" aria-live="polite"></div>',
    '<div class="card" data-intro>',
    '  <h2>Keep It <em>Warm</em></h2>',
    '  <p>Your ad is bringing in leads. Tap when each one reaches the ring to reply before it goes cold.</p>',
    '  <p>Five replies in a row books a call. New kinds of leads show up as you go.</p>',
    '  <p class="small">Tap anywhere, or press Space. Esc closes the game.</p>',
    '  <button class="btn" data-start>Start</button>',
    '</div>',
    '<div class="card" data-pause hidden>',
    '  <h2>Paused</h2>',
    '  <p>Your leads will wait for you.</p>',
    '  <button class="btn" data-resume>Resume</button>',
    '</div>',
    '<div class="card over" data-over hidden>',
    '  <button class="round cx" data-close aria-label="Close game">' + ICON.close + '</button>',
    '  <h2 data-over-title>Game over</h2>',
    '  <div class="stats"><div><b data-f-score>0</b><span>Score</span></div><div><b data-f-booked>0</b><span>Booked</span></div><div><b data-f-replied>0</b><span>Replied</span></div></div>',
    '  <div class="report" data-report></div>',
    '  <div class="cta"><p class="insight" data-insight></p><p>Want this for your business?</p><a class="btn" data-contact href="#book">Let\u2019s talk</a></div>',
    '  <div class="row"><button class="btn soft" data-again>Play again</button><button class="btn soft" data-share>Share</button></div>',
    '</div>',
    '<span class="sr" data-live aria-live="polite"></span>',
    '</div>'
  ].join('');

  /* ---------- rhythm patterns (8 slots = one bar of eighth notes) ---------- */
  var P0 = ['10001000', '10101000', '10001010', '10100000', '10101010', '10100010'];
  var P1 = ['10101011', '11001000', '10100110', '10110000', '10001011', '11001010'];
  var P2 = ['11101010', '10111010', '11011011', '10110110', '11101110', '10111011'];
  // Hold bars: h starts a follow-up, each - keeps it going one more slot.
  var PH = ['h---0010', 'h-----00', '10h---00', 'h---1000', '00h-----'];

  // What each kind of lead teaches. Plain words, no numbers or claims.
  var LEADS = {
    msg:    { name: 'Messages',       done: 'Instant reply sent', tip: 'New message from your ad. Tap to reply right away.' },
    call:   { name: 'Missed calls',   done: 'Text-back sent',     tip: 'Missed call. Tap to send a text-back so they hear from you.' },
    form:   { name: 'Quote requests', done: 'Quote request answered', tip: 'Quote request. Tap to answer it while they are still looking.' },
    follow: { name: 'Follow-ups',     done: 'Followed up',        tip: 'Follow-up. Hold until the end of the bar so the lead stays warm.' }
  };
  var ORDER = ['msg', 'call', 'form', 'follow'];
  var STAGES = [
    '',
    'Calls are coming in too',
    'Quote requests are coming in',
    'Follow-ups are in the pipeline',
    'Ad boost: more leads at once'
  ];
  var INSIGHT = {
    msg: 'Most of the leads you lost were messages. Instant replies answer those right away.',
    call: 'Most of the leads you lost were missed calls. Missed-call text-back answers those right away.',
    form: 'Most of the leads you lost were quote requests. Instant replies answer those right away.',
    follow: 'Most of the leads you lost were follow-ups. A pipeline keeps every lead on track so none get forgotten.'
  };

  var PERFECT = 0.075, GOOD = 0.15, EARLY = 0.34;

  /* ---------- state ---------- */
  var host, root, el = {}, cvs, ctx, L = {}, S, raf = 0, lastReal = 0, opened = false;
  var audio = null, soundOn = CONFIG.sound, best = 0, prevFocus = null, prevOverflow = '';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bg = [];
  var frameStats = { n: 0, sum: 0, max: 0, work: 0, workMax: 0, long: 0 };
  // Speed guard: if a device cannot keep up with the glass blur, switch to a plain frosted look.
  var guard = { n: 0, sum: 0, lite: false };

  function $(sel) { return root.querySelector(sel); }
  function $$(sel) { return root.querySelectorAll(sel); }

  function fresh() {
    return {
      mode: 'intro', t: 0, score: 0, shown: -1, streak: 0, bestStreak: 0, lives: 3, booked: 0, pipe: 0,
      level: 0, bpm: 92, travel: 2.0, notes: [], beats: [], nextBar: 1.2, bar: 0,
      fx: [], texts: [], shake: 0, jump: 0, chill: 0, tapFlash: 0, pulse: 0, overAt: 0, readyShown: false,
      seen: {}, recent: [], ease: 0, holdUntil: 0, keyDown: false, pointers: {}, offs: [],
      stats: { msg: { n: 0, ok: 0 }, call: { n: 0, ok: 0 }, form: { n: 0, ok: 0 }, follow: { n: 0, ok: 0 } }
    };
  }

  /* ---------- open / close ---------- */
  function open() {
    if (opened) return;
    opened = true;
    prevFocus = document.activeElement;
    host = document.createElement('div');
    host.id = 'keep-it-warm-host';
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483000;';
    var shadow = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    var style = document.createElement('style');
    style.textContent = CSS;
    shadow.appendChild(style);
    var wrap = document.createElement('div');
    wrap.innerHTML = HTML;
    root = wrap.firstChild;
    shadow.appendChild(root);
    document.body.appendChild(host);

    el.panel = $('.panel'); el.score = $('[data-score]'); el.mult = $('[data-mult]');
    el.lives = $('[data-lives]'); el.segs = $$('.segs b'); el.booked = $('[data-booked]');
    el.pipe = $('[data-pipe]'); el.toast = $('[data-toast]'); el.live = $('[data-live]');
    el.intro = $('[data-intro]'); el.pause = $('[data-pause]'); el.over = $('[data-over]');
    el.tap = $('[data-tap]'); el.mute = $('[data-mute]');
    cvs = root.querySelector('canvas');
    ctx = cvs.getContext('2d');
    $('[data-contact]').setAttribute('href', CONFIG.contactUrl);
    setMuteIcon();

    prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    S = fresh();
    guard = { n: 0, sum: 0, lite: false };
    layout();
    seedBg();
    bind();
    requestAnimationFrame(function () { root.classList.add('on'); });
    setTimeout(function () { var b = $('[data-start]'); if (b) b.focus({ preventScroll: true }); }, 60);
    lastReal = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function close() {
    if (!opened) return;
    opened = false;
    cancelAnimationFrame(raf);
    clearTimeout(tipTimer); clearTimeout(toastTimer);
    unbind();
    if (audio) { try { audio.ctx.close(); } catch (e) {} audio = null; }
    document.documentElement.style.overflow = prevOverflow;
    if (host && host.parentNode) host.parentNode.removeChild(host);
    host = root = null; el = {};
    if (prevFocus && prevFocus.focus) { try { prevFocus.focus({ preventScroll: true }); } catch (e) {} }
    if (location.hash === '#keep-it-warm' && history.replaceState) {
      history.replaceState(null, '', location.pathname + location.search);
    }
  }

  /* ---------- layout ---------- */
  function layout() {
    var W = window.innerWidth, H = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var panelH = Math.round(Math.max(232, Math.min(H * 0.42, 320)));
    if (H < 480) panelH = Math.round(H * 0.55);
    L.W = W; L.H = H; L.dpr = dpr; L.panelH = panelH; L.panelTop = H - panelH;
    var controlsH = 100;
    L.trackY = Math.round(L.panelTop + 40 + (panelH - 40 - controlsH) / 2);
    L.targetX = Math.round(Math.max(62, Math.min(W * 0.18, 220)));
    L.spawnX = W + 50;
    L.lane = Math.max(24, Math.min(30, panelH * 0.1));
    L.note = W < 500 ? 38 : 44;
    L.labelY = L.trackY - (L.note * 0.5 + 18) - 26;
    sprites = {};
    cvs.width = Math.round(W * dpr); cvs.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    el.panel.style.height = panelH + 'px';
    root.style.setProperty('--card-top', Math.max(150, L.panelTop * 0.5 + 20) + 'px');
    var r = el.pipe.getBoundingClientRect();
    L.pipeX = r.left + r.width * 0.5; L.pipeY = r.top + r.height * 0.5;
  }

  function seedBg() {
    bg = [];
    var n = reduced ? 0 : Math.round(Math.min(40, L.W / 30));
    for (var i = 0; i < n; i++) bg.push({ x: Math.random() * L.W, y: Math.random() * L.panelTop, r: 1 + Math.random() * 2.2, v: 6 + Math.random() * 16, a: 0.25 + Math.random() * 0.4 });
  }

  /* ---------- events ---------- */
  var handlers = [];
  function on(t, type, fn, opt) { t.addEventListener(type, fn, opt); handlers.push([t, type, fn, opt]); }
  function unbind() { handlers.forEach(function (h) { h[0].removeEventListener(h[1], h[2], h[3]); }); handlers = []; }

  function bind() {
    on(window, 'keydown', onKey, true);
    on(window, 'keyup', function (e) {
      if (!isSpace(e)) return;
      e.preventDefault(); e.stopPropagation();
      S.keyDown = false; maybeRelease(e.timeStamp);
    }, true);
    on(window, 'pointerup', function (e) { if (S.pointers[e.pointerId]) { delete S.pointers[e.pointerId]; maybeRelease(e.timeStamp); } }, true);
    on(window, 'pointercancel', function (e) { if (S.pointers[e.pointerId]) { delete S.pointers[e.pointerId]; maybeRelease(e.timeStamp); } }, true);
    on(window, 'resize', function () { layout(); seedBg(); });
    on(document, 'visibilitychange', function () { if (document.hidden && S.mode === 'play') pause(); });
    on(window, 'blur', function () { if (S.mode === 'play') pause(); });
    on(cvs, 'pointerdown', function (e) { e.preventDefault(); if (S.mode === 'play') { S.pointers[e.pointerId] = 1; tap(e.timeStamp); } });
    on(el.tap, 'pointerdown', function (e) {
      e.preventDefault();
      if (S.mode === 'play') { S.pointers[e.pointerId] = 1; tap(e.timeStamp); }
      else if (S.mode === 'intro') start();
      else if (S.mode === 'pause') resume();
    });
    on(el.tap, 'click', function (e) { if (e.detail === 0) { if (S.mode === 'play') tap(e.timeStamp); else if (S.mode === 'intro') start(); } });
    $$('[data-close]').forEach(function (b) { on(b, 'click', close); });
    $$('[data-share]').forEach(function (b) { on(b, 'click', share); });
    on($('[data-start]'), 'click', start);
    on($('[data-resume]'), 'click', resume);
    on($('[data-again]'), 'click', again);
    on(el.mute, 'click', toggleMute);
    on($('[data-contact]'), 'click', function (e) {
      var href = CONFIG.contactUrl || '';
      if (href.charAt(0) === '#') {
        e.preventDefault();
        close();
        var target = document.getElementById(href.slice(1));
        if (target) target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        if (history.pushState) history.pushState(null, '', href); else location.hash = href;
      } else {
        setTimeout(close, 50);
      }
    });
    // keep touches from scrolling the page underneath
    on(root, 'touchmove', function (e) { if (!e.target.closest || !e.target.closest('.card')) e.preventDefault(); }, { passive: false });
  }

  function isSpace(e) { return e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar'; }

  function onKey(e) {
    if (!opened) return;
    if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (isSpace(e)) {
      e.preventDefault(); e.stopPropagation();
      if (e.repeat) return;
      if (S.mode === 'play') { S.keyDown = true; tap(e.timeStamp); }
      else if (S.mode === 'intro') start();
      else if (S.mode === 'pause') resume();
      else if (S.mode === 'over' && S.t - S.overAt > 1.2) again();
      return;
    }
    if (e.key === 'Tab') trapTab(e);
  }

  function trapTab(e) {
    var list = Array.prototype.filter.call(root.querySelectorAll('button,a[href]'), function (b) { return b.offsetParent !== null && !b.closest('[hidden]'); });
    if (!list.length) return;
    var active = host.shadowRoot ? host.shadowRoot.activeElement : document.activeElement;
    var i = list.indexOf(active);
    e.preventDefault();
    var next = e.shiftKey ? (i <= 0 ? list.length - 1 : i - 1) : (i === list.length - 1 ? 0 : i + 1);
    list[next].focus();
  }

  /* ---------- flow ---------- */
  function applyTestLevel() {
    var lv = +CONFIG._testLevel || 0; if (!lv) return;
    S.level = lv; S.bar = lv * 8 + 1;
    S.bpm = lv <= 3 ? 92 + lv * 4 : Math.min(144, 104 + (lv - 3) * 8);
    S.travel = lv <= 3 ? 2.0 - lv * 0.05 : Math.max(1.15, 1.85 - (lv - 3) * 0.12);
  }
  function resetHint() {
    clearTimeout(tipTimer);
    var h = el.panel && el.panel.querySelector('.hint');
    if (h) { h.textContent = 'Tap in time to reply before leads go cold'; h.classList.remove('tip'); }
  }
  function start() {
    applyTestLevel();
    ensureAudio();
    el.intro.hidden = true;
    S.mode = 'play';
    root.focus({ preventScroll: true });
    announce('Game started');
  }
  function pause() {
    S.mode = 'pause'; el.pause.hidden = false;
    S.keyDown = false; S.pointers = {};
    var hn = holding(); if (hn) dropHold(hn);
    if (audio) audio.ctx.suspend && audio.ctx.suspend();
    setTimeout(function () { var b = $('[data-resume]'); if (b) b.focus({ preventScroll: true }); }, 30);
  }
  function resume() {
    el.pause.hidden = true; S.mode = 'play';
    if (audio && audio.ctx.resume) audio.ctx.resume();
    lastReal = performance.now();
    root.focus({ preventScroll: true });
  }
  function again() {
    el.over.hidden = true;
    S = fresh();
    S.mode = 'play';
    applyTestLevel(); resetHint();
    ensureAudio();
    root.focus({ preventScroll: true });
  }
  function gameOver() {
    S.mode = 'over'; S.overAt = S.t;
    S.notes = S.notes.filter(function (n) { return n.st !== 'live' && n.st !== 'holding'; });
    best = Math.max(best, S.score);
    $('[data-f-score]').textContent = S.score;
    $('[data-f-booked]').textContent = S.booked;
    var tot = 0, ok = 0, worst = null, worstLost = 0, rows = '';
    ORDER.forEach(function (k) {
      var st = S.stats[k]; if (!st.n) return;
      tot += st.n; ok += st.ok;
      var lost = st.n - st.ok;
      if (lost > worstLost) { worstLost = lost; worst = k; }
      rows += '<div class="r"><span>' + LEADS[k].name + '</span><b>' + st.ok + ' of ' + st.n + '</b><span class="bar"><i style="width:' + Math.round(st.ok / st.n * 100) + '%"></i></span></div>';
    });
    var avg = S.offs.length ? Math.round(S.offs.reduce(function (a, b) { return a + b; }, 0) / S.offs.length) : 0;
    var note = S.offs.length ? 'Your taps landed ' + avg + ' ms from the beat on average. Best streak: ' + S.bestStreak + '.' : '';
    $('[data-report]').innerHTML = '<h3>Your pipeline</h3>' + rows + (note ? '<p class="note">' + note + '</p>' : '');
    $('[data-f-replied]').textContent = tot ? Math.round(ok / tot * 100) + '%' : '0%';
    $('[data-insight]').textContent = worst ? INSIGHT[worst] : '';
    S.report = { leads: tot, replied: ok, avgMs: avg, worst: worst };
    $('[data-over-title]').innerHTML = S.booked > 0 ? 'You booked <em>' + S.booked + (S.booked === 1 ? ' call' : ' calls') + '</em>' : 'The leads went <em>cold</em>';
    el.over.hidden = false;
    announce('Game over. Score ' + S.score + '. Booked ' + S.booked + '. Replied to ' + ok + ' of ' + tot + ' leads.');
    setTimeout(function () { var b = $('[data-again]'); if (b && opened) b.focus({ preventScroll: true }); }, 50);
  }

  /* ---------- chart ---------- */
  function typesFor(lv) { return lv < 1 ? ['msg'] : lv < 2 ? ['msg', 'call'] : ['msg', 'call', 'form']; }
  function accuracy() {
    if (S.recent.length < 8) return -1;
    var sum = 0; for (var i = 0; i < S.recent.length; i++) sum += S.recent[i];
    return sum / S.recent.length;
  }
  function genBar() {
    var slot = 60 / S.bpm / 2;
    var t0 = S.nextBar, pat, lv = S.level;
    if (S.bar === 0) pat = '00000000';
    else if (S.bar % 8 === 0) pat = '10001000';
    else {
      // smarter pacing: base difficulty from the level, nudged by how the player is doing
      var tier = lv < 3 ? 0 : lv < 4 ? (Math.random() < 0.5 ? 0 : 1) : lv < 6 ? 1 : (Math.random() < 0.4 ? 1 : 2);
      var acc = accuracy();
      if (acc >= 0.92) tier++;
      if (acc >= 0 && acc < 0.6) tier--;
      if (S.ease > 0) { tier--; S.ease--; }
      tier = Math.max(0, Math.min(2, tier));
      var pool = tier === 0 ? P0 : tier === 1 ? P1 : P2;
      pat = (lv >= 3 && Math.random() < (lv >= 4 ? 0.3 : 0.4)) ? PH[(Math.random() * PH.length) | 0] : pool[(Math.random() * pool.length) | 0];
    }
    var kinds = typesFor(lv);
    for (var i = 0; i < 8; i++) {
      var t = t0 + i * slot, c = pat.charAt(i);
      S.beats.push({ t: t, kind: i % 2 ? 'hat' : (i % 4 ? 'kick2' : 'kick'), bar: i === 0, travel: S.travel, sched: false });
      if (c === '1') S.notes.push({ t: t, type: kinds[(Math.random() * kinds.length) | 0], st: 'live', at: 0, travel: S.travel, sched: false });
      else if (c === 'h') {
        var len = 1; while (pat.charAt(i + len) === '-') len++;
        S.notes.push({ t: t, end: t + (len - 1) * slot, hold: true, type: 'follow', st: 'live', at: 0, travel: S.travel, sched: false });
      }
    }
    S.nextBar = t0 + 8 * slot;
    S.bar++;
    var lvl = Math.floor(S.bar / 8);
    if (lvl !== S.level) {
      S.level = lvl;
      S.bpm = lvl <= 3 ? 92 + lvl * 4 : Math.min(144, 104 + (lvl - 3) * 8);
      S.travel = lvl <= 3 ? 2.0 - lvl * 0.05 : Math.max(1.15, 1.85 - (lvl - 3) * 0.12);
      var msg = lvl < STAGES.length ? STAGES[lvl] : 'Leads are coming in faster';
      if (msg) S.pendingToast = { at: t0 + 8 * slot, text: msg };
    }
  }

  function posX(t, travel) { return L.targetX + (t - S.t) / travel * (L.spawnX - L.targetX); }

  /* ---------- input ---------- */
  function inputTime(stamp) { return S.t + Math.max(0, Math.min(0.05, ((stamp || performance.now()) - lastReal) / 1000)); }
  function holding() { for (var i = 0; i < S.notes.length; i++) if (S.notes[i].st === 'holding') return S.notes[i]; return null; }

  function tap(stamp) {
    var tt = inputTime(stamp);
    S.tapFlash = 1;
    el.tap.classList.add('hit');
    setTimeout(function () { if (el.tap) el.tap.classList.remove('hit'); }, 90);
    var bestN = null, bestD = 9;
    for (var i = 0; i < S.notes.length; i++) {
      var n = S.notes[i];
      if (n.st !== 'live') continue;
      var d = n.t - tt;
      if (Math.abs(d) < Math.abs(bestD)) { bestD = d; bestN = n; }
      if (d > 1) break;
    }
    if (!bestN) return;
    var ad = Math.abs(bestD);
    if (ad <= GOOD) {
      S.offs.push(Math.round(ad * 1000));
      if (bestN.hold) {
        bestN.st = 'holding'; bestN.perfect = ad <= PERFECT; bestN.off = -bestD;
        floatText('Hold it', L.targetX, L.labelY, C.mintDark, 13, false, timing(-bestD));
        sfx('good');
        // a quick tap with nothing held down any more ends the follow-up early
        if (!S.keyDown && !anyPointer()) setTimeout(function () { maybeRelease(); }, 0);
      } else hit(bestN, ad <= PERFECT, -bestD);
    } else if (bestD > 0 && bestD <= EARLY) {
      S.streak = 0; S.pipe = 0;
      floatText('Too early', L.targetX, L.labelY, '#6b7480', 13);
      sfx('early');
    }
  }

  function anyPointer() { for (var k in S.pointers) return true; return false; }
  function maybeRelease(stamp) {
    if (S.mode !== 'play' || S.keyDown || anyPointer()) return;
    var n = holding(); if (!n) return;
    if (inputTime(stamp) >= n.end - GOOD) hit(n, n.perfect, n.off);
    else dropHold(n);
  }
  function dropHold(n) {
    n.st = 'dropped'; n.at = S.t;
    count(n, false);
    S.streak = 0; S.pipe = 0; S.score += 20;
    floatText('Follow-up stopped early', L.targetX + 30, L.labelY, C.coldDark, 13);
    sfx('early');
  }

  function timing(off) {
    var ms = Math.round(Math.abs(off) * 1000);
    return ms < 12 ? 'on the beat' : ms + ' ms ' + (off < 0 ? 'early' : 'late');
  }
  function count(n, ok) {
    var st = S.stats[n.type]; st.n++; if (ok) st.ok++;
    S.recent.push(ok ? 1 : 0); if (S.recent.length > 12) S.recent.shift();
  }

  function hit(n, perfect, off) {
    var wasHold = n.st === 'holding';
    n.st = 'hit'; n.at = S.t; n.x0 = L.targetX;
    count(n, true);
    S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak); S.pipe++;
    var mult = Math.min(4, 1 + Math.floor(S.streak / 10));
    S.score += ((perfect ? 100 : 60) + (wasHold ? 120 : 0)) * mult;
    floatText(LEADS[n.type].done, L.targetX, L.labelY, C.mintDark, perfect ? 15 : 13, false, wasHold ? 'held to the end' : timing(off || 0));
    burst(L.targetX, L.trackY, perfect ? 14 : 8, C.mint);
    if (perfect) S.jump = 1;
    sfx(perfect ? 'perfect' : 'good');
    if (S.pipe >= 5) {
      S.pipe = 0; S.booked++;
      S.score += 250 * mult;
      floatText('Booked!', L.W / 2, Math.max(110, L.panelTop * 0.55), C.mintDark, Math.min(64, L.W / 7), true);
      burst(L.W / 2, Math.max(110, L.panelTop * 0.55), reduced ? 10 : 36, null, true);
      sfx('booked');
      announce('Booked. ' + S.booked + ' total.');
      if (S.booked % 3 === 0 && S.lives < 3) { S.lives++; toast('Warm streak. You got a life back.'); }
    }
  }

  function miss(n) {
    n.st = 'miss'; n.at = S.t;
    count(n, false);
    S.streak = 0; S.pipe = 0; S.lives--; S.ease = 2;
    S.shake = reduced ? 0 : 1; S.chill = 1;
    floatText('Lead went cold', L.targetX + 20, L.labelY, C.coldDark, 14);
    sfx('miss');
    announce('Lead went cold. ' + S.lives + (S.lives === 1 ? ' life' : ' lives') + ' left.');
    if (S.lives <= 0) { S.mode = 'ending'; S.endAt = S.t + 0.9; }
  }

  var tipTimer = 0;
  function showTip(type) {
    var h = el.panel && el.panel.querySelector('.hint'); if (!h) return;
    h.textContent = LEADS[type].tip; h.classList.add('tip');
    announce(LEADS[type].tip);
    clearTimeout(tipTimer);
    tipTimer = setTimeout(function () { if (h) { h.textContent = 'Tap in time to reply before leads go cold'; h.classList.remove('tip'); } }, 4200);
  }

  /* ---------- fx ---------- */
  function floatText(text, x, y, color, size, big, sub) {
    if (!big) S.texts = S.texts.filter(function (t) { return t.big || Math.abs(t.x - x) > 60; });
    // keep labels on screen near the ring
    if (!big) { ctx.font = '600 ' + size + 'px ' + SANS; var half = ctx.measureText(text).width / 2 + 14; x = Math.max(half + 6, Math.min(L.W - half - 6, x)); }
    S.texts.push({ text: text, sub: sub || '', x: x, y: y, color: color, size: size, big: !!big, born: S.t, life: big ? 1.1 : (sub ? 0.95 : 0.75) });
    if (S.texts.length > 12) S.texts.shift();
  }
  function burst(x, y, n, color, confetti) {
    var palette = [C.mint, C.mintDark, '#9AF0CF', '#FFFFFF', C.ink];
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, sp = (confetti ? 140 : 80) + Math.random() * (confetti ? 260 : 140);
      S.fx.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (confetti ? 120 : 30), life: confetti ? 1.2 : 0.5, born: S.t,
        c: color || palette[i % palette.length], r: confetti ? 3 + Math.random() * 3 : 2 + Math.random() * 2, sq: confetti && i % 2 === 0, rot: Math.random() * 6 });
    }
    if (S.fx.length > 160) S.fx.splice(0, S.fx.length - 160);
  }
  var toastTimer = 0;
  function toast(text) {
    if (!el.toast) return;
    el.toast.textContent = text; el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { if (el.toast) el.toast.classList.remove('show'); }, 1900);
  }
  function announce(t) { if (el.live) el.live.textContent = t; }

  /* ---------- audio (synthesized, no files) ---------- */
  function ensureAudio() {
    if (audio) { if (audio.ctx.state === 'suspended' && audio.ctx.resume) audio.ctx.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      var ac = new AC();
      var master = ac.createGain(); master.gain.value = soundOn ? 0.8 : 0; master.connect(ac.destination);
      var len = Math.floor(ac.sampleRate * 0.25), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      audio = { ctx: ac, master: master, noise: buf };
    } catch (e) { audio = null; }
  }
  function env(g, at, peak, dur) {
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(peak, at + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  }
  function tone(type, f0, f1, at, peak, dur) {
    if (!audio) return;
    var ac = audio.ctx, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, at);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, at + dur);
    env(g, at, peak, dur); o.connect(g); g.connect(audio.master);
    o.start(at); o.stop(at + dur + 0.05);
  }
  function hat(at, peak) {
    if (!audio) return;
    var ac = audio.ctx, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = audio.noise; f.type = 'highpass'; f.frequency.value = 7000;
    env(g, at, peak, 0.05); s.connect(f); f.connect(g); g.connect(audio.master);
    s.start(at); s.stop(at + 0.08);
  }
  function sched(kind, at) {
    if (kind === 'kick') tone('sine', 140, 48, at, 0.5, 0.18);
    else if (kind === 'kick2') tone('sine', 120, 50, at, 0.22, 0.12);
    else if (kind === 'hat') hat(at, 0.05);
    else if (kind === 'cue') tone('triangle', 660, 660, at, 0.05, 0.07);
  }
  function sfx(kind) {
    if (!audio) return;
    var at = audio.ctx.currentTime + 0.005;
    if (kind === 'perfect') { tone('sine', 1046.5, 0, at, 0.16, 0.18); tone('sine', 1318.5, 0, at + 0.05, 0.12, 0.2); }
    else if (kind === 'good') tone('sine', 880, 0, at, 0.13, 0.16);
    else if (kind === 'early') tone('triangle', 300, 260, at, 0.06, 0.08);
    else if (kind === 'miss') { tone('sine', 220, 90, at, 0.28, 0.32); tone('triangle', 180, 120, at, 0.08, 0.25); }
    else if (kind === 'booked') { [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone('triangle', f, 0, at + i * 0.07, 0.12, 0.28); }); }
  }
  function toggleMute() {
    soundOn = !soundOn;
    if (audio) audio.master.gain.setTargetAtTime(soundOn ? 0.8 : 0, audio.ctx.currentTime, 0.02);
    setMuteIcon();
  }
  function setMuteIcon() {
    if (!el.mute) return;
    el.mute.innerHTML = soundOn ? ICON.soundOn : ICON.soundOff;
    el.mute.setAttribute('aria-label', soundOn ? 'Turn sound off' : 'Turn sound on');
  }

  /* ---------- share ---------- */
  function shareUrl() {
    if (CONFIG.shareUrl) return CONFIG.shareUrl;
    return location.href.split('#')[0] + '#keep-it-warm';
  }
  function share() {
    var url = shareUrl();
    var text = CONFIG.shareText;
    if (S && S.mode === 'over' && S.report && S.report.leads) text = 'I replied to ' + S.report.replied + ' of ' + S.report.leads + ' leads and booked ' + S.booked + (S.booked === 1 ? ' call' : ' calls') + ' in Keep It Warm. Can you beat it?';
    if (navigator.share) {
      navigator.share({ title: CONFIG.shareTitle, text: text, url: url }).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        copy(text + ' ' + url);
      });
    } else copy(text + ' ' + url);
  }
  function copy(str) {
    var done = function () { toast('Link copied'); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(str).then(done, function () { legacyCopy(str) ? done() : toast('Could not copy the link'); });
    } else { legacyCopy(str) ? done() : toast('Could not copy the link'); }
  }
  function legacyCopy(str) {
    var ta = document.createElement('textarea');
    ta.value = str; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
    document.body.appendChild(ta); ta.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }

  /* ---------- loop ---------- */
  function frame(now) {
    if (!opened) return;
    raf = requestAnimationFrame(frame);
    var w0 = performance.now();
    var dt = Math.min(0.1, Math.max(0, (now - lastReal) / 1000)), ms = now - lastReal;
    if (frameStats.n > 0 || lastReal) {
      ms = now - lastReal; frameStats.sum += ms; frameStats.max = Math.max(frameStats.max, ms); if (ms > 25) frameStats.long++;
    }
    frameStats.n++;
    if (S.mode === 'play' && !guard.lite && S.t > 1 && ms < 400) {
      guard.n++; guard.sum += ms;
      if (guard.n >= 60) {
        if (guard.sum / guard.n > 19) { guard.lite = true; root.classList.add('lite'); }
        guard.n = 0; guard.sum = 0;
      }
    }
    lastReal = now;
    update(dt);
    draw(dt);
    var w = performance.now() - w0; frameStats.work += w; frameStats.workMax = Math.max(frameStats.workMax, w);
  }

  function update(dt) {
    var playing = S.mode === 'play' || S.mode === 'ending';
    if (S.mode !== 'pause') {
      if (playing || S.mode === 'over') S.t += dt;
    }
    // ambient
    for (var i = 0; i < bg.length; i++) { var p = bg[i]; p.y -= p.v * dt; if (p.y < -5) { p.y = L.panelTop + 5; p.x = Math.random() * L.W; } }
    S.shake = Math.max(0, S.shake - dt * 3);
    S.jump = Math.max(0, S.jump - dt * 3.2);
    S.chill = Math.max(0, S.chill - dt * 1.6);
    S.tapFlash = Math.max(0, S.tapFlash - dt * 6);
    S.pulse = Math.max(0, S.pulse - dt * 5);
    if (!playing) { updateHud(); return; }

    var maxTravel = 2.2;
    while (S.nextBar - S.t < maxTravel + 0.6) genBar();
    if (S.pendingToast && S.t >= S.pendingToast.at) { toast(S.pendingToast.text); S.pendingToast = null; }
    if (!S.readyShown && S.t > 0.25) { S.readyShown = true; floatText('Get ready', L.W / 2, L.trackY - 60, C.mintDark, 16); toast('Your ad is live. Leads are coming in.'); }

    // audio lookahead
    if (audio && audio.ctx.state === 'running') {
      var ahead = 0.12, base = audio.ctx.currentTime;
      for (i = 0; i < S.beats.length; i++) {
        var b = S.beats[i];
        if (b.t > S.t + ahead) break;
        if (!b.sched && b.t >= S.t - 0.01) { b.sched = true; sched(b.kind, base + Math.max(0, b.t - S.t)); }
      }
      for (i = 0; i < S.notes.length; i++) {
        var nn = S.notes[i];
        if (nn.t > S.t + ahead) break;
        if (!nn.sched && nn.t >= S.t - 0.01) { nn.sched = true; sched('cue', base + Math.max(0, nn.t - S.t)); }
      }
    }
    // beat pulse
    for (i = 0; i < S.beats.length; i++) {
      var bb = S.beats[i];
      if (!bb.pulsed && bb.kind === 'kick' && bb.t <= S.t) { bb.pulsed = true; S.pulse = 1; }
    }
    // judge misses, finish follow-ups, and explain each new kind of lead the first time it shows
    if (S.mode === 'play') {
      for (i = 0; i < S.notes.length; i++) {
        var n = S.notes[i];
        if (n.st === 'live' && !S.seen[n.type] && posX(n.t, n.travel) < L.W - 30) { S.seen[n.type] = true; showTip(n.type); }
        if (n.st === 'holding' && S.t >= n.end) hit(n, n.perfect, n.off);
        else if (n.st === 'live' && S.t - n.t > GOOD) miss(n);
        if (S.mode !== 'play') break;
      }
    }
    // clean up
    while (S.beats.length && posX(S.beats[0].t, S.beats[0].travel) < -40) S.beats.shift();
    while (S.notes.length && S.notes[0].st !== 'live' && S.notes[0].st !== 'holding' && S.t - S.notes[0].at > 1.2 + (S.notes[0].hold ? S.notes[0].end - S.notes[0].t : 0)) S.notes.shift();
    var hn = holding();
    if (hn && !reduced && Math.random() < 0.5) S.fx.push({ x: L.targetX + 10, y: L.trackY + (Math.random() - 0.5) * 16, vx: -40 - Math.random() * 60, vy: -60 - Math.random() * 60, life: 0.45, born: S.t, c: C.mint, r: 1.5 + Math.random() * 1.5 });
    for (i = S.fx.length - 1; i >= 0; i--) {
      var f = S.fx[i]; f.vy += 520 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += dt * 8;
      if (S.t - f.born > f.life) S.fx.splice(i, 1);
    }
    for (i = S.texts.length - 1; i >= 0; i--) if (S.t - S.texts[i].born > S.texts[i].life) S.texts.splice(i, 1);
    if (S.mode === 'ending' && S.t >= S.endAt) gameOver();
    updateHud();
  }

  var hudCache = {};
  function updateHud() {
    if (S.score !== hudCache.score) {
      hudCache.score = S.score;
      var s = String(S.score); while (s.length < 3) s = '0' + s;
      el.score.textContent = s;
    }
    var mult = Math.min(4, 1 + Math.floor(S.streak / 10));
    if (mult !== hudCache.mult) { hudCache.mult = mult; el.mult.textContent = mult > 1 ? 'x' + mult : ''; }
    if (S.lives !== hudCache.lives) {
      hudCache.lives = S.lives;
      var dots = el.lives.children;
      for (var i = 0; i < 3; i++) dots[i].className = i < S.lives ? '' : 'off';
      el.lives.setAttribute('aria-label', S.lives + (S.lives === 1 ? ' life left' : ' lives left'));
    }
    if (S.pipe !== hudCache.pipe) { hudCache.pipe = S.pipe; for (var j = 0; j < 5; j++) el.segs[j].className = j < S.pipe ? 'on' : ''; }
    if (S.booked !== hudCache.booked) { hudCache.booked = S.booked; el.booked.textContent = S.booked; }
  }

  /* ---------- drawing ---------- */
  function rr(x, y, w, h, r, g) {
    g = g || ctx;
    g.beginPath();
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }

  function draw() {
    var W = L.W, H = L.H;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    if (S.shake > 0) ctx.translate((Math.random() - 0.5) * 8 * S.shake, (Math.random() - 0.5) * 5 * S.shake);

    // ambient mint motes over the page
    ctx.fillStyle = C.mint;
    for (var i = 0; i < bg.length; i++) { var p = bg[i]; ctx.globalAlpha = p.a; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); }
    ctx.globalAlpha = 1;

    drawRunner();
    drawTrack();
    drawNotes();

    // particles
    for (i = 0; i < S.fx.length; i++) {
      var f = S.fx[i], a = 1 - (S.t - f.born) / f.life;
      ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = f.c;
      if (f.sq) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.fillRect(-f.r, -f.r * 0.6, f.r * 2, f.r * 1.2); ctx.restore(); }
      else { ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill(); }
    }
    ctx.globalAlpha = 1;

    // floating words
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (i = 0; i < S.texts.length; i++) {
      var t = S.texts[i], k = (S.t - t.born) / t.life;
      var y = t.y - (t.big ? 10 : 22) * k;
      var sc = t.big ? (k < 0.15 ? 0.6 + k / 0.15 * 0.5 : 1.1 - Math.min(0.1, (k - 0.15))) : 1;
      ctx.globalAlpha = k > 0.7 ? Math.max(0, 1 - (k - 0.7) / 0.3) : 1;
      ctx.save(); ctx.translate(t.x, y); ctx.scale(sc, sc);
      ctx.font = (t.big ? '400 ' : '600 ') + t.size + 'px ' + (t.big ? SERIF : SANS);
      if (!t.big) {
        var tw = ctx.measureText(t.text).width + 20;
        ctx.fillStyle = 'rgba(255,255,255,0.9)'; rr(-tw / 2, -t.size * 0.9, tw, t.size * 1.8, t.size * 0.9); ctx.fill();
      } else {
        ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(6, t.size * 0.16); ctx.strokeStyle = 'rgba(255,255,255,0.92)';
        ctx.strokeText(t.text, 0, 0);
      }
      ctx.fillStyle = t.color; ctx.fillText(t.text, 0, 0);
      if (t.sub) {
        ctx.font = '500 11px ' + SANS; ctx.fillStyle = 'rgba(16,21,28,0.55)';
        ctx.fillText(t.sub, 0, t.size + 6);
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawTrack() {
    var y = L.trackY, lane = L.lane, W = L.W, tx = L.targetX;
    // lane glass
    ctx.fillStyle = 'rgba(230,250,242,0.55)';
    rr(-10, y - lane, W + 20, lane * 2, lane); ctx.fill();
    ctx.strokeStyle = 'rgba(11,122,85,0.16)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, y - lane + 0.5); ctx.lineTo(W, y - lane + 0.5); ctx.moveTo(0, y + lane - 0.5); ctx.lineTo(W, y + lane - 0.5); ctx.stroke();
    // beat marks scroll toward the ring
    for (var i = 0; i < S.beats.length; i++) {
      var b = S.beats[i]; if (b.kind === 'hat') continue;
      var x = posX(b.t, b.travel); if (x > W + 10 || x < tx - 4) continue;
      ctx.strokeStyle = b.bar ? 'rgba(11,122,85,0.30)' : 'rgba(11,122,85,0.14)';
      ctx.lineWidth = b.bar ? 2 : 1.5;
      ctx.beginPath(); ctx.moveTo(x, y - lane + 6); ctx.lineTo(x, y + lane - 6); ctx.stroke();
    }
    // target ring
    var pr = 1 + S.pulse * 0.07 + S.tapFlash * 0.05;
    var R = (L.note * 0.5 + 10) * pr;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.arc(tx, y, R, 0, 6.283); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = S.chill > 0 ? mix(C.mint, C.cold, S.chill) : C.mint;
    ctx.stroke();
    ctx.setLineDash([3, 5]); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(11,122,85,0.35)';
    ctx.beginPath(); ctx.arc(tx, y, R + 8, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
    if (S.tapFlash > 0) { ctx.globalAlpha = S.tapFlash * 0.35; ctx.fillStyle = C.mint; ctx.beginPath(); ctx.arc(tx, y, R, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1; }
  }

  function drawHoldBar(x0, x1, y, cold, a, live) {
    var h = L.note * 0.46;
    if (x1 < x0) return;
    ctx.globalAlpha = a;
    ctx.fillStyle = cold ? 'rgba(141,180,226,0.32)' : (live ? 'rgba(62,224,166,0.42)' : 'rgba(62,224,166,0.28)');
    rr(x0, y - h / 2, Math.max(h, x1 - x0 + h / 2), h, h / 2); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = cold ? C.cold : C.mint; ctx.stroke();
    // little dots mark the days of a follow-up sequence
    ctx.fillStyle = cold ? C.coldDark : C.mintDark;
    var step = Math.max(40, L.note * 1.25);
    for (var x = x1; x > x0 + L.note * 0.6; x -= step) { ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 6.283); ctx.fill(); }
    ctx.globalAlpha = 1;
  }

  function drawNotes() {
    var y = L.trackY, s = L.note;
    for (var i = 0; i < S.notes.length; i++) {
      var n = S.notes[i], x, yy = y, a = 1, sc = 1, cold = 0;
      if (n.st === 'live') {
        x = posX(n.t, n.travel);
        if (x > L.W + s) continue;
        if (n.hold) drawHoldBar(x, posX(n.end, n.travel), y, false, 1, false);
        var near = Math.max(0, 1 - Math.abs(x - L.targetX) / 120);
        sc = 1 + near * 0.08;
        if (x < L.targetX) cold = Math.min(1, (L.targetX - x) / 60);
      } else if (n.st === 'holding') {
        x = L.targetX;
        drawHoldBar(x, Math.max(x, posX(n.end, n.travel)), y, false, 1, true);
        sc = 1.06 + Math.sin(S.t * 18) * 0.03;
      } else if (n.st === 'hit') {
        var k = Math.min(1, (S.t - n.at) / 0.5), e = 1 - Math.pow(1 - k, 3);
        x = n.x0 + (L.pipeX - n.x0) * e;
        yy = y + (L.pipeY - y) * e - Math.sin(k * Math.PI) * 60;
        sc = 1 - 0.65 * e; a = 1 - k * 0.6;
        if (k >= 1) continue;
      } else {
        var m = S.t - n.at;
        x = n.st === 'dropped' ? L.targetX - m * 120 : posX(n.t, n.travel);
        yy = y + m * m * 260; cold = 1; a = Math.max(0, 1 - m / 0.9);
        if (a <= 0) continue;
        if (n.hold) drawHoldBar(x, posX(n.end, n.travel), yy, true, a, false);
      }
      drawLead(n.type, x, yy, s * sc, a, cold, n.st === 'hit');
    }
  }


  // Lead cards are drawn once into small images, then stamped each frame. Much cheaper than live shadows.
  var sprites = {};
  function sprite(type, cold, done) {
    var key = type + (cold ? 'c' : 'w') + (done ? 'd' : '');
    if (sprites[key]) return sprites[key];
    var s = L.note, pad = 14, size = s + pad * 2, d = L.dpr;
    var cv = document.createElement('canvas');
    cv.width = Math.ceil(size * d); cv.height = Math.ceil(size * d);
    var g = cv.getContext('2d');
    g.scale(d, d); g.translate(size / 2, size / 2);
    paintLead(g, type, s, cold ? 1 : 0, done);
    sprites[key] = { cv: cv, size: size };
    return sprites[key];
  }
  function drawLead(type, x, y, s, a, cold, done) {
    var base = sprite(type, false, done), k = s / L.note, w = base.size * k;
    if (cold < 1) { ctx.globalAlpha = a * (1 - cold); ctx.drawImage(base.cv, x - w / 2, y - w / 2, w, w); }
    if (cold > 0 && !done) { ctx.globalAlpha = a * cold; ctx.drawImage(sprite(type, true, false).cv, x - w / 2, y - w / 2, w, w); }
    ctx.globalAlpha = 1;
  }
  function paintLead(g, type, s, cold, done) {
    var h = s / 2;
    g.shadowColor = cold ? 'rgba(79,127,184,0.28)' : 'rgba(11,122,85,0.28)'; g.shadowBlur = 10; g.shadowOffsetY = 3;
    g.fillStyle = cold ? '#E3EEF9' : '#FFFFFF';
    rr(-h, -h, s, s, s * 0.3, g); g.fill();
    g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0;
    g.lineWidth = 2; g.strokeStyle = cold ? C.cold : (done ? C.mintDark : C.mint);
    g.stroke();
    var fg = cold ? C.coldDark : C.mintDark;
    g.strokeStyle = fg; g.fillStyle = fg; g.lineWidth = Math.max(1.6, s * 0.05); g.lineCap = 'round'; g.lineJoin = 'round';
    var u = s / 40;
    if (done) {
      g.beginPath(); g.moveTo(-8 * u, 0); g.lineTo(-2 * u, 6 * u); g.lineTo(9 * u, -6 * u); g.stroke();
    } else if (type === 'msg') {
      rr(-10 * u, -8 * u, 20 * u, 14 * u, 4 * u, g); g.stroke();
      g.beginPath(); g.moveTo(-5 * u, 6 * u); g.lineTo(-7 * u, 11 * u); g.lineTo(0, 6 * u); g.stroke();
      for (var d = -1; d <= 1; d++) { g.beginPath(); g.arc(d * 5 * u, -1 * u, 1.4 * u, 0, 6.283); g.fill(); }
    } else if (type === 'call') {
      // a phone with a missed call mark
      rr(-9 * u, -10 * u, 12 * u, 20 * u, 3 * u, g); g.stroke();
      g.beginPath(); g.moveTo(-5 * u, 6 * u); g.lineTo(-1 * u, 6 * u); g.stroke();
      g.beginPath(); g.moveTo(5 * u, -8 * u); g.lineTo(10 * u, -3 * u); g.moveTo(10 * u, -8 * u); g.lineTo(5 * u, -3 * u); g.stroke();
    } else if (type === 'follow') {
      // circular arrow: a follow-up that comes back around
      g.beginPath(); g.arc(0, 0, 8 * u, -0.4, Math.PI * 1.45); g.stroke();
      var ex = Math.cos(-0.4) * 8 * u, ey = Math.sin(-0.4) * 8 * u;
      g.beginPath(); g.moveTo(ex - 5 * u, ey - 1 * u); g.lineTo(ex + 0.5 * u, ey + 0.5 * u); g.lineTo(ex + 1.5 * u, ey - 5 * u); g.stroke();
      g.beginPath(); g.arc(0, 0, 2 * u, 0, 6.283); g.fill();
    } else {
      rr(-8 * u, -10 * u, 16 * u, 20 * u, 3 * u, g); g.stroke();
      g.beginPath(); g.moveTo(-4 * u, -4 * u); g.lineTo(4 * u, -4 * u); g.moveTo(-4 * u, 1 * u); g.lineTo(4 * u, 1 * u); g.moveTo(-4 * u, 6 * u); g.lineTo(1 * u, 6 * u); g.stroke();
    }
    if (cold && !done) {
      g.strokeStyle = C.coldDark; g.lineWidth = 1.5;
      var fx = h - 3, fy = -h + 3;
      for (var r = 0; r < 3; r++) { var an = r * Math.PI / 3; g.beginPath(); g.moveTo(fx - Math.cos(an) * 5, fy - Math.sin(an) * 5); g.lineTo(fx + Math.cos(an) * 5, fy + Math.sin(an) * 5); g.stroke(); }
    }
  }

  // Ping: a small original helper character who runs along the top of the panel
  function drawRunner() {
    var x = L.targetX, ground = L.panelTop - 2;
    var run = S.mode === 'play' || S.mode === 'ending';
    var ph = run ? S.t * (S.bpm / 60) * Math.PI : performance.now() / 600;
    var jump = S.jump > 0 ? Math.sin((1 - S.jump) * Math.PI) * 22 : 0;
    var bob = run ? Math.abs(Math.sin(ph)) * 3 : Math.sin(ph) * 1.2;
    var y = ground - 22 - bob - jump;
    var chill = S.chill;
    var body = chill > 0 ? mix(C.mint, C.cold, chill) : C.mint;
    var shiver = chill > 0.2 && !reduced ? (Math.random() - 0.5) * 2 * chill : 0;
    var sc = L.W >= 700 ? 1.3 : 1.1;
    ctx.save(); ctx.translate(x + shiver, ground); ctx.scale(sc, sc); ctx.translate(0, -ground);
    // shadow
    ctx.fillStyle = 'rgba(16,21,28,0.10)';
    ctx.beginPath(); ctx.ellipse(0, ground, 14 - jump * 0.2, 3, 0, 0, 6.283); ctx.fill();
    // legs
    ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.lineCap = 'round';
    var l1 = run ? Math.sin(ph) * 7 : 0, l2 = -l1;
    ctx.beginPath(); ctx.moveTo(-4, y + 12); ctx.lineTo(-4 + l1, y + 21 + (jump ? -4 : 0));
    ctx.moveTo(4, y + 12); ctx.lineTo(4 + l2, y + 21 + (jump ? -4 : 0)); ctx.stroke();
    // body: a rounded speech bubble
    ctx.fillStyle = body;
    rr(-15, y - 14, 30, 26, 11); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-7, y + 10); ctx.lineTo(-12, y + 17); ctx.lineTo(-1, y + 11); ctx.fill();
    // face
    ctx.fillStyle = '#FFFFFF'; rr(-10, y - 9, 20, 13, 6); ctx.fill();
    ctx.fillStyle = C.ink;
    var blink = (Math.floor(performance.now() / 120) % 32) === 0;
    if (blink) { ctx.fillRect(-6, y - 3, 4, 1.5); ctx.fillRect(2, y - 3, 4, 1.5); }
    else { ctx.beginPath(); ctx.arc(-4, y - 3, 1.8, 0, 6.283); ctx.arc(4, y - 3, 1.8, 0, 6.283); ctx.fill(); }
    // antenna dot, like the dot in the logo
    ctx.strokeStyle = C.mintDark; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(6, y - 14); ctx.lineTo(9, y - 21); ctx.stroke();
    ctx.fillStyle = C.mintDark; ctx.beginPath(); ctx.arc(9.5, y - 23, 3 + S.pulse * 1.2, 0, 6.283); ctx.fill();
    // speed lines
    if (run && !reduced) {
      ctx.strokeStyle = 'rgba(11,122,85,0.25)'; ctx.lineWidth = 2;
      for (var i = 0; i < 3; i++) {
        var off = ((S.t * 90 + i * 17) % 40);
        ctx.beginPath(); ctx.moveTo(-22 - off, y - 6 + i * 7); ctx.lineTo(-30 - off, y - 6 + i * 7); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function hex(c) { var n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(a, b, t) {
    var A = hex(a), B = hex(b);
    return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t) + ',' + Math.round(A[2] + (B[2] - A[2]) * t) + ')';
  }

  /* ---------- public ---------- */
  window.KeepItWarm = {
    open: open,
    close: close,
    isOpen: function () { return opened; },
    // read only numbers used by the test page; changes nothing
    _stats: function () {
      return S ? { mode: S.mode, t: S.t, score: S.score, lives: S.lives, booked: S.booked, streak: S.streak, level: S.level, bpm: S.bpm,
        next: S.notes.filter(function (n) { return n.st === 'live'; }).map(function (n) { return n.t; }).slice(0, 6),
        nextNotes: S.notes.filter(function (n) { return n.st === 'live' || n.st === 'holding'; }).slice(0, 6).map(function (n) { return { t: n.t, end: n.end || 0, hold: !!n.hold, type: n.type, st: n.st }; }),
        seen: Object.keys(S.seen), stats: S.stats, report: S.report || null,
        frames: frameStats, lite: guard.lite } : null;
    }
  };

  if (location.hash === '#keep-it-warm') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', open); else open();
  }
  window.addEventListener('hashchange', function () { if (location.hash === '#keep-it-warm') open(); });
})();
