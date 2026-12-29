/* ==========================================================================
   UPSC Mon v31.7 — Live AI Classroom Engine (100% Isolated)
   ========================================================================== */
(function (global) {
  'use strict';

  var STORAGE_KEYS = {
    ENDPOINT: 'wt_isolated_endpoint',
    API_KEY: 'wt_isolated_key',
    SAVED_LESSONS: 'wt_isolated_saved_lessons'
  };
  var SPEEDS = [0.85, 1, 1.15, 1.25, 1.5];

  var state = {
    lessons: [], savedLessons: [], currentLesson: null, currentTopic: '', userOptional: '',
    mode: 'gossip', lang: 'en', persona: 'priya', penTool: 'marker',
    sfxOn: true, fxLevel: 'high', speedIdx: 1, stepIdx: 0,
    isPlaying: false, isPaused: false, geoGridOn: true,
    genId: 0, abortCtrl: null, activeTimer: null, activeQuizIdx: 0, voices: []
  };

  function detectLoginOptionalSubject() {
    try {
      var pEl = document.getElementById('profile-optional-input');
      if (pEl && pEl.value && pEl.value.trim()) return pEl.value.trim();
      var aEl = document.getElementById('asp-optional-input');
      if (aEl && aEl.value && aEl.value.trim()) return aEl.value.trim();
    } catch (e) {}
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || !/(profile|session|user|aspirant|upsc_prep)/i.test(k)) continue;
        var raw = localStorage.getItem(k);
        if (!raw || raw.charAt(0) !== '{') continue;
        var obj = JSON.parse(raw);
        var opt = obj.optionalSubject || obj.optional || obj.optional_subject ||
          (obj.profile && (obj.profile.optionalSubject || obj.profile.optional)) ||
          (obj.user && (obj.user.optionalSubject || obj.user.optional));
        if (opt && String(opt).trim()) return String(opt).trim();
      }
    } catch (e) {}
    return '';
  }

  var SmartBoardPlanner = {
    isCsatOrMath: function (query, subject) {
      var s = ((query || '') + ' ' + (subject || '')).toLowerCase();
      return /(csat|reasoning|syllogism|percentage|ratio|profit|loss|interest|lcm|hcf|number system|permutation|combination|probability|speed|distance|time|train|boat|pipe|clock|calendar|blood relation|coding|direction|class 12|math|algebra|trigonometry|calculus|matrix|determinant|vector|geometry|pythagoras|circle|angle|parallel)/.test(s);
    },
    extractBoardEntities: function (text) {
      var tags = [], src = String(text || ''), seen = {};
      var patterns = [
        { label: 'Year', rx: /\b(1[5-9]\d{2}|20[0-2]\d)\b/g },
        { label: 'Article', rx: /\b(?:Art\.?|Article)\s*\d+[A-Z]?(?:\(\d+\))?/gi },
        { label: 'Law/Act', rx: /\b[A-Z][a-zA-Z\s]{2,26}\b(?:Act|Bill|Code|Doctrine|Amendment)\b/g },
        { label: 'War/Treaty', rx: /\b(?:Battle|War|Revolt|Treaty|Pact|Accord|Line|Border)\s+(?:of\s+)?[A-Z][a-zA-Z\-]{2,20}/g },
        { label: 'Border/Country', rx: /\b(India|China|Pakistan|Nepal|Bhutan|Bangladesh|Myanmar|Sri Lanka|Iran|Oman|USA|Russia|LAC|LoC|McMahon|Radcliffe|Durand|Hormuz|Malacca)\b/g }
      ];
      patterns.forEach(function (p) {
        var m;
        while ((m = p.rx.exec(src)) !== null) {
          var val = m[0].trim();
          var key = p.label + ':' + val.toLowerCase();
          if (!seen[key] && tags.length < 10) { seen[key] = true; tags.push({ type: p.label, value: val }); }
        }
      });
      return tags;
    },
    buildPromptRules: function (question, subject, lang, mode) {
      if (this.isCsatOrMath(question, subject)) {
        return 'MODE: UPSC CSAT / Reasoning / Class 12 Math.\nRULE: Solve ONLY via the fastest 15-30s exam shortcut trick. NEVER slow school derivations.\nLang: ' + lang + ' | Mode: ' + mode;
      }
      return 'MODE: UPSC CSE GS / Optional Detailed Board Work.\nSMART BOARD FILTER: Write ONLY scorable anchors on the whiteboard (Important Points, Years, Articles, Laws/Acts, Key Names, Wars, Countries, Borders, Border Treaties, Data).\nLang: ' + lang + ' | Mode: ' + mode;
    }
  };

  var SoundFX = (function () {
    var ctx = null, noiseNode = null, filterNode = null, gainNode = null, scratching = false;
    function ensureCtx() {
      if (!ctx) { var AC = global.AudioContext || global.webkitAudioContext; if (AC) ctx = new AC(); }
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(function () {});
      return ctx;
    }
    function startScratch() {
      if (!state.sfxOn || scratching) return;
      var c = ensureCtx(); if (!c) return;
      var bufSize = c.sampleRate * 1.5, buf = c.createBuffer(1, bufSize, c.sampleRate), data = buf.getChannelData(0);
      for (var i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * 0.45;
      noiseNode = c.createBufferSource(); noiseNode.buffer = buf; noiseNode.loop = true;
      filterNode = c.createBiquadFilter(); filterNode.type = 'bandpass'; filterNode.frequency.value = 1850; filterNode.Q.value = 2.4;
      gainNode = c.createGain(); gainNode.gain.value = 0.001;
      noiseNode.connect(filterNode); filterNode.connect(gainNode); gainNode.connect(c.destination);
      noiseNode.start(); scratching = true;
    }
    function modulateScratch(velocity) {
      if (!scratching || !ctx || !filterNode || !gainNode || !state.sfxOn) return;
      var v = Math.min(1, Math.max(0.05, velocity || 0.35));
      filterNode.frequency.setTargetAtTime(1400 + v * 1600, ctx.currentTime, 0.03);
      gainNode.gain.setTargetAtTime(0.015 + v * 0.045, ctx.currentTime, 0.03);
    }
    function stopScratch() {
      if (!scratching) return;
      try {
        if (gainNode && ctx) gainNode.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.02);
        if (noiseNode) noiseNode.stop(ctx ? ctx.currentTime + 0.05 : 0);
      } catch (e) {}
      noiseNode = null; filterNode = null; gainNode = null; scratching = false;
    }
    function playTone(f0, f1, dur, type, vol) {
      if (!state.sfxOn) return;
      var c = ensureCtx(); if (!c) return;
      var osc = c.createOscillator(), g = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(f0, c.currentTime);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, f1), c.currentTime + dur);
      g.gain.setValueAtTime(vol || 0.14, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
      osc.connect(g); g.connect(c.destination);
      osc.start(); osc.stop(c.currentTime + dur);
    }
    return {
      startScratch: startScratch, modulateScratch: modulateScratch, stopScratch: stopScratch,
      poof: function () { playTone(460, 120, 0.24, 'triangle', 0.14); },
      bonk: function () { playTone(190, 75, 0.28, 'sawtooth', 0.16); },
      chime: function () { playTone(587, 880, 0.18, 'sine', 0.14); setTimeout(function () { playTone(880, 1175, 0.22, 'sine', 0.14); }, 110); }
    };
  })();

  var PenDrawingEngine = (function () {
    var rafId = null, activeRunId = 0;
    function isElementActive(el) { return !!(el && el.isConnected && el.ownerDocument && el.ownerDocument.defaultView); }
    function renderPenSvg(tool, color) {
      var svg = document.getElementById('penSvg'), dot = document.getElementById('penInkDot');
      if (!svg) return;
      var ink = color || '#2563EB';
      if (dot) { dot.style.background = ink; dot.style.boxShadow = '0 0 8px ' + ink; }
      if (tool === 'stylus') {
        svg.innerHTML = '<g transform="rotate(32 0 0)"><polygon points="0,0 -2.6,-14 2.6,-14" fill="#334155"/><polygon points="0,0 -1.3,-6 1.3,-6" fill="' + ink + '"/><rect x="-3" y="-138" width="6" height="124" rx="3" fill="#E2E8F0" stroke="#64748B" stroke-width="0.9"/><rect x="-3" y="-26" width="6" height="6" fill="' + ink + '"/><rect x="-2.4" y="-146" width="4.8" height="9" rx="2.4" fill="#1E293B"/></g>';
      } else {
        svg.innerHTML = '<g transform="rotate(30 0 0)"><polygon points="0,0 -3.2,-11 3.2,-11" fill="' + ink + '"/><polygon points="-3.2,-11 -5.2,-26 5.2,-26 3.2,-11" fill="#F8FAFC" stroke="#475569" stroke-width="0.9"/><rect x="-5.2" y="-134" width="10.4" height="108" rx="4.2" fill="#FFFFFF" stroke="#334155" stroke-width="1"/><rect x="-5.2" y="-34" width="10.4" height="8" fill="' + ink + '"/><rect x="-5.2" y="-145" width="10.4" height="13" rx="3.5" fill="' + ink + '"/></g>';
      }
    }
    function toScreenPt(el, x, y) {
      if (!isElementActive(el)) return null;
      var ctm = el.getScreenCTM && el.getScreenCTM();
      if (!ctm) return null;
      return { x: ctm.a * x + ctm.c * y + ctm.e, y: ctm.b * x + ctm.d * y + ctm.f };
    }
    function movePen(x, y, drawing) {
      var ov = document.getElementById('penOverlay'), body = document.getElementById('penBody');
      if (!ov || !body) return;
      if (state.penTool === 'off') { ov.classList.remove('is-visible'); return; }
      ov.classList.add('is-visible');
      body.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      body.classList.toggle('is-drawing', !!drawing);
      body.classList.toggle('is-lifted', !drawing);
    }
    function hidePen() { var ov = document.getElementById('penOverlay'); if (ov) ov.classList.remove('is-visible'); SoundFX.stopScratch(); }
    function stop() { activeRunId++; if (rafId) cancelAnimationFrame(rafId); rafId = null; hidePen(); }
    function travelArc(fromPt, toPt, ms, runId) {
      return new Promise(function (resolve) {
        if (!fromPt || !toPt || state.penTool === 'off' || state.fxLevel === 'off') { if (toPt) movePen(toPt.x, toPt.y, false); return resolve(); }
        SoundFX.stopScratch();
        var start = performance.now(), lift = Math.min(34, Math.hypot(toPt.x - fromPt.x, toPt.y - fromPt.y) * 0.22);
        function tick(now) {
          if (runId !== activeRunId) return resolve();
          var t = Math.min(1, (now - start) / Math.max(40, ms));
          var ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          movePen(fromPt.x + (toPt.x - fromPt.x) * ease, fromPt.y + (toPt.y - fromPt.y) * ease - Math.sin(t * Math.PI) * lift, false);
          if (t < 1) rafId = requestAnimationFrame(tick); else resolve();
        }
        rafId = requestAnimationFrame(tick);
      });
    }
    function drawGeometryEl(el, speed, runId, lastPt) {
      return new Promise(function (resolve) {
        if (!isElementActive(el) || runId !== activeRunId) return resolve(lastPt);
        var stroke = el.getAttribute('stroke') || '#1E293B', hasStroke = stroke && stroke !== 'none', dash = el.getAttribute('stroke-dasharray'), len = 0;
        try { if (typeof el.getTotalLength === 'function') len = el.getTotalLength(); } catch (e) { len = 0; }
        if (!len || !hasStroke) {
          var bb; try { bb = el.getBBox(); } catch (e) { bb = null; }
          el.style.opacity = '1';
          if (!bb || !bb.width) return resolve(lastPt);
          renderPenSvg(state.penTool, el.getAttribute('fill') || '#2563EB');
          var p0 = toScreenPt(el, bb.x, bb.y + bb.height * 0.5), p1 = toScreenPt(el, bb.x + bb.width, bb.y + bb.height * 0.5);
          if (!p0 || !p1) return resolve(lastPt);
          travelArc(lastPt, p0, 75 / speed, runId).then(function () {
            if (runId !== activeRunId) return resolve(p1);
            SoundFX.startScratch();
            var dur = 160 / speed, t0 = performance.now();
            function tick(now) {
              if (runId !== activeRunId || !isElementActive(el)) return resolve(p1);
              var u = Math.min(1, (now - t0) / dur);
              var sx = p0.x + (p1.x - p0.x) * u, sy = p0.y + Math.sin(u * Math.PI * 5) * Math.min(11, bb.height * 0.32);
              movePen(sx, sy, true); SoundFX.modulateScratch(0.45);
              if (u < 1) rafId = requestAnimationFrame(tick); else { SoundFX.stopScratch(); resolve({ x: sx, y: sy }); }
            }
            rafId = requestAnimationFrame(tick);
          });
          return;
        }
        renderPenSvg(state.penTool, stroke);
        var sSvg = el.getPointAtLength(0), startScr = toScreenPt(el, sSvg.x, sSvg.y), useMask = !!dash && dash !== 'none', maskPath = null;
        if (useMask) {
          var rootSvg = document.getElementById('boardSvg');
          var defs = rootSvg.querySelector('defs') || rootSvg.insertBefore(document.createElementNS('http://www.w3.org/2000/svg', 'defs'), rootSvg.firstChild);
          var maskId = 'wtMask_' + Math.random().toString(36).slice(2, 8);
          var maskEl = document.createElementNS('http://www.w3.org/2000/svg', 'mask');
          maskEl.setAttribute('id', maskId); maskEl.setAttribute('maskUnits', 'userSpaceOnUse');
          maskPath = el.cloneNode(false);
          maskPath.removeAttribute('stroke-dasharray'); maskPath.setAttribute('stroke', '#FFFFFF'); maskPath.setAttribute('fill', 'none');
          maskPath.setAttribute('stroke-width', String((parseFloat(el.getAttribute('stroke-width')) || 2) + 4));
          maskPath.style.strokeDasharray = String(len); maskPath.style.strokeDashoffset = String(len);
          maskEl.appendChild(maskPath); defs.appendChild(maskEl);
          el.setAttribute('mask', 'url(#' + maskId + ')');
        } else { el.style.strokeDasharray = String(len); el.style.strokeDashoffset = String(len); }
        el.style.opacity = '1';
        travelArc(lastPt, startScr, 95 / speed, runId).then(function () {
          if (runId !== activeRunId || !isElementActive(el)) return resolve(startScr);
          SoundFX.startScratch();
          var dur = Math.min(620, Math.max(130, len * 1.25)) / speed, t0 = performance.now(), prevScr = startScr;
          function tick(now) {
            if (runId !== activeRunId || !isElementActive(el)) return resolve(prevScr);
            var u = Math.min(1, (now - t0) / dur), dist = len * u;
            if (useMask && maskPath) maskPath.style.strokeDashoffset = String(len - dist);
            else el.style.strokeDashoffset = String(len - dist);
            var pt = el.getPointAtLength(dist), scr = toScreenPt(el, pt.x, pt.y);
            if (scr) { movePen(scr.x, scr.y, true); SoundFX.modulateScratch(prevScr ? Math.hypot(scr.x - prevScr.x, scr.y - prevScr.y) / 14 : 0.4); prevScr = scr; }
            if (u < 1) rafId = requestAnimationFrame(tick);
            else { if (!useMask) { el.style.strokeDasharray = ''; el.style.strokeDashoffset = ''; } SoundFX.stopScratch(); resolve(prevScr); }
          }
          rafId = requestAnimationFrame(tick);
        });
      });
    }
    function drawTextEl(el, speed, runId, lastPt) {
      return new Promise(function (resolve) {
        if (!isElementActive(el) || runId !== activeRunId) return resolve(lastPt);
        var bb; try { bb = el.getBBox(); } catch (e) { bb = null; }
        el.style.opacity = '1';
        if (!bb || !bb.width || state.penTool === 'off') return resolve(lastPt);
        renderPenSvg(state.penTool, el.getAttribute('fill') || '#0F172A');
        var p0 = toScreenPt(el, bb.x, bb.y + bb.height * 0.72), p1 = toScreenPt(el, bb.x + bb.width, bb.y + bb.height * 0.72);
        if (!p0 || !p1) return resolve(lastPt);
        travelArc(lastPt, p0, 80 / speed, runId).then(function () {
          if (runId !== activeRunId) return resolve(p1);
          SoundFX.startScratch();
          var dur = Math.min(420, Math.max(120, bb.width * 1.3)) / speed, t0 = performance.now();
          function tick(now) {
            if (runId !== activeRunId || !isElementActive(el)) return resolve(p1);
            var u = Math.min(1, (now - t0) / dur);
            var sx = p0.x + (p1.x - p0.x) * u, sy = p0.y + Math.sin(u * Math.PI * 8) * 2.5;
            movePen(sx, sy, true); SoundFX.modulateScratch(0.42);
            if (u < 1) rafId = requestAnimationFrame(tick); else { SoundFX.stopScratch(); resolve({ x: sx, y: sy }); }
          }
          rafId = requestAnimationFrame(tick);
        });
      });
    }
    function animateStepGroup(groupEl, speed) {
      stop(); var runId = activeRunId;
      if (!isElementActive(groupEl)) return Promise.resolve();
      var all = Array.prototype.slice.call(groupEl.querySelectorAll('path, line, polyline, polygon, circle, ellipse, rect, text'));
      var outlines = [], details = [], fills = [], labels = [];
      all.forEach(function (el) {
        el.style.opacity = '0';
        var tag = el.tagName.toLowerCase();
        if (tag === 'text') labels.push(el);
        else if (el.getAttribute('stroke-dasharray')) details.push(el);
        else if (el.getAttribute('stroke') && el.getAttribute('stroke') !== 'none') outlines.push(el);
        else fills.push(el);
      });
      var ordered = outlines.concat(details, fills, labels);
      if (state.fxLevel === 'off') { ordered.forEach(function (el) { el.style.opacity = '1'; }); return Promise.resolve(); }
      var chain = Promise.resolve(null);
      ordered.forEach(function (el) {
        chain = chain.then(function (lastPt) {
          if (runId !== activeRunId) return lastPt;
          return el.tagName.toLowerCase() === 'text' ? drawTextEl(el, speed, runId, lastPt) : drawGeometryEl(el, speed, runId, lastPt);
        });
      });
      return chain.then(function () { if (runId === activeRunId) hidePen(); });
    }
    return { animateStepGroup: animateStepGroup, stop: stop, hidePen: hidePen };
  })();

  function renderMascot(expr) {
    var box = document.getElementById('wtMascotBox'); if (!box) return;
    box.className = 'state-' + (expr || 'idle');
    var isPriya = state.persona === 'priya', hair = isPriya ? '#1E293B' : '#334155', shirt = isPriya ? '#2563EB' : '#0F766E';
    var scold = expr === 'scolding', talk = expr === 'talking';
    var brows = scold ? '<line x1="25" y1="30" x2="36" y2="34" stroke="#0F172A" stroke-width="2.5"/><line x1="55" y1="30" x2="44" y2="34" stroke="#0F172A" stroke-width="2.5"/>' : '<path d="M25 32 Q31 29 36 32" stroke="#0F172A" stroke-width="1.8" fill="none"/><path d="M44 32 Q49 29 55 32" stroke="#0F172A" stroke-width="1.8" fill="none"/>';
    var mouth = scold ? '<ellipse cx="40" cy="49" rx="6" ry="4" fill="#B91C1C"/>' : talk ? '<ellipse cx="40" cy="48" rx="5" ry="3.5" fill="#1E293B"/>' : '<path d="M33 47 Q40 53 47 47" stroke="#0F172A" stroke-width="2" fill="none" stroke-linecap="round"/>';
    var prop = scold ? '<line x1="65" y1="68" x2="78" y2="26" stroke="#DC2626" stroke-width="3.2" stroke-linecap="round"/><circle cx="78" cy="24" r="3.5" fill="#DC2626"/>' : state.mode === 'lecture' ? '<line x1="64" y1="70" x2="78" y2="32" stroke="#475569" stroke-width="2.4" stroke-linecap="round"/>' : state.mode === 'caveman' ? '<path d="M26 18 L54 18" stroke="#FEF3C7" stroke-width="5" stroke-linecap="round"/><circle cx="25" cy="18" r="3.5" fill="#FEF3C7"/><circle cx="55" cy="18" r="3.5" fill="#FEF3C7"/>' : '';
    box.innerHTML = '<svg viewBox="0 0 82 92" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><path d="M16 88 Q40 62 64 88 Z" fill="' + shirt + '"/>' + (isPriya ? '<circle cx="40" cy="36" r="22" fill="' + hair + '"/>' : '') + '<circle cx="40" cy="38" r="18" fill="#FCD5B5" stroke="#0F172A" stroke-width="1.6"/><path d="M22 35 Q40 16 58 35 Q40 24 22 35 Z" fill="' + hair + '"/>' + brows + '<circle cx="32" cy="38" r="' + (scold ? 3.1 : 2.3) + '" fill="#0F172A"/><circle cx="48" cy="38" r="' + (scold ? 3.1 : 2.3) + '" fill="#0F172A"/>' + mouth + prop + '<text x="40" y="85" text-anchor="middle" font-size="9" font-weight="800" fill="#FFFFFF">' + (isPriya ? 'PRIYA' : 'JARVIS') + '</text></svg>';
  }

  function loadVoices() { if (global.speechSynthesis) state.voices = global.speechSynthesis.getVoices() || []; }
  function pickLockedVoice() {
    loadVoices();
    var targetLoc = state.lang === 'hi' ? 'hi' : state.lang === 'bn' ? 'bn' : 'en';
    var pool = state.voices.filter(function (v) { return (v.lang || '').toLowerCase().indexOf(targetLoc) === 0; });
    var fb = document.getElementById('wtVoiceFallbackPill');
    if (!pool.length) { if (fb) fb.classList.add('is-visible'); return state.voices[0] || null; }
    if (fb) fb.classList.remove('is-visible');
    var rx = state.persona === 'priya' ? /(female|heera|kalpana|priya|swara|tanishaa|lekha|neerja|veena|samantha|zira|google.*female|india.*female)/i : /(male|ravi|hemant|madhur|prabhat|bashkar|david|mark|daniel|alex|google.*male)/i;
    for (var i = 0; i < pool.length; i++) if (rx.test(pool[i].name)) return pool[i];
    return state.persona === 'jarvis' && pool.length > 1 ? pool[pool.length - 1] : pool[0];
  }
  function renderKaraokeText(text, activeWordIdx) {
    var pill = document.getElementById('wtCaptionPill'); if (!pill) return;
    var words = String(text || '').trim().split(/\s+/);
    pill.innerHTML = words.map(function (w, idx) { return '<span class="wt-word' + (idx === activeWordIdx ? ' is-spoken' : '') + '">' + w + '</span>'; }).join(' ');
  }
  function speakText(text, myGenId) {
    return new Promise(function (resolve) {
      renderKaraokeText(text, -1);
      if (!global.speechSynthesis || !text) { state.activeTimer = setTimeout(resolve, 1400); return; }
      try { global.speechSynthesis.cancel(); } catch (e) {}
      var u = new SpeechSynthesisUtterance(text), voice = pickLockedVoice();
      if (voice) u.voice = voice;
      u.lang = state.lang === 'hi' ? 'hi-IN' : state.lang === 'bn' ? 'bn-IN' : 'en-IN';
      u.rate = SPEEDS[state.speedIdx]; u.pitch = state.persona === 'priya' ? 1.12 : 0.88;
      var words = String(text).trim().split(/\s+/), done = false;
      function finish() { if (done) return; done = true; renderMascot('idle'); resolve(); }
      u.onstart = function () { if (myGenId === state.genId) renderMascot('talking'); };
      u.onboundary = function (ev) {
        if (myGenId !== state.genId) return;
        var charIdx = ev.charIndex || 0, acc = 0, wIdx = 0;
        for (var i = 0; i < words.length; i++) { if (acc + words[i].length >= charIdx) { wIdx = i; break; } acc += words[i].length + 1; }
        renderKaraokeText(text, wIdx);
      };
      u.onend = finish; u.onerror = finish;
      global.speechSynthesis.speak(u);
      state.activeTimer = setTimeout(finish, Math.max(2500, (words.length * 440) / SPEEDS[state.speedIdx] + 2500));
    });
  }

  function interruptAll() {
    state.genId++; state.isPlaying = false; state.isPaused = false;
    if (state.activeTimer) { clearTimeout(state.activeTimer); state.activeTimer = null; }
    if (state.abortCtrl) { try { state.abortCtrl.abort(); } catch (e) {} state.abortCtrl = null; }
    if (global.speechSynthesis) { try { global.speechSynthesis.cancel(); } catch (e) {} }
    PenDrawingEngine.stop(); renderMascot('idle'); updateTeachButton();
  }
  function updateTeachButton() {
    var btn = document.getElementById('wtTeachBtn'); if (!btn) return;
    if (state.isPlaying && !state.isPaused) { btn.textContent = '❚❚ Pause'; btn.classList.remove('is-hint-pulse'); }
    else if (state.isPaused) btn.textContent = '▶ Resume';
    else btn.textContent = '▶ Teach';
  }
  function getLoc(obj) { if (!obj) return ''; if (typeof obj === 'string') return obj; return obj[state.lang] || obj.en || ''; }
  function renderLessonBoard(lesson, stepIndex, animateCurrent) {
    var svg = document.getElementById('boardSvg'); if (!svg || !lesson) return Promise.resolve();
    var steps = lesson.steps || [], idx = Math.max(0, Math.min(stepIndex, steps.length - 1));
    state.stepIdx = idx;
    var stage = document.getElementById('canvasStage');
    stage.className = 'theme-' + state.mode + (lesson.isGeometry && state.geoGridOn ? ' theme-geo-grid' : '');
    document.getElementById('wtPaperBadge').textContent = (lesson.paper || 'UPSC') + ' · ' + (lesson.subject || '');
    document.getElementById('wtBoardTitle').textContent = state.mode === 'gossip' && lesson.gossipTitle ? getLoc(lesson.gossipTitle) : getLoc(lesson.title);
    document.getElementById('wtBoardSub').textContent = state.mode === 'gossip' && lesson.gossipSub ? getLoc(lesson.gossipSub) : getLoc(lesson.subtitle);
    document.getElementById('wtSideLessonName').textContent = getLoc(lesson.title);
    document.getElementById('wtStepCounter').textContent = (idx + 1) + '/' + Math.max(1, steps.length);
    document.getElementById('wtEcgHud').classList.toggle('is-visible', lesson.id === 'heart');
    document.getElementById('wtCsatBadge').classList.toggle('is-visible', lesson.paper === 'CSAT' || SmartBoardPlanner.isCsatOrMath(getLoc(lesson.title), lesson.subject));
    document.getElementById('wtGeoHud').classList.toggle('is-visible', !!lesson.isGeometry);
    if (lesson.geoFormula) document.getElementById('wtGeoFormula').textContent = lesson.geoFormula;
    var html = '';
    if (lesson.replacePerStep) html = '<g id="wtStepG_' + idx + '">' + (steps[idx] ? steps[idx].svg : '') + '</g>';
    else for (var i = 0; i <= idx; i++) html += '<g id="wtStepG_' + i + '">' + (steps[i] ? steps[i].svg : '') + '</g>';
    svg.innerHTML = html;
    document.querySelectorAll('.wt-step-card').forEach(function (c, i) { c.classList.toggle('is-active', i === idx); });
    if (animateCurrent) {
      if (lesson.id === 'ethanol' && idx === 2) SoundFX.bonk();
      return PenDrawingEngine.animateStepGroup(document.getElementById('wtStepG_' + idx), SPEEDS[state.speedIdx]);
    }
    return Promise.resolve();
  }
  function renderSidebar(lesson) {
    if (!lesson) return;
    var qText = getLoc(lesson.question), aText = getLoc(lesson.answer), tText = getLoc(lesson.trap);
    document.getElementById('wtQuestionText').textContent = qText;
    document.getElementById('wtAnswerText').textContent = aText;
    document.getElementById('wtTrapText').textContent = '⚠️ Prelims Trap: ' + tText;
    var fullBlob = qText + ' ' + aText + ' ' + tText + ' ' + (lesson.steps || []).map(function (s) { return getLoc(s.narration); }).join(' ');
    document.getElementById('wtSmartBoardTags').innerHTML = SmartBoardPlanner.extractBoardEntities(fullBlob).map(function (e) {
      return '<span class="wt-smart-tag">' + e.type + ': ' + e.value + '</span>';
    }).join('');
    var list = document.getElementById('wtStepList');
    list.innerHTML = (lesson.steps || []).map(function (st, i) {
      return '<div class="wt-step-card' + (i === state.stepIdx ? ' is-active' : '') + '" data-step-idx="' + i + '"><span class="wt-step-num">' + (i + 1) + '</span><div class="wt-step-body"><strong>' + getLoc(st.label) + '</strong><br/>' + getLoc(st.narration) + '</div></div>';
    }).join('');
    list.querySelectorAll('.wt-step-card').forEach(function (card) {
      card.onclick = function () { interruptAll(); var i = parseInt(card.getAttribute('data-step-idx'), 10); renderLessonBoard(lesson, i, true); renderKaraokeText(getLoc(lesson.steps[i].narration), -1); };
    });
    document.getElementById('wtQuizCard').classList.remove('is-open');
  }
  function playFromStep(startIdx) {
    var lesson = state.currentLesson; if (!lesson || !lesson.steps || !lesson.steps.length) return;
    interruptAll(); var myGen = state.genId; state.isPlaying = true; state.isPaused = false; updateTeachButton();
    function runStep(i) {
      if (myGen !== state.genId || !state.isPlaying) return;
      if (i >= lesson.steps.length) {
        state.isPlaying = false; updateTeachButton();
        renderKaraokeText(state.lang === 'hi' ? 'Lesson complete! "❓ Quiz / Ask Me" se test karein.' : state.lang === 'bn' ? 'Lesson sesh! "❓ Quiz / Ask Me" diye test korun.' : 'Lesson complete! Click "❓ Quiz / Ask Me" to test yourself.', -1);
        return;
      }
      var st = lesson.steps[i];
      Promise.all([renderLessonBoard(lesson, i, true), speakText(getLoc(st.narration), myGen)]).then(function () {
        if (myGen !== state.genId || !state.isPlaying || state.isPaused) return;
        runStep(i + 1);
      });
    }
    runStep(startIdx);
  }

  var SCOLD_LINES = {
    hi: ['Arre! Dhyan kahan hai tumhara? Abhi board par itna saaf diagram banakar samjhaya tha, phir bhi galat jawab de diya! UPSC Prelims mein aisi laparwahi seedha -0.66 negative marking le doobegi. Dubara board par dekho aur sahi logic samjho!','Ruko! Yeh kya tick kar diya? Abhi board par Prelims trap highlight kiya tha! Highlighted step par wapas focus karo!'],
    bn: ['Arey! Mon kothay tomar? Ekhuni board-e eto porishkar kore chobi enke bojhalam, tobuo bhul uttor dile! UPSC-te erokom bhul korle -0.66 negative marking hoye jabe — bhalo kore board-e dekho!','Thamo! Ekhuni board-e Prelims trap mark kore dilam, tarporo bhul option! Highlighted step-ta abar dekho!'],
    en: ['Hey! Where is your focus? I literally just drew and explained this right here on the board, and you still picked the wrong option! Silly slips like this cost -0.66 negative marks in UPSC Prelims. Look back at the highlighted diagram and fix it!','Hold on! We just marked that exact Prelims trap on the board! Check the highlighted step and pick the right answer!']
  };
  var PRAISE_LINES = { hi: 'Shabash! Bilkul sahi jawab. Prelims ke liye yeh concept pakka ho gaya!', bn: 'Darun! Ekdom thik uttor. Prelims-er jonno concept-ta pakka!', en: 'Spot on! Sharp focus — you nailed this UPSC concept!' };
  function openQuiz() {
    var lesson = state.currentLesson; if (!lesson || !lesson.quiz || !lesson.quiz.length) return;
    state.activeQuizIdx = 0; renderQuizItem(lesson.quiz[0]);
    document.getElementById('wtQuizCard').classList.add('is-open');
  }
  function renderQuizItem(q) {
    document.getElementById('wtQuizPrompt').textContent = getLoc(q.q);
    var optsEl = document.getElementById('wtQuizOptions'), fbEl = document.getElementById('wtQuizFeedback');
    fbEl.className = 'wt-quiz-feedback'; fbEl.textContent = '';
    var opts = q.options[state.lang] || q.options.en || [];
    optsEl.innerHTML = opts.map(function (o, idx) { return '<button type="button" class="wt-quiz-opt" data-opt-idx="' + idx + '">' + String.fromCharCode(65 + idx) + '. ' + o + '</button>'; }).join('');
    optsEl.querySelectorAll('.wt-quiz-opt').forEach(function (btn) {
      btn.onclick = function () {
        var picked = parseInt(btn.getAttribute('data-opt-idx'), 10);
        if (picked === q.correctIdx) {
          btn.classList.add('is-correct'); SoundFX.chime(); renderMascot('happy');
          fbEl.className = 'wt-quiz-feedback is-correct'; fbEl.textContent = '✅ ' + getLoc(q.why);
          interruptAll(); speakText(PRAISE_LINES[state.lang] || PRAISE_LINES.en, state.genId);
        } else {
          btn.classList.remove('is-wrong'); void btn.offsetWidth; btn.classList.add('is-wrong');
          SoundFX.bonk(); interruptAll(); renderMascot('scolding');
          if (typeof q.linkedStepIdx === 'number') renderLessonBoard(state.currentLesson, q.linkedStepIdx, false);
          var pool = SCOLD_LINES[state.lang] || SCOLD_LINES.en;
          fbEl.className = 'wt-quiz-feedback is-wrong'; fbEl.textContent = '⚠️ ' + getLoc(q.why);
          var scoldGen = state.genId;
          speakText(pool[Math.floor(Math.random() * pool.length)], scoldGen).then(function () { if (scoldGen === state.genId) renderMascot('idle'); });
        }
      };
    });
  }

  function buildSubjectDrawer() {
    var body = document.getElementById('wtDrawerBody'); if (!body) return;
    state.userOptional = detectLoginOptionalSubject();
    var groups = [
      { title: 'Prelims & General Science (9)', filter: function (l) { return l.paper === 'Science'; } },
      { title: 'Mains GS-I · History, Society & Geo (9)', filter: function (l) { return l.paper === 'GS-I'; } },
      { title: 'Mains GS-II · Polity, Gov & IR (5)', filter: function (l) { return l.paper === 'GS-II'; } },
      { title: 'Mains GS-III · Econ, Agri, Security & DM (5)', filter: function (l) { return l.paper === 'GS-III'; } },
      { title: 'Mains GS-IV · Ethics, Essay & CA (4)', filter: function (l) { return l.paper === 'GS-IV'; } },
      { title: 'CSAT 20s Tricks & Class 12 Math / Geometry (6)', filter: function (l) { return l.paper === 'CSAT' || l.isGeometry; } }
    ];
    var optName = state.userOptional || 'Auto-syncs from your Login Profile';
    var html = '<div class="wt-optional-card"><div class="wt-drawer-group-title" style="margin:0;color:#1D4ED8;">🎓 Your Login Optional Subject</div><div style="font-size:13.5px;font-weight:800;color:#0F172A;">' + optName + '</div><button type="button" class="wt-btn is-active" id="wtLaunchOptionalBtn" style="height:30px;font-size:12px;">' + (state.userOptional ? '✨ Open ' + state.userOptional + ' Live Board' : '➕ Ask Any Optional Topic') + '</button></div>';
    groups.forEach(function (g) {
      var items = state.lessons.filter(g.filter); if (!items.length) return;
      html += '<div><div class="wt-drawer-group-title"><span>' + g.title + '</span><span>' + items.length + '</span></div><div class="wt-drawer-list">';
      items.forEach(function (l) {
        var active = state.currentLesson && state.currentLesson.id === l.id ? ' is-active' : '';
        html += '<button type="button" class="wt-drawer-item' + active + '" data-lesson-id="' + l.id + '"><span>' + getLoc(l.title) + '</span><span class="wt-pill wt-pill-blue">' + l.paper + '</span></button>';
      });
      html += '</div></div>';
    });
    body.innerHTML = html;
    var optBtn = document.getElementById('wtLaunchOptionalBtn');
    if (optBtn) optBtn.onclick = function () {
      toggleDrawer(false);
      handleAskOrDraw(state.userOptional ? state.userOptional + ' Optional — Key Thinkers, Theories & PYQ Answer Structure' : 'UPSC Optional Paper I & II — High-Scoring Answer Framework', state.userOptional || 'Optional');
    };
    body.querySelectorAll('.wt-drawer-item').forEach(function (btn) {
      btn.onclick = function () { selectLessonById(btn.getAttribute('data-lesson-id')); toggleDrawer(false); };
    });
  }
  function toggleDrawer(open) {
    var bd = document.getElementById('wtDrawerBackdrop'), dr = document.getElementById('wtSubjectDrawer');
    if (!bd || !dr) return;
    if (open) buildSubjectDrawer();
    bd.classList.toggle('is-open', !!open); dr.classList.toggle('is-open', !!open);
  }

  var ALIAS_MAP = { hert: 'heart', hriday: 'heart', dil: 'heart', mansoon: 'monsoon', kranti: '1857', pythagors: 'pythagoras', dpsp: 'constitution', art110: 'polity', moneybill: 'polity', koshika: 'cell', prakash: 'photosynthesis', bijli: 'atom', raket: 'rocket', rbi: 'repo', sharab: 'ethanol', daru: 'ethanol' };
  function normQuery(q) {
    var s = String(q || '').toLowerCase().replace(/[^a-z0-9\u0900-\u097f\u0980-\u09ff\s]/g, ' ').trim();
    Object.keys(ALIAS_MAP).forEach(function (k) { if (s.indexOf(k) !== -1) s += ' ' + ALIAS_MAP[k]; });
    return s;
  }
  function searchAllSources(query, subjectFilter) {
    var q = normQuery(query);
    var combined = state.savedLessons.map(function (l) { return Object.assign({ _isSaved: true }, l); }).concat(state.lessons);
    return combined.filter(function (l) {
      if (subjectFilter && subjectFilter !== 'ALL') {
        if (subjectFilter === 'Prelims' && l.stage === 'mains') return false;
        else if (subjectFilter === 'Optional' && l.paper !== 'Optional') return false;
        else if (['Science', 'GS-I', 'GS-II', 'GS-III', 'GS-IV', 'CSAT'].indexOf(subjectFilter) !== -1 && l.paper !== subjectFilter) return false;
      }
      if (!q) return true;
      var hay = [l.id, l.paper, l.subject, l.title && l.title.en, l.title && l.title.hi, l.title && l.title.bn, l.question && l.question.en, (l.keywords || []).join(' ')].join(' ').toLowerCase();
      return q.split(/\s+/).filter(Boolean).some(function (t) { return hay.indexOf(t) !== -1; });
    }).slice(0, 6);
  }

  function setStatusBanner(text, cls) {
    var b = document.getElementById('wtStatusBanner'), t = document.getElementById('wtStatusText');
    if (b) b.className = 'wt-status-banner ' + (cls || 'is-offline');
    if (t) t.textContent = text;
  }
  function createSmartOfflineBoard(question, subject) {
    var isCsat = SmartBoardPlanner.isCsatOrMath(question, subject);
    var entities = SmartBoardPlanner.extractBoardEntities(question);
    var tagLine = entities.length ? entities.map(function (e) { return e.value; }).join(' • ') : 'Core Concept • Years • Articles';
    return {
      id: 'custom_' + Date.now(), paper: isCsat ? 'CSAT' : (subject || 'GS'), subject: subject || (isCsat ? 'CSAT Trick' : 'UPSC Board'), stage: 'both',
      title: { en: question.slice(0, 52), hi: question.slice(0, 52), bn: question.slice(0, 52) },
      subtitle: { en: isCsat ? '20-Second Exam Shortcut' : 'Structured Board Work', hi: isCsat ? '20-सेकंड शॉर्टकट ट्रिक' : 'बोर्ड वर्क व मुख्य तथ्य', bn: isCsat ? '২০-সেকেন্ড শর্টকাট ট্রিক' : 'বোর্ড ওয়ার্ক ও মূল তথ্য' },
      question: { en: question, hi: question, bn: question },
      answer: { en: isCsat ? 'Spot ratio/pattern → Apply 20s shortcut → Back-substitute options.' : 'Structure around Core Definition, Key Anchors (' + tagLine + '), and UPSC Way Forward.', hi: isCsat ? 'पैटर्न पहचानें → 20s शॉर्टकट लगाएँ → ऑप्शन एलिमिनेट करें।' : 'मुख्य तथ्य (' + tagLine + ') और निष्कर्ष के साथ उत्तर लिखें।', bn: isCsat ? 'প্যাটার্ন চিনুন → ২০ সেকেন্ডে শর্টকাট লাগান।' : 'মূল তথ্য (' + tagLine + ') সহ উত্তর সাজান।' },
      trap: { en: isCsat ? 'Avoid slow school derivations in CSAT.' : 'Double-check exact Years, Articles, Laws & Border Treaties.', hi: isCsat ? 'CSAT में लंबे डेरिवेशन से बचें।' : 'वर्ष, अनुच्छेद और संधियों में भ्रम न रखें।', bn: isCsat ? 'CSAT-এ বড় ডেরিভেশন এড়িয়ে চলুন।' : 'সাল, আর্টিকেল ও চুক্তির নাম গুলিয়ে ফেলবেন না।' },
      steps: [
        { label: { en: isCsat ? 'Step 1: 20s Trick Setup' : 'Step 1: Exam Demand & Anchors', hi: 'स्टेप 1: मुख्य बिंदु', bn: 'ধাপ ১: মূল বিষয়' }, narration: { en: 'Mapping the core exam demand for: ' + question, hi: 'आइए इस प्रश्न की UPSC मांग समझें: ' + question, bn: 'আসুন এই প্রশ্নের UPSC চাহিদা বুঝি: ' + question }, svg: '<rect x="45" y="45" width="810" height="90" rx="14" fill="#EFF6FF" stroke="#2563EB" stroke-width="2.5"/><text x="70" y="82" font-size="22" font-weight="700" fill="#1E3A8A">' + (isCsat ? '⚡ CSAT / 12th Math 20s Trick' : '📌 UPSC Smart Board Work') + '</text><text x="70" y="114" font-size="18" fill="#0F172A">' + question.replace(/[<>&"]/g, '').slice(0, 68) + '</text>' },
        { label: { en: isCsat ? 'Step 2: Direct Shortcut & Elimination' : 'Step 2: Scorable Facts & Takeaway', hi: 'स्टेप 2: सटीक हल / मुख्य तथ्य', bn: 'ধাপ ২: মূল সমাধান' }, narration: { en: isCsat ? 'Apply direct ratio/fraction trick and eliminate extreme options.' : 'Board-worthy exam anchors: ' + tagLine, hi: isCsat ? 'सीधे शॉर्टकट और एलिमिनेशन से 20 सेकंड में हल करें।' : 'बोर्ड पर मुख्य तथ्य: ' + tagLine, bn: isCsat ? 'সরাসরি শর্টকাট ও এলিমিনেশন দিয়ে ২০ সেকেন্ডে সমাধান।' : 'বোর্ডে জরুরি তথ্য: ' + tagLine }, svg: '<rect x="65" y="185" width="360" height="190" rx="12" fill="#FFFBEB" stroke="#D97706" stroke-width="2.5"/><text x="90" y="226" font-size="20" font-weight="700" fill="#92400E">' + (isCsat ? 'Shortcut Formula' : 'Key Anchors (Years/Art/Law)') + '</text><text x="90" y="266" font-size="17" fill="#1E293B">' + tagLine.replace(/[<>&"]/g, '').slice(0, 34) + '</text><rect x="465" y="185" width="365" height="190" rx="12" fill="#F0FDF4" stroke="#16A34A" stroke-width="2.5"/><text x="490" y="226" font-size="20" font-weight="700" fill="#166534">' + (isCsat ? 'Option Elimination' : 'Prelims / Mains Takeaway') + '</text><text x="490" y="266" font-size="17" fill="#1E293B">Verify keywords &amp; avoid -0.66 trap</text>' }
      ],
      quiz: [{ q: { en: 'What is the smartest UPSC approach for this topic?', hi: 'इस विषय के लिए सबसे स्मार्ट UPSC तरीका क्या है?', bn: 'এই বিষয়ের সেরা UPSC কৌশল কী?' }, options: { en: ['Key anchors & fast elimination', 'Random filler paragraphs', 'Skip PYQ analysis', 'Ignore negative marking'], hi: ['मुख्य तथ्य व सटीक एलिमिनेशन', 'लंबे अनावश्यक पैराग्राफ', 'PYQ छोड़ देना', 'नेगेटिव मार्किंग भूलना'], bn: ['মূল তথ্য ও এলিমিনেশন', 'অপ্রয়োজনীয় প্যারাগ্রাফ', 'PYQ বাদ দেওয়া', 'নেগেটিভ মার্কিং উপেক্ষা'] }, correctIdx: 0, linkedStepIdx: 1, why: { en: 'Structured anchors and fast elimination maximize accuracy.', hi: 'सटीक तथ्य और एलिमिनेशन स्कोर बढ़ाते हैं।', bn: 'সঠিক তথ্য ও এলিমিনেশন স্কোর বাড়ায়।' } }]
    };
  }
  function saveCustomLesson(lesson) {
    try {
      state.savedLessons = [lesson].concat(state.savedLessons.filter(function (x) { return x.id !== lesson.id; })).slice(0, 15);
      localStorage.setItem(STORAGE_KEYS.SAVED_LESSONS, JSON.stringify(state.savedLessons));
    } catch (e) {}
  }
  function handleAskOrDraw(question, subject) {
    var q = String(question || '').trim(); if (!q) return;
    state.currentTopic = q;
    var matches = searchAllSources(q, 'ALL');
    if (matches.length && q.length < 26) { selectLesson(matches[0]); playFromStep(0); return; }
    var endpoint = localStorage.getItem(STORAGE_KEYS.ENDPOINT) || '', apiKey = localStorage.getItem(STORAGE_KEYS.API_KEY) || '';
    if (!endpoint || !apiKey) {
      var off = createSmartOfflineBoard(q, subject); saveCustomLesson(off);
      setStatusBanner('Offline Smart Board · 0 API used', 'is-offline');
      selectLesson(off); playFromStep(0); return;
    }
    interruptAll(); state.abortCtrl = new AbortController();
    setStatusBanner('Drawing live via Isolated Whiteboard API...', '');
    fetch(endpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: state.abortCtrl.signal,
      body: JSON.stringify({ apiKey: apiKey, question: q, subject: subject, lang: state.lang, mode: state.mode, systemInstruction: SmartBoardPlanner.buildPromptRules(q, subject, state.lang, state.mode) })
    }).then(function (res) {
      if (res.status === 429 || res.status === 503) throw new Error('Isolated Whiteboard quota busy (HTTP ' + res.status + '). Switched to Offline Smart Board.');
      if (!res.ok) throw new Error('Isolated API error (HTTP ' + res.status + ').');
      return res.json();
    }).then(function (data) {
      var lesson = (data && data.steps && data.steps.length) ? data : createSmartOfflineBoard(q, subject);
      saveCustomLesson(lesson); setStatusBanner('Live Isolated AI Board · Saved locally', '');
      selectLesson(lesson); playFromStep(0);
    }).catch(function (err) {
      if (err && err.name === 'AbortError') return;
      setStatusBanner((err && err.message) || 'Offline fallback active (AI Faculty unaffected)', 'is-error');
      var fb = createSmartOfflineBoard(q, subject); selectLesson(fb); playFromStep(0);
    });
  }

  function initGeoLab() {
    var activeTab = 'pyth', vals = { a: 3, b: 4, central: 100, vertexDeg: 250, trans: 60 };
    function renderLab() {
      var svg = document.getElementById('wtGeoLabSvg'), out = document.getElementById('wtGeoLabReadout'), ctrls = document.getElementById('wtGeoLabControls');
      if (!svg || !out || !ctrls) return;
      if (activeTab === 'pyth') {
        var a = vals.a, b = vals.b, c = Math.sqrt(a * a + b * b), trip = Math.abs(c - Math.round(c)) < 0.001, sc = 24, x0 = 220, y0 = 260, x1 = x0 + b * sc, y1 = y0 - a * sc;
        svg.innerHTML = '<polygon points="' + x0 + ',' + y0 + ' ' + x1 + ',' + y0 + ' ' + x0 + ',' + y1 + '" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="3"/><rect x="' + x0 + '" y="' + (y0 - 16) + '" width="16" height="16" fill="none" stroke="#DC2626" stroke-width="2"/><text x="' + (x0 - 24) + '" y="' + ((y0 + y1) / 2) + '" font-size="16" font-weight="700">a=' + a + '</text><text x="' + ((x0 + x1) / 2) + '" y="' + (y0 + 24) + '" font-size="16" font-weight="700">b=' + b + '</text><text x="' + ((x0 + x1) / 2 + 12) + '" y="' + ((y0 + y1) / 2 - 8) + '" font-size="16" font-weight="700" fill="#DC2626">c=' + c.toFixed(2) + '</text>';
        out.textContent = a + '² + ' + b + '² = ' + (a * a + b * b) + ' → c = ' + c.toFixed(2) + (trip ? ' 🏆 CSAT Triplet!' : '');
        ctrls.innerHTML = '<label class="wt-field">Side a (' + a + ')<input type="range" min="2" max="9" value="' + a + '" id="glA"/></label><label class="wt-field">Side b (' + b + ')<input type="range" min="2" max="9" value="' + b + '" id="glB"/></label>';
        document.getElementById('glA').oninput = function (e) { vals.a = +e.target.value; renderLab(); };
        document.getElementById('glB').oninput = function (e) { vals.b = +e.target.value; renderLab(); };
      } else if (activeTab === 'circle') {
        var cx = 320, cy = 170, r = 115, half = (vals.central / 2) * Math.PI / 180;
        var ax = cx + r * Math.cos(Math.PI / 2 - half), ay = cy + r * Math.sin(Math.PI / 2 - half);
        var bx = cx + r * Math.cos(Math.PI / 2 + half), by = cy + r * Math.sin(Math.PI / 2 + half);
        var rad = vals.vertexDeg * Math.PI / 180, vx = cx + r * Math.cos(rad), vy = cy + r * Math.sin(rad);
        svg.innerHTML = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#FFF" stroke="#1D4ED8" stroke-width="3"/><polyline points="' + ax + ',' + ay + ' ' + cx + ',' + cy + ' ' + bx + ',' + by + '" fill="none" stroke="#DC2626" stroke-width="2.5"/><polyline points="' + ax + ',' + ay + ' ' + vx + ',' + vy + ' ' + bx + ',' + by + '" fill="none" stroke="#16A34A" stroke-width="2.5"/><circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#DC2626"/><text x="' + (cx - 14) + '" y="' + (cy + 24) + '" font-size="14" font-weight="700" fill="#DC2626">' + vals.central + '°</text><text x="' + (vx - 12) + '" y="' + (vy - 10) + '" font-size="14" font-weight="700" fill="#16A34A">' + (vals.central / 2) + '°</text>';
        out.textContent = 'Central = ' + vals.central + '° = 2 × Inscribed (' + (vals.central / 2) + '°)' + (vals.central === 180 ? ' ⭐ Thales 90°!' : '');
        ctrls.innerHTML = '<label class="wt-field">Central Arc (' + vals.central + '°)<input type="range" min="40" max="180" step="2" value="' + vals.central + '" id="glC"/></label><label class="wt-field">Slide Vertex C<input type="range" min="210" max="330" value="' + vals.vertexDeg + '" id="glV"/></label>';
        document.getElementById('glC').oninput = function (e) { vals.central = +e.target.value; renderLab(); };
        document.getElementById('glV').oninput = function (e) { vals.vertexDeg = +e.target.value; renderLab(); };
      } else {
        var ang = vals.trans, sup = 180 - ang, dx = 140 / Math.tan(ang * Math.PI / 180);
        svg.innerHTML = '<line x1="90" y1="110" x2="550" y2="110" stroke="#1E293B" stroke-width="3"/><line x1="90" y1="230" x2="550" y2="230" stroke="#1E293B" stroke-width="3"/><line x1="' + (320 - dx) + '" y1="30" x2="' + (320 + dx) + '" y2="310" stroke="#DC2626" stroke-width="3"/><text x="342" y="102" font-size="15" font-weight="700" fill="#2563EB">' + ang + '°</text><text x="275" y="102" font-size="15" font-weight="700" fill="#D97706">' + sup + '°</text><text x="342" y="222" font-size="15" font-weight="700" fill="#2563EB">' + ang + '° (F/Z)</text><text x="275" y="222" font-size="15" font-weight="700" fill="#D97706">' + sup + '° (U=180°)</text>';
        out.textContent = 'Acute = ' + ang + '° | Obtuse = ' + sup + '° | Co-interior (U) = 180°';
        ctrls.innerHTML = '<label class="wt-field">Transversal Angle (' + ang + '°)<input type="range" min="30" max="150" value="' + ang + '" id="glT"/></label>';
        document.getElementById('glT').oninput = function (e) { vals.trans = +e.target.value; renderLab(); };
      }
    }
    document.querySelectorAll('[data-geo-tab]').forEach(function (btn) {
      btn.onclick = function () { activeTab = btn.getAttribute('data-geo-tab'); document.querySelectorAll('[data-geo-tab]').forEach(function (b) { b.classList.toggle('is-active', b === btn); }); renderLab(); };
    });
    renderLab();
  }

  function selectLesson(lesson) {
    if (!lesson) return;
    interruptAll(); state.currentLesson = lesson; state.currentTopic = getLoc(lesson.title); state.stepIdx = 0;
    renderSidebar(lesson); renderLessonBoard(lesson, 0, false);
    renderKaraokeText(getLoc(lesson.steps && lesson.steps[0] && lesson.steps[0].narration), -1);
  }
  function selectLessonById(id) {
    var found = state.lessons.concat(state.savedLessons).find(function (l) { return l.id === id; });
    if (found) selectLesson(found);
  }
  function exportBoardPng() {
    var svg = document.getElementById('boardSvg'); if (!svg) return;
    var img = new Image();
    img.onload = function () {
      var c = document.createElement('canvas'); c.width = 1800; c.height = 1080;
      var ctx = c.getContext('2d'); ctx.fillStyle = '#FBF7EE'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      var a = document.createElement('a'); a.download = (state.currentLesson ? state.currentLesson.id : 'whiteboard') + '.png';
      a.href = c.toDataURL('image/png'); a.click();
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  }
  function startVoiceInput(onText) {
    var SR = global.SpeechRecognition || global.webkitSpeechRecognition; if (!SR) return;
    interruptAll();
    var rec = new SR(); rec.lang = state.lang === 'hi' ? 'hi-IN' : state.lang === 'bn' ? 'bn-IN' : 'en-IN'; rec.interimResults = false;
    rec.onresult = function (ev) { var t = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : ''; if (t) onText(t); };
    rec.start();
  }
  function populateAskDropdown() {
    var sel = document.getElementById('askSubjectSelect'); if (!sel) return;
    state.userOptional = detectLoginOptionalSubject();
    var opt = state.userOptional ? '<option value="' + state.userOptional + '">🎓 Optional: ' + state.userOptional + '</option>' : '';
    sel.innerHTML = '<option value="GS-I">GS-I (History / Society / Geography)</option><option value="GS-II">GS-II (Polity / Governance / IR)</option><option value="GS-III">GS-III (Economy / Sci / Env / Security)</option><option value="GS-IV">GS-IV (Ethics / Case Study / Essay)</option><option value="CSAT">⚡ CSAT / Reasoning / Class 12 Math</option>' + opt;
  }
  function renderSyllabusModal() {
    var grid = document.getElementById('wtSyllabusGrid');
    var q = (document.getElementById('wtModalSearchInput').value || '').toLowerCase();
    var pf = document.getElementById('wtModalPaperFilter').value;
    var items = state.lessons.filter(function (l) {
      if (pf !== 'ALL' && l.paper !== pf && !(pf === 'Geometry' && l.isGeometry)) return false;
      if (!q) return true;
      return (getLoc(l.title) + ' ' + l.subject + ' ' + (l.keywords || []).join(' ')).toLowerCase().indexOf(q) !== -1;
    });
    grid.innerHTML = items.map(function (l) {
      return '<div class="wt-syl-item" data-id="' + l.id + '"><div style="font-size:13px;font-weight:700;">' + getLoc(l.title) + '</div><div style="font-size:11px;color:#475569;margin-top:3px;">' + l.paper + ' · ' + l.subject + '</div></div>';
    }).join('');
    grid.querySelectorAll('.wt-syl-item').forEach(function (el) {
      el.onclick = function () { document.getElementById('wtSyllabusModal').classList.remove('is-open'); selectLessonById(el.getAttribute('data-id')); };
    });
  }
  function bindEvents() {
    document.getElementById('wtDrawerOpenBtn').onclick = function () { toggleDrawer(true); };
    document.getElementById('wtDrawerCloseBtn').onclick = function () { toggleDrawer(false); };
    document.getElementById('wtDrawerBackdrop').onclick = function () { toggleDrawer(false); };
    document.querySelectorAll('.wt-mode-tab').forEach(function (tab) {
      tab.onclick = function () {
        var nm = tab.getAttribute('data-mode'); if (nm === state.mode) return;
        state.mode = nm;
        document.querySelectorAll('.wt-mode-tab').forEach(function (t) { t.classList.toggle('is-active', t === tab); });
        document.getElementById('wtModeBadge').textContent = { gossip: '💬 Gossip Mode', lecture: '🎓 Lecture Mode', caveman: '🦴 Caveman Mode' }[nm];
        SoundFX.poof();
        var poof = document.getElementById('wtPoofOverlay'); poof.classList.remove('is-poofing'); void poof.offsetWidth; poof.classList.add('is-poofing');
        renderMascot('idle'); if (state.currentLesson) renderLessonBoard(state.currentLesson, state.stepIdx, false);
      };
    });
    document.getElementById('wtPenToolSelect').onchange = function (e) { state.penTool = e.target.value; };
    document.getElementById('wtSfxBtn').onclick = function (e) { state.sfxOn = !state.sfxOn; e.target.classList.toggle('is-active', state.sfxOn); e.target.textContent = state.sfxOn ? '🔊 Pen SFX: ON' : '🔇 Pen SFX: OFF'; };
    document.getElementById('wtLangSelect').onchange = function (e) { interruptAll(); state.lang = e.target.value; if (state.currentLesson) { renderSidebar(state.currentLesson); renderLessonBoard(state.currentLesson, state.stepIdx, false); } };
    document.getElementById('wtTutorBtn').onclick = function (e) { state.persona = state.persona === 'priya' ? 'jarvis' : 'priya'; e.target.textContent = state.persona === 'priya' ? '👩 Priya' : '👨 Jarvis'; renderMascot('idle'); };
    document.getElementById('wtFxSelect').onchange = function (e) { state.fxLevel = e.target.value; };
    document.getElementById('wtZoomBtn').onclick = function () { document.getElementById('wtWorkspace').classList.toggle('is-zoomed'); };
    document.getElementById('wtTeachBtn').onclick = function () {
      if (state.isPlaying && !state.isPaused) { state.isPaused = true; if (global.speechSynthesis) global.speechSynthesis.pause(); PenDrawingEngine.stop(); updateTeachButton(); }
      else if (state.isPaused) { state.isPaused = false; if (global.speechSynthesis) global.speechSynthesis.resume(); updateTeachButton(); }
      else playFromStep(state.stepIdx);
    };
    document.getElementById('wtPrevBtn').onclick = function () { interruptAll(); if (state.currentLesson) renderLessonBoard(state.currentLesson, Math.max(0, state.stepIdx - 1), true); };
    document.getElementById('wtNextBtn').onclick = function () { interruptAll(); if (state.currentLesson) renderLessonBoard(state.currentLesson, Math.min(state.currentLesson.steps.length - 1, state.stepIdx + 1), true); };
    document.getElementById('wtReplayPenBtn').onclick = function () { interruptAll(); if (state.currentLesson) renderLessonBoard(state.currentLesson, state.stepIdx, true); };
    document.getElementById('wtSpeedBtn').onclick = function (e) { state.speedIdx = (state.speedIdx + 1) % SPEEDS.length; e.target.textContent = SPEEDS[state.speedIdx] + 'x'; };
    document.getElementById('wtWaitBtn').onclick = interruptAll;
    document.getElementById('wtMicBtn').onclick = function () {
      startVoiceInput(function (cmd) {
        if (/caveman/i.test(cmd)) { document.querySelector('[data-mode="caveman"]').click(); return; }
        if (/hindi|हिन्दी/i.test(cmd)) { document.getElementById('wtLangSelect').value = 'hi'; document.getElementById('wtLangSelect').dispatchEvent(new Event('change')); return; }
        handleAskOrDraw(cmd, document.getElementById('askSubjectSelect').value);
      });
    };
    var sInput = document.getElementById('questionSearchInput'), sClear = document.getElementById('wtSearchClearBtn'), sDrop = document.getElementById('searchDropdown'), sTimer = null;
    function runSearch() {
      var q = sInput.value.trim(); sClear.classList.toggle('is-visible', !!q);
      if (!q) { sDrop.classList.remove('is-open'); return; }
      var res = searchAllSources(q, document.getElementById('wtSearchSubjectPill').value);
      sDrop.innerHTML = res.map(function (l) {
        return '<div class="wt-sd-item" data-id="' + l.id + '"><div><div class="wt-sd-title">' + getLoc(l.title) + '</div><div class="wt-sd-sub">' + getLoc(l.question).slice(0, 75) + '</div></div><div class="wt-sd-badges"><span class="wt-pill wt-pill-blue">' + l.paper + '</span>' + (l._isSaved ? '<span class="wt-pill wt-pill-green">Saved · 0 API</span>' : '') + '</div></div>';
      }).join('') + '<div class="wt-sd-item" data-draw="1"><div class="wt-sd-title">✨ Draw Live Board for: "' + q.replace(/[<>&"]/g, '') + '"</div><span class="wt-pill wt-pill-amber">Ask AI</span></div>';
      sDrop.classList.add('is-open');
      sDrop.querySelectorAll('.wt-sd-item').forEach(function (it) {
        it.onclick = function () { sDrop.classList.remove('is-open'); if (it.getAttribute('data-draw')) handleAskOrDraw(q, document.getElementById('askSubjectSelect').value); else { selectLessonById(it.getAttribute('data-id')); playFromStep(0); } };
      });
    }
    sInput.oninput = function () { clearTimeout(sTimer); sTimer = setTimeout(runSearch, 120); };
    sClear.onclick = function () { sInput.value = ''; sClear.classList.remove('is-visible'); sDrop.classList.remove('is-open'); };
    document.getElementById('wtSearchSubmitBtn').onclick = function () { sDrop.classList.remove('is-open'); handleAskOrDraw(sInput.value, document.getElementById('wtSearchSubjectPill').value); };
    document.getElementById('wtSearchMicBtn').onclick = function () { startVoiceInput(function (t) { sInput.value = t; runSearch(); }); };
    document.getElementById('wtAskDrawBtn').onclick = function () { handleAskOrDraw(document.getElementById('wtAskInput').value, document.getElementById('askSubjectSelect').value); };
    document.getElementById('wtDrawFreshBtn').onclick = function () { if (state.currentTopic) handleAskOrDraw(state.currentTopic, document.getElementById('askSubjectSelect').value); };
    document.getElementById('wtQuizTriggerBtn').onclick = openQuiz;
    document.getElementById('wtQuizCloseBtn').onclick = function () { document.getElementById('wtQuizCard').classList.remove('is-open'); };
    document.getElementById('wtExportPngBtn').onclick = exportBoardPng;
    document.getElementById('wtGeoGridToggle').onclick = function (e) { state.geoGridOn = !state.geoGridOn; e.target.textContent = state.geoGridOn ? 'Grid: ON' : 'Grid: OFF'; if (state.currentLesson) renderLessonBoard(state.currentLesson, state.stepIdx, false); };
    document.getElementById('wtOpenGeoLabBtn').onclick = function () { initGeoLab(); document.getElementById('wtGeoLabModal').classList.add('is-open'); };
    document.getElementById('wtSyllabusBtn').onclick = function () { renderSyllabusModal(); document.getElementById('wtSyllabusModal').classList.add('is-open'); };
    document.getElementById('wtApiBtn').onclick = function () {
      document.getElementById('wtApiEndpointInput').value = localStorage.getItem(STORAGE_KEYS.ENDPOINT) || '';
      document.getElementById('wtApiKeyInput').value = localStorage.getItem(STORAGE_KEYS.API_KEY) || '';
      document.getElementById('wtApiModal').classList.add('is-open');
    };
    document.getElementById('wtApiSaveBtn').onclick = function () {
      localStorage.setItem(STORAGE_KEYS.ENDPOINT, document.getElementById('wtApiEndpointInput').value.trim());
      localStorage.setItem(STORAGE_KEYS.API_KEY, document.getElementById('wtApiKeyInput').value.trim());
      document.getElementById('wtApiModal').classList.remove('is-open');
      setStatusBanner('Isolated Whiteboard API Saved', '');
    };
    document.getElementById('wtApiClearBtn').onclick = function () {
      localStorage.removeItem(STORAGE_KEYS.ENDPOINT); localStorage.removeItem(STORAGE_KEYS.API_KEY);
      document.getElementById('wtApiModal').classList.remove('is-open');
      setStatusBanner('Offline Smart Board · 0 API used', 'is-offline');
    };
    document.querySelectorAll('[data-wt-close]').forEach(function (b) {
      b.onclick = function () { document.getElementById(b.getAttribute('data-wt-close')).classList.remove('is-open'); };
    });
  }

  var initialized = false;
  function init(mountSelector) {
    if (initialized) { populateAskDropdown(); return; }
    initialized = true;
    global.WTClassroomShell.mountShell(mountSelector);
    try { state.savedLessons = JSON.parse(localStorage.getItem(STORAGE_KEYS.SAVED_LESSONS) || '[]'); } catch (e) { state.savedLessons = []; }
    state.lessons = global.WT_LESSONS_38 || [];
    if (global.speechSynthesis) { loadVoices(); global.speechSynthesis.onvoiceschanged = loadVoices; }
    populateAskDropdown(); bindEvents();
    document.getElementById('wtModalSearchInput').oninput = renderSyllabusModal;
    document.getElementById('wtModalPaperFilter').onchange = renderSyllabusModal;
    renderMascot('idle');
    if (state.lessons.length) selectLesson(state.lessons[0]);
  }

  global.WTClassroomEngine = { init: init, interruptAll: interruptAll, selectLessonById: selectLessonById };
})(window);
