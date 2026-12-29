/* ==========================================================================
   UPSC Mon v31.7 — Live AI Classroom Shell & Isolated Stylesheet
   - 100% Isolated from AI Faculty chat, global search, and MASTER_AI_KEY
   - No top subject strip above whiteboard; replaced by ☰ 3-Bar Subject Drawer
   - Root-level mounting for #penOverlay, Drawer, Syllabus (38), API & Geo Lab
   ========================================================================== */
(function (global) {
  'use strict';

  function ensureClassroomFonts() {
    if (document.getElementById('wtClassroomFonts')) return;
    var link = document.createElement('link');
    link.id = 'wtClassroomFonts';
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Fredoka:wght@600;700&family=Inter:wght@400;600;700;800&family=Kalam:wght@400;700&family=Noto+Sans+Bengali:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&family=Patrick+Hand&display=swap';
    document.head.appendChild(link);
  }

  function injectClassroomStyles() {
    if (document.getElementById('wtClassroomStyles')) return;
    var st = document.createElement('style');
    st.id = 'wtClassroomStyles';
    st.textContent = `
:root {
  --wt-bg-gossip: #FBF7EE;
  --wt-bg-lecture: #F6F4EE;
  --wt-bg-caveman: #EFE1C4;
  --wt-ink: #1E2430;
  --wt-muted: #5B6475;
  --wt-accent: #2563EB;
  --wt-border: rgba(30, 36, 48, 0.14);
  --wt-shadow: 0 10px 28px rgba(15, 23, 42, 0.10);
  --wt-font-ui: 'Inter', 'Noto Sans Devanagari', 'Noto Sans Bengali', system-ui, sans-serif;
  --wt-font-hand: 'Caveat', 'Kalam', 'Noto Sans Devanagari', 'Noto Sans Bengali', cursive;
  --wt-font-board: 'Patrick Hand', 'Kalam', 'Noto Sans Devanagari', 'Noto Sans Bengali', sans-serif;
  --wt-font-fun: 'Fredoka', 'Noto Sans Devanagari', 'Noto Sans Bengali', sans-serif;
}
.wt-root, .wt-root * { box-sizing: border-box; }
.wt-root {
  position: relative; display: flex; flex-direction: column; width: 100%;
  min-height: 74vh; background: #F1F5F9; color: var(--wt-ink);
  font-family: var(--wt-font-ui); overflow-x: hidden; border-radius: 14px;
}
.wt-toolbar {
  display: flex; align-items: center; justify-content: space-between; gap: 6px;
  padding: 7px 10px; background: #FFFFFF; border-bottom: 1px solid var(--wt-border);
  flex-wrap: wrap; z-index: 25;
}
.wt-toolbar-left, .wt-toolbar-center, .wt-toolbar-right {
  display: flex; align-items: center; gap: 5px; flex-wrap: wrap;
}
.wt-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 4px;
  height: 31px; padding: 0 9px; border: 1px solid var(--wt-border); border-radius: 8px;
  background: #FFFFFF; color: var(--wt-ink); font-size: 12px; font-weight: 600;
  cursor: pointer; transition: background .15s, border-color .15s, transform .12s; white-space: nowrap;
}
.wt-btn:hover { background: #F8FAFC; border-color: rgba(37, 99, 235, 0.45); }
.wt-btn:active { transform: scale(0.97); }
.wt-btn.is-active { background: var(--wt-accent); color: #FFFFFF; border-color: var(--wt-accent); }
.wt-btn-syllabus { background: #0F172A; color: #FFFFFF; border-color: #0F172A; }
.wt-btn-syllabus:hover { background: #1E293B; }
.wt-mode-tabs {
  display: inline-flex; background: #F1F5F9; padding: 3px; border-radius: 10px;
  border: 1px solid var(--wt-border); gap: 2px;
}
.wt-mode-tab {
  border: none; background: transparent; padding: 4px 11px; border-radius: 7px;
  font-size: 12px; font-weight: 700; color: var(--wt-muted); cursor: pointer; transition: all .18s ease;
}
.wt-mode-tab.is-active { background: #FFFFFF; color: var(--wt-ink); box-shadow: 0 1px 4px rgba(15, 23, 42, 0.12); }
.wt-select {
  height: 31px; padding: 0 7px; border-radius: 8px; border: 1px solid var(--wt-border);
  background: #FFFFFF; color: var(--wt-ink); font-size: 12px; font-weight: 600; cursor: pointer;
}
#classroomSearchBar {
  position: relative; display: flex; align-items: center; gap: 6px;
  padding: 6px 10px; background: #F8FAFC; border-bottom: 1px solid var(--wt-border); z-index: 42;
}
.wt-search-wrap {
  position: relative; display: flex; align-items: center; flex: 1; gap: 5px;
  background: #FFFFFF; border: 1.5px solid rgba(37, 99, 235, 0.28); border-radius: 10px;
  padding: 3px 6px; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
}
.wt-search-wrap:focus-within { border-color: var(--wt-accent); box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14); }
#wtSearchSubjectPill {
  max-width: 145px; height: 28px; border: none; background: #EFF6FF; color: #1D4ED8;
  border-radius: 7px; font-size: 11.5px; font-weight: 700; padding: 0 6px; cursor: pointer;
}
#questionSearchInput {
  flex: 1; min-width: 110px; height: 29px; border: none; outline: none; background: transparent;
  font-size: 13px; color: var(--wt-ink); font-family: var(--wt-font-ui);
}
.wt-search-clear {
  display: none; width: 22px; height: 22px; border-radius: 50%; border: none;
  background: #E2E8F0; color: #334155; font-size: 14px; font-weight: 700; cursor: pointer;
  align-items: center; justify-content: center;
}
.wt-search-clear.is-visible { display: inline-flex; }
.wt-search-mic {
  width: 29px; height: 29px; border-radius: 8px; border: 1px solid var(--wt-border);
  background: #F8FAFC; cursor: pointer; font-size: 13px;
}
.wt-search-mic.is-listening { background: #FEE2E2; border-color: #DC2626; animation: wtPulseRing 1.1s infinite; }
.wt-search-submit {
  height: 29px; padding: 0 11px; border: none; border-radius: 8px; background: var(--wt-accent);
  color: #FFFFFF; font-size: 12px; font-weight: 700; cursor: pointer; white-space: nowrap;
}
#searchDropdown {
  position: absolute; top: calc(100% + 4px); left: 10px; right: 10px; max-height: 320px;
  overflow-y: auto; background: #FFFFFF; border: 1px solid rgba(15, 23, 42, 0.16);
  border-radius: 12px; box-shadow: 0 18px 36px rgba(15, 23, 42, 0.18); z-index: 42; display: none;
}
#searchDropdown.is-open { display: block; }
.wt-sd-item {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 10px;
  padding: 9px 12px; border-bottom: 1px solid #F1F5F9; cursor: pointer; transition: background .12s;
}
.wt-sd-item:hover { background: #EFF6FF; }
.wt-sd-item:last-child { border-bottom: none; }
.wt-sd-title { font-size: 12.5px; font-weight: 700; color: var(--wt-ink); }
.wt-sd-sub { font-size: 11px; color: var(--wt-muted); margin-top: 2px; }
.wt-sd-badges { display: flex; gap: 4px; flex-shrink: 0; }
.wt-pill { display: inline-flex; align-items: center; padding: 2px 7px; border-radius: 999px; font-size: 10.5px; font-weight: 700; background: #E2E8F0; color: #1E293B; }
.wt-pill-blue { background: #DBEAFE; color: #1D4ED8; }
.wt-pill-green { background: #DCFCE7; color: #15803D; }
.wt-pill-amber { background: #FEF3C7; color: #B45309; }
.wt-pill-red { background: #FEE2E2; color: #B91C1C; }
.wt-workspace {
  display: grid; grid-template-columns: minmax(0, 1.58fr) minmax(300px, 0.76fr);
  gap: 8px; padding: 8px; flex: 1; min-height: 0;
}
.wt-workspace.is-zoomed { grid-template-columns: 1fr; }
.wt-workspace.is-zoomed #wtSidebar { display: none; }
#canvasStage {
  position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center;
  padding: 46px 8px 72px; border-radius: 16px; border: 1.5px solid var(--wt-border);
  box-shadow: var(--wt-shadow); overflow: hidden; min-height: 520px;
  background-color: var(--wt-bg-gossip);
  background-image: radial-gradient(rgba(30, 41, 59, 0.14) 1px, transparent 1px);
  background-size: 20px 20px; transition: background-color .25s ease;
}
#canvasStage.theme-gossip { background-color: var(--wt-bg-gossip); background-image: radial-gradient(rgba(146, 64, 14, 0.13) 1px, transparent 1px); }
#canvasStage.theme-lecture { background-color: var(--wt-bg-lecture); background-image: radial-gradient(rgba(30, 41, 59, 0.15) 1px, transparent 1px); }
#canvasStage.theme-caveman { background-color: var(--wt-bg-caveman); background-image: radial-gradient(rgba(120, 53, 15, 0.14) 1px, transparent 1px), linear-gradient(135deg, rgba(180, 83, 9, 0.05) 0%, transparent 60%); }
#canvasStage.theme-geo-grid {
  background-color: #EEF6FF;
  background-image: linear-gradient(rgba(37,99,235,.13) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,.13) 1px, transparent 1px), linear-gradient(rgba(37,99,235,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,.06) 1px, transparent 1px);
  background-size: 80px 80px, 80px 80px, 20px 20px, 20px 20px;
}
.wt-board-header-left { position: absolute; top: 8px; left: 12px; display: flex; flex-direction: column; gap: 2px; z-index: 12; max-width: 62%; pointer-events: none; }
.wt-board-badges { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
.wt-board-title { font-family: var(--wt-font-hand); font-size: 22px; font-weight: 700; line-height: 1.1; color: #0F172A; }
.wt-board-sub { font-family: var(--wt-font-board); font-size: 12.5px; color: #475569; line-height: 1.15; }
.wt-board-header-right { position: absolute; top: 8px; right: 12px; display: flex; align-items: center; gap: 6px; z-index: 14; }
.wt-hud-pill { display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 999px; background: rgba(255,255,255,.92); border: 1px solid var(--wt-border); font-size: 11px; font-weight: 700; color: #0F172A; backdrop-filter: blur(4px); }
#wtEcgHud { display: none; background: #0F172A; color: #4ADE80; border-color: #166534; }
#wtEcgHud.is-visible { display: inline-flex; }
.wt-ecg-dot { width: 7px; height: 7px; border-radius: 50%; background: #EF4444; animation: wtHeartbeat .83s infinite; }
#wtCsatBadge { display: none; background: #FEF3C7; color: #92400E; border-color: #F59E0B; }
#wtCsatBadge.is-visible { display: inline-flex; }
#wtGeoHud { display: none; position: absolute; top: 44px; right: 12px; z-index: 14; background: rgba(255,255,255,.94); border: 1.5px solid #93C5FD; border-radius: 10px; padding: 5px 8px; gap: 6px; align-items: center; box-shadow: 0 4px 12px rgba(37,99,235,.12); }
#wtGeoHud.is-visible { display: flex; }
.wt-geo-formula { font-family: var(--wt-font-board); font-size: 12px; font-weight: 700; color: #1D4ED8; }
.wt-svg-frame { width: 94%; height: 92%; max-width: 1240px; max-height: 760px; display: flex; align-items: center; justify-content: center; position: relative; }
#boardSvg { width: 100%; height: 100%; max-width: 1240px; max-height: 760px; overflow: visible; user-select: none; }
#boardSvg text { font-family: var(--wt-font-board); }
#wtPoofOverlay { position: absolute; inset: 0; pointer-events: none; display: flex; align-items: center; justify-content: center; opacity: 0; z-index: 30; }
#wtPoofOverlay.is-poofing { animation: wtPoofAnim .6s ease-out forwards; }
.wt-poof-cloud { padding: 14px 32px; border-radius: 999px; background: radial-gradient(circle, #FFF 45%, rgba(255,255,255,.82) 100%); box-shadow: 0 0 40px 18px rgba(255,255,255,.9); font-family: var(--wt-font-fun); font-size: 30px; font-weight: 800; color: #1D4ED8; }
#wtCaptionPill { position: absolute; bottom: 58px; left: 50%; transform: translateX(-50%); max-width: min(86%, 720px); padding: 6px 13px; border-radius: 12px; background: rgba(15,23,42,.88); color: #F8FAFC; font-size: 13px; line-height: 1.38; text-align: center; z-index: 16; backdrop-filter: blur(6px); box-shadow: 0 6px 18px rgba(15,23,42,.22); }
#wtCaptionPill .wt-word { display: inline-block; padding: 0 2px; border-radius: 4px; transition: background .1s, color .1s; }
#wtCaptionPill .wt-word.is-spoken { background: #FACC15; color: #0F172A; font-weight: 700; }
#wtVoiceFallbackPill { display: none; position: absolute; bottom: 102px; left: 12px; padding: 3px 8px; border-radius: 999px; background: rgba(254,243,199,.94); border: 1px solid #F59E0B; color: #92400E; font-size: 10.5px; font-weight: 600; z-index: 15; }
#wtVoiceFallbackPill.is-visible { display: inline-flex; }
#wtMascotBox { position: absolute; right: 10px; bottom: 58px; width: 78px; height: 88px; z-index: 17; pointer-events: none; filter: drop-shadow(0 6px 10px rgba(15,23,42,.16)); }
#wtMascotBox.state-idle { animation: wtMascotBob 2.6s ease-in-out infinite; }
#wtMascotBox.state-happy { animation: wtMascotBounce .45s ease-in-out 3; }
#wtMascotBox.state-scolding { animation: wtMascotScold .26s ease-in-out 6; }
.wt-playback-bar { position: absolute; bottom: 8px; left: 50%; transform: translateX(-50%); display: flex; align-items: center; gap: 5px; padding: 5px 9px; border-radius: 999px; background: rgba(255,255,255,.95); border: 1px solid var(--wt-border); box-shadow: 0 8px 22px rgba(15,23,42,.14); z-index: 18; max-width: 96%; overflow-x: auto; scrollbar-width: none; }
.wt-playback-bar::-webkit-scrollbar { display: none; }
.wt-play-primary { background: #2563EB; color: #FFF; border-color: #2563EB; padding: 0 13px; font-weight: 700; }
.wt-play-primary:hover { background: #1D4ED8; }
.wt-play-primary.is-hint-pulse { animation: wtPulseRing 1.6s infinite; }
.wt-step-counter { font-size: 11.5px; font-weight: 800; color: #334155; padding: 0 5px; white-space: nowrap; }
#wtSidebar { display: flex; flex-direction: column; background: #FFF; border: 1px solid var(--wt-border); border-radius: 16px; box-shadow: var(--wt-shadow); overflow: hidden; min-height: 520px; max-height: calc(100vh - 170px); }
.wt-side-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 9px 11px; border-bottom: 1px solid var(--wt-border); background: #F8FAFC; }
.wt-side-title { font-size: 13px; font-weight: 800; color: #0F172A; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wt-status-banner { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 11px; font-size: 11px; font-weight: 600; background: #EFF6FF; color: #1E40AF; border-bottom: 1px solid rgba(37,99,235,.16); }
.wt-status-banner.is-offline { background: #F0FDF4; color: #166534; border-bottom-color: rgba(22,163,74,.18); }
.wt-status-banner.is-error { background: #FEF2F2; color: #B91C1C; border-bottom-color: rgba(220,38,38,.22); }
.wt-side-scroll { flex: 1; overflow-y: auto; padding: 9px 11px; display: flex; flex-direction: column; gap: 9px; }
.wt-card { border: 1px solid var(--wt-border); border-radius: 12px; padding: 9px 11px; background: #FFF; }
.wt-card-q { background: #F8FAFC; border-left: 4px solid #2563EB; }
.wt-card-label { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: .4px; color: #475569; margin-bottom: 4px; }
.wt-card-text { font-size: 12.5px; line-height: 1.42; color: #0F172A; }
.wt-smart-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; }
.wt-smart-tag { font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 6px; background: #FEF3C7; color: #92400E; border: 1px solid #FCD34D; }
.wt-step-list { display: flex; flex-direction: column; gap: 5px; }
.wt-step-card { display: flex; align-items: flex-start; gap: 8px; padding: 7px 9px; border-radius: 10px; border: 1px solid var(--wt-border); background: #FFF; cursor: pointer; transition: all .15s; }
.wt-step-card:hover { border-color: #93C5FD; background: #F8FAFC; }
.wt-step-card.is-active { border-color: #2563EB; background: #EFF6FF; box-shadow: 0 2px 8px rgba(37,99,235,.12); }
.wt-step-num { flex-shrink: 0; width: 21px; height: 21px; border-radius: 50%; background: #E2E8F0; color: #1E293B; font-size: 10.5px; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; }
.wt-step-card.is-active .wt-step-num { background: #2563EB; color: #FFF; }
.wt-step-body { font-size: 12px; line-height: 1.36; color: #1E293B; }
.wt-card-trap { background: #FFFBEB; border-color: #FCD34D; }
.wt-trap-line { margin-top: 5px; padding-top: 5px; border-top: 1px dashed #F59E0B; font-size: 12px; color: #92400E; }
#wtQuizCard { display: none; border: 1.5px solid #2563EB; background: #F8FAFC; }
#wtQuizCard.is-open { display: block; }
.wt-quiz-options { display: flex; flex-direction: column; gap: 6px; margin-top: 7px; }
.wt-quiz-opt { text-align: left; padding: 7px 9px; border-radius: 8px; border: 1px solid var(--wt-border); background: #FFF; font-size: 12px; font-weight: 600; color: #0F172A; cursor: pointer; transition: all .15s; }
.wt-quiz-opt:hover { background: #EFF6FF; border-color: #60A5FA; }
.wt-quiz-opt.is-wrong { background: #FEE2E2; border-color: #DC2626; color: #991B1B; animation: wtShake .36s ease; }
.wt-quiz-opt.is-correct { background: #DCFCE7; border-color: #16A34A; color: #166534; }
.wt-quiz-feedback { margin-top: 7px; padding: 7px 9px; border-radius: 8px; font-size: 11.5px; line-height: 1.4; display: none; }
.wt-quiz-feedback.is-wrong { display: block; background: #FEF2F2; border: 1px solid #FCA5A5; color: #991B1B; }
.wt-quiz-feedback.is-correct { display: block; background: #F0FDF4; border: 1px solid #86EFAC; color: #166534; }
.wt-side-ask { padding: 8px 10px; border-top: 1px solid var(--wt-border); background: #F8FAFC; display: flex; flex-direction: column; gap: 6px; }
.wt-ask-row { display: flex; gap: 6px; }
#wtAskInput { flex: 1; height: 33px; padding: 0 9px; border: 1px solid var(--wt-border); border-radius: 8px; font-size: 12px; background: #FFF; }
#penOverlay { position: fixed; inset: 0; z-index: 95; pointer-events: none; overflow: hidden; display: none; }
#penOverlay.is-visible { display: block; }
#penBody { position: fixed; left: 0; top: 0; width: 0; height: 0; will-change: transform; transform: translate3d(-200px,-200px,0); }
#penSvg { position: absolute; left: -12px; top: -156px; width: 120px; height: 168px; overflow: visible; pointer-events: none; }
#penShadow { position: absolute; left: -6px; top: -3px; width: 28px; height: 8px; border-radius: 50%; background: rgba(15,23,42,.22); filter: blur(3px); transition: transform .12s, opacity .12s, filter .12s; }
#penBody.is-lifted #penShadow { transform: translate(12px,14px) scale(1.35); opacity: .45; filter: blur(6px); }
#penInkDot { position: absolute; left: -3.5px; top: -3.5px; width: 7px; height: 7px; border-radius: 50%; background: #2563EB; box-shadow: 0 0 8px rgba(37,99,235,.7); opacity: 0; transition: opacity .08s; }
#penBody.is-drawing #penInkDot { opacity: .92; }
.wt-drawer-backdrop { position: fixed; inset: 0; z-index: 110; background: rgba(15,23,42,.48); backdrop-filter: blur(3px); display: none; }
.wt-drawer-backdrop.is-open { display: block; }
.wt-drawer { position: fixed; top: 0; left: 0; bottom: 0; width: min(355px, 88vw); background: #FFF; z-index: 111; box-shadow: 14px 0 36px rgba(15,23,42,.22); display: flex; flex-direction: column; transform: translateX(-100%); transition: transform .22s ease; font-family: var(--wt-font-ui); }
.wt-drawer.is-open { transform: translateX(0); }
.wt-drawer-head { display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; background: #0F172A; color: #FFF; }
.wt-drawer-body { flex: 1; overflow-y: auto; padding: 10px 12px; display: flex; flex-direction: column; gap: 12px; }
.wt-drawer-group-title { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: .5px; color: #475569; margin-bottom: 6px; display: flex; align-items: center; justify-content: space-between; }
.wt-drawer-list { display: flex; flex-direction: column; gap: 5px; }
.wt-drawer-item { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 10px; border-radius: 9px; border: 1px solid var(--wt-border); background: #F8FAFC; cursor: pointer; font-size: 12.5px; font-weight: 600; color: #0F172A; text-align: left; }
.wt-drawer-item:hover { background: #EFF6FF; border-color: #60A5FA; }
.wt-drawer-item.is-active { background: #0F172A; color: #FFF; border-color: #0F172A; }
.wt-optional-card { background: linear-gradient(135deg,#EFF6FF,#EEF2FF); border: 1.5px solid #93C5FD; border-radius: 10px; padding: 10px; display: flex; flex-direction: column; gap: 6px; }
.wt-modal-backdrop { position: fixed; inset: 0; z-index: 115; background: rgba(15,23,42,.56); backdrop-filter: blur(4px); display: none; align-items: center; justify-content: center; padding: 14px; }
.wt-modal-backdrop.is-open { display: flex; }
.wt-modal { width: 100%; max-width: 780px; max-height: 88vh; background: #FFF; border-radius: 16px; box-shadow: 0 24px 54px rgba(15,23,42,.28); display: flex; flex-direction: column; overflow: hidden; font-family: var(--wt-font-ui); }
.wt-modal-sm { max-width: 500px; }
.wt-modal-head { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid var(--wt-border); background: #F8FAFC; }
.wt-modal-title { font-size: 15px; font-weight: 800; color: #0F172A; }
.wt-modal-body { padding: 14px 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; }
.wt-syl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 8px; }
.wt-syl-item { border: 1px solid var(--wt-border); border-radius: 10px; padding: 9px 10px; cursor: pointer; background: #FFF; transition: all .14s; }
.wt-syl-item:hover { border-color: #2563EB; background: #EFF6FF; }
.wt-geo-tabs { display: flex; gap: 6px; border-bottom: 1px solid var(--wt-border); padding-bottom: 8px; }
.wt-geo-canvas-box { background: #EEF6FF; border: 1px solid #93C5FD; border-radius: 12px; padding: 10px; display: flex; justify-content: center; }
.wt-geo-controls { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px; }
.wt-field { display: flex; flex-direction: column; gap: 4px; font-size: 12px; font-weight: 600; color: #334155; }
.wt-field input[type="text"], .wt-field input[type="password"], .wt-field input[type="url"] { height: 36px; padding: 0 10px; border: 1px solid var(--wt-border); border-radius: 8px; font-size: 13px; }
@keyframes wtPoofAnim { 0% { opacity: 0; transform: scale(.55); } 35% { opacity: 1; transform: scale(1.08); } 100% { opacity: 0; transform: scale(1.45); } }
@keyframes wtPulseRing { 0% { box-shadow: 0 0 0 0 rgba(37,99,235,.48); } 70% { box-shadow: 0 0 0 10px rgba(37,99,235,0); } 100% { box-shadow: 0 0 0 0 rgba(37,99,235,0); } }
@keyframes wtHeartbeat { 0%,100% { transform: scale(1); opacity: 1; } 30% { transform: scale(1.45); opacity: .7; } }
@keyframes wtMascotBob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
@keyframes wtMascotBounce { 0%,100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-10px) scale(1.05); } }
@keyframes wtMascotScold { 0%,100% { transform: translateX(0) rotate(0); } 25% { transform: translateX(-4px) rotate(-3deg); } 75% { transform: translateX(4px) rotate(3deg); } }
@keyframes wtShake { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-5px); } 40% { transform: translateX(5px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(4px); } }
@media (max-width: 960px) {
  .wt-workspace { grid-template-columns: 1fr; padding: 6px; }
  #canvasStage { min-height: 400px; padding: 44px 6px 68px; }
  .wt-svg-frame { width: 96%; height: 92%; }
  .wt-board-title { font-size: 18px; }
  #wtMascotBox { width: 62px; height: 72px; bottom: 54px; right: 6px; }
  #wtSidebar { max-height: none; min-height: 360px; }
}
`;
    document.head.appendChild(st);
  }

  function buildWorkspaceHTML() {
    return `
      <div class="wt-root" id="wtClassroomApp" data-no-translate="true" translate="no">
        <header class="wt-toolbar">
          <div class="wt-toolbar-left">
            <button type="button" class="wt-btn wt-btn-syllabus" id="wtDrawerOpenBtn" title="All UPSC CSE Subjects (Prelims, Mains, CSAT, Optional)">
              ☰ Subjects
            </button>
            <button type="button" class="wt-btn" id="wtSyllabusBtn" title="Search All 38 Lessons">
              📚 Syllabus (38)
            </button>
          </div>
          <div class="wt-toolbar-center">
            <div class="wt-mode-tabs" role="tablist" aria-label="Teaching Mode">
              <button type="button" class="wt-mode-tab is-active" data-mode="gossip">Gossip</button>
              <button type="button" class="wt-mode-tab" data-mode="lecture">Lecture</button>
              <button type="button" class="wt-mode-tab" data-mode="caveman">Caveman</button>
            </div>
          </div>
          <div class="wt-toolbar-right">
            <select id="wtPenToolSelect" class="wt-select" aria-label="Pen Tool">
              <option value="marker">🖊 Slim Marker</option>
              <option value="stylus">✏️ Fine Stylus</option>
              <option value="off">🚫 Pen Off</option>
            </select>
            <button type="button" class="wt-btn is-active" id="wtSfxBtn">🔊 Pen SFX: ON</button>
            <select id="wtLangSelect" class="wt-select" aria-label="Language">
              <option value="en">EN</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="bn">বাংলা (Bengali)</option>
            </select>
            <button type="button" class="wt-btn" id="wtTutorBtn">👩 Priya</button>
            <select id="wtFxSelect" class="wt-select" aria-label="Visual Effects">
              <option value="high">✨ FX: High</option>
              <option value="lite">⚡ FX: Lite</option>
              <option value="off">FX: Off</option>
            </select>
            <button type="button" class="wt-btn" id="wtApiBtn" title="Isolated Whiteboard API Setup">•••</button>
          </div>
        </header>

        <div id="classroomSearchBar">
          <div class="wt-search-wrap">
            <select id="wtSearchSubjectPill" aria-label="Filter Subject">
              <option value="ALL">All UPSC (38)</option>
              <option value="Prelims">Prelims</option>
              <option value="Science">Bio &amp; Sci</option>
              <option value="GS-I">GS-I</option>
              <option value="GS-II">GS-II</option>
              <option value="GS-III">GS-III</option>
              <option value="GS-IV">GS-IV</option>
              <option value="CSAT">CSAT / 12th Math</option>
              <option value="Optional">My Optional</option>
            </select>
            <input type="text" id="questionSearchInput" autocomplete="off" placeholder="Search any UPSC question, PYQ, CSAT trick, or Optional topic (EN/HI/BN/Hinglish)..." />
            <button type="button" class="wt-search-clear" id="wtSearchClearBtn" aria-label="Clear">×</button>
            <button type="button" class="wt-search-mic" id="wtSearchMicBtn" title="Voice Search">🎙️</button>
            <button type="button" class="wt-search-submit" id="wtSearchSubmitBtn">Search / Draw</button>
          </div>
          <div id="searchDropdown" role="listbox" aria-label="Search Suggestions"></div>
        </div>

        <div class="wt-workspace" id="wtWorkspace">
          <section id="canvasStage" class="theme-gossip">
            <div class="wt-board-header-left">
              <div class="wt-board-badges">
                <span class="wt-pill wt-pill-blue" id="wtPaperBadge">Science</span>
                <span class="wt-hud-pill" id="wtEcgHud"><span class="wt-ecg-dot"></span> LIVE 72 BPM</span>
                <span class="wt-hud-pill" id="wtCsatBadge">⚡ CSAT Time-Saver Trick (20s)</span>
              </div>
              <div class="wt-board-title" id="wtBoardTitle">Human Heart</div>
              <div class="wt-board-sub" id="wtBoardSub">Double Circulation &amp; 4 Chambers</div>
            </div>
            <div class="wt-board-header-right">
              <span class="wt-hud-pill" id="wtModeBadge">💬 Gossip Mode</span>
              <button type="button" class="wt-btn" id="wtZoomBtn" title="Expand Full Board">⤢</button>
            </div>
            <div id="wtGeoHud">
              <button type="button" class="wt-btn" id="wtGeoGridToggle">Grid: ON</button>
              <span class="wt-geo-formula" id="wtGeoFormula">a² + b² = c²</span>
              <button type="button" class="wt-btn is-active" id="wtOpenGeoLabBtn">📐 Compass &amp; Angle Lab</button>
            </div>
            <div class="wt-svg-frame">
              <svg id="boardSvg" viewBox="0 0 900 540" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Live AI Whiteboard"></svg>
            </div>
            <div id="wtPoofOverlay" aria-hidden="true"><div class="wt-poof-cloud">POOF!</div></div>
            <div id="wtVoiceFallbackPill">Device voice fallback used</div>
            <div id="wtCaptionPill">Press ▶ Teach to start the live drawn explanation.</div>
            <div id="wtMascotBox" class="state-idle" aria-hidden="true"></div>
            <div class="wt-playback-bar">
              <button type="button" class="wt-btn" id="wtPrevBtn">⏮ Prev</button>
              <button type="button" class="wt-btn wt-play-primary is-hint-pulse" id="wtTeachBtn">▶ Teach</button>
              <button type="button" class="wt-btn" id="wtNextBtn">Next ⏭</button>
              <button type="button" class="wt-btn" id="wtReplayPenBtn" title="Replay Pen locally (0 API)">↻ Pen</button>
              <button type="button" class="wt-btn" id="wtSpeedBtn">1x</button>
              <button type="button" class="wt-btn" id="wtWaitBtn">✋ Wait...</button>
              <button type="button" class="wt-btn" id="wtMicBtn">🎙️ Mic</button>
              <span class="wt-step-counter" id="wtStepCounter">1/6</span>
            </div>
          </section>

          <aside id="wtSidebar">
            <div class="wt-side-header">
              <div class="wt-side-title" id="wtSideLessonName">Human Heart</div>
              <button type="button" class="wt-btn" id="wtExportPngBtn">📥 Export PNG</button>
            </div>
            <div class="wt-status-banner is-offline" id="wtStatusBanner">
              <span id="wtStatusText">Offline Smart Board · 0 API used</span>
              <button type="button" class="wt-btn" id="wtDrawFreshBtn" style="height:25px;font-size:11px;">✨ Draw Fresh</button>
            </div>
            <div class="wt-side-scroll">
              <div class="wt-card wt-card-q">
                <div class="wt-card-label">UPSC Question</div>
                <div class="wt-card-text" id="wtQuestionText"></div>
                <div class="wt-smart-tags" id="wtSmartBoardTags"></div>
              </div>
              <div class="wt-step-list" id="wtStepList"></div>
              <div class="wt-card wt-card-trap">
                <div class="wt-card-label">Key Answer &amp; Prelims Trap</div>
                <div class="wt-card-text" id="wtAnswerText"></div>
                <div class="wt-trap-line" id="wtTrapText"></div>
              </div>
              <button type="button" class="wt-btn is-active" id="wtQuizTriggerBtn" style="width:100%;height:35px;">
                ❓ Quiz / Ask Me
              </button>
              <div class="wt-card" id="wtQuizCard">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <div class="wt-card-label" style="margin:0;">UPSC Quick Check</div>
                  <button type="button" class="wt-btn" id="wtQuizCloseBtn" style="height:24px;padding:0 7px;">×</button>
                </div>
                <div class="wt-card-text" id="wtQuizPrompt" style="margin-top:6px;font-weight:700;"></div>
                <div class="wt-quiz-options" id="wtQuizOptions"></div>
                <div class="wt-quiz-feedback" id="wtQuizFeedback"></div>
              </div>
            </div>
            <div class="wt-side-ask">
              <select id="askSubjectSelect" class="wt-select" aria-label="Categorized Syllabus Subject"></select>
              <div class="wt-ask-row">
                <input type="text" id="wtAskInput" placeholder="Ask ANY GS, CSAT, 12th Math, or Optional question..." />
                <button type="button" class="wt-btn is-active" id="wtAskDrawBtn">Draw</button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    `;
  }

  function mountRootOverlays() {
    if (!document.getElementById('penOverlay')) {
      var penDiv = document.createElement('div');
      penDiv.id = 'penOverlay';
      penDiv.setAttribute('aria-hidden', 'true');
      penDiv.innerHTML = '<div id="penBody"><div id="penShadow"></div><div id="penInkDot"></div><svg id="penSvg" viewBox="-12 -156 120 168" xmlns="http://www.w3.org/2000/svg"></svg></div>';
      document.body.appendChild(penDiv);
    }
    if (!document.getElementById('wtSubjectDrawer')) {
      var bd = document.createElement('div');
      bd.id = 'wtDrawerBackdrop';
      bd.className = 'wt-drawer-backdrop';
      document.body.appendChild(bd);
      var dr = document.createElement('aside');
      dr.id = 'wtSubjectDrawer';
      dr.className = 'wt-drawer';
      dr.setAttribute('data-no-translate', 'true');
      dr.setAttribute('translate', 'no');
      dr.innerHTML = '<div class="wt-drawer-head"><div style="font-weight:800;font-size:14.5px;">☰ UPSC CSE All Subjects</div><button type="button" class="wt-btn" id="wtDrawerCloseBtn" style="height:28px;">✕</button></div><div class="wt-drawer-body" id="wtDrawerBody"></div>';
      document.body.appendChild(dr);
    }
    if (!document.getElementById('wtSyllabusModal')) {
      var sylModal = document.createElement('div');
      sylModal.id = 'wtSyllabusModal';
      sylModal.className = 'wt-modal-backdrop';
      sylModal.setAttribute('data-no-translate', 'true');
      sylModal.innerHTML = '<div class="wt-modal" role="dialog" aria-modal="true"><div class="wt-modal-head"><div class="wt-modal-title">📚 UPSC CSE Live Whiteboard Syllabus (38 Lessons)</div><button type="button" class="wt-btn" data-wt-close="wtSyllabusModal">✕ Close</button></div><div class="wt-modal-body"><div style="display:flex;gap:8px;flex-wrap:wrap;"><input type="text" id="wtModalSearchInput" placeholder="Filter 38 lessons (EN / HI / BN / Hinglish)..." style="flex:1;min-width:200px;height:34px;padding:0 10px;border:1px solid var(--wt-border);border-radius:8px;" /><select id="wtModalPaperFilter" class="wt-select"><option value="ALL">All Papers</option><option value="Science">Bio &amp; General Science (9)</option><option value="GS-I">GS-I</option><option value="GS-II">GS-II</option><option value="GS-III">GS-III</option><option value="GS-IV">GS-IV &amp; Essay</option><option value="CSAT">CSAT Tricks (3)</option><option value="Geometry">Geometry Studio (3)</option></select></div><div class="wt-syl-grid" id="wtSyllabusGrid"></div></div></div>';
      document.body.appendChild(sylModal);
    }
    if (!document.getElementById('wtApiModal')) {
      var apiModal = document.createElement('div');
      apiModal.id = 'wtApiModal';
      apiModal.className = 'wt-modal-backdrop';
      apiModal.setAttribute('data-no-translate', 'true');
      apiModal.innerHTML = '<div class="wt-modal wt-modal-sm" role="dialog" aria-modal="true"><div class="wt-modal-head"><div class="wt-modal-title">🔐 Isolated Whiteboard API Setup</div><button type="button" class="wt-btn" data-wt-close="wtApiModal">✕ Close</button></div><div class="wt-modal-body"><p style="margin:0;font-size:12.5px;color:#475569;line-height:1.45;">100% isolated from AI Faculty MASTER_AI_KEY and quota. Stored locally under <code>wt_isolated_endpoint</code> &amp; <code>wt_isolated_key</code>.</p><label class="wt-field">Isolated Endpoint URL<input type="url" id="wtApiEndpointInput" placeholder="https://script.google.com/macros/s/.../exec" /></label><label class="wt-field">Isolated WHITEBOARD_AI_KEY<input type="password" id="wtApiKeyInput" placeholder="Paste dedicated Whiteboard key" /></label><div style="display:flex;gap:8px;justify-content:flex-end;"><button type="button" class="wt-btn" id="wtApiClearBtn">Clear &amp; Use Offline</button><button type="button" class="wt-btn is-active" id="wtApiSaveBtn">Save Isolated Config</button></div></div></div>';
      document.body.appendChild(apiModal);
    }
    if (!document.getElementById('wtGeoLabModal')) {
      var geoModal = document.createElement('div');
      geoModal.id = 'wtGeoLabModal';
      geoModal.className = 'wt-modal-backdrop';
      geoModal.setAttribute('data-no-translate', 'true');
      geoModal.innerHTML = '<div class="wt-modal" role="dialog" aria-modal="true"><div class="wt-modal-head"><div class="wt-modal-title">📐 Interactive Compass &amp; Angle Lab</div><button type="button" class="wt-btn" data-wt-close="wtGeoLabModal">✕ Close</button></div><div class="wt-modal-body"><div class="wt-geo-tabs"><button type="button" class="wt-btn is-active" data-geo-tab="pyth">Pythagoras</button><button type="button" class="wt-btn" data-geo-tab="circle">Circle &amp; Thales</button><button type="button" class="wt-btn" data-geo-tab="parallel">Parallel &amp; Transversal</button></div><div class="wt-geo-canvas-box"><svg id="wtGeoLabSvg" viewBox="0 0 640 340" width="100%" height="320" xmlns="http://www.w3.org/2000/svg"></svg></div><div id="wtGeoLabReadout" style="font-size:13px;font-weight:700;color:#1D4ED8;"></div><div class="wt-geo-controls" id="wtGeoLabControls"></div></div></div>';
      document.body.appendChild(geoModal);
    }
  }

  function mountShell(targetSelector) {
    ensureClassroomFonts();
    injectClassroomStyles();
    var target = typeof targetSelector === 'string' ? document.querySelector(targetSelector) : targetSelector;
    if (!target) throw new Error('[UPSC Mon Classroom] Mount target not found: ' + targetSelector);
    target.innerHTML = buildWorkspaceHTML();
    mountRootOverlays();
    return target;
  }

  global.WTClassroomShell = { mountShell: mountShell };
})(window);
