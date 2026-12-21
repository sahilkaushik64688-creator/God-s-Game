import { $, esc } from "./helpers.js";

const LAST_SEEN_KEY = "gg_last_announcement_seen";
let timers = [];

function injectCinematicCss() {
  if (document.getElementById("ggCinCss")) return;
  const s = document.createElement("style");
  s.id = "ggCinCss";
  s.textContent = `
    #ggCinOverlay{position:fixed;inset:0;z-index:120;background:radial-gradient(circle at 50% 45%,#131b33,#03050a 72%);display:flex;align-items:center;justify-content:center;overflow:hidden;padding:14px;}
    #ggCinStage{position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;}
    .gg-walker{position:absolute;width:290px;max-width:84vw;animation:ggWalk 2.05s cubic-bezier(.42,.08,.7,.85) forwards;filter:drop-shadow(0 0 28px var(--ac,#38bdf8));}
    @keyframes ggWalk{
      0%{transform:scale(.14) translateY(110px);opacity:.15;}
      18%{transform:scale(.26) translateY(68px);opacity:.65;}
      26%{transform:scale(.30) translateY(78px);opacity:.78;}
      42%{transform:scale(.46) translateY(34px);opacity:.9;}
      50%{transform:scale(.52) translateY(44px);opacity:.95;}
      68%{transform:scale(.76) translateY(10px);opacity:1;}
      76%{transform:scale(.82) translateY(18px);opacity:1;}
      100%{transform:scale(1.32) translateY(-10px);opacity:0;}
    }
    .gg-flash{position:fixed;inset:0;z-index:125;pointer-events:none;background:radial-gradient(circle,#fff,var(--ac,#38bdf8) 45%,transparent 75%);opacity:0;}
    .gg-flash.go{animation:ggFlashAnim .5s ease-out forwards;}
    @keyframes ggFlashAnim{0%{opacity:.95;}100%{opacity:0;}}
    .gg-ring{position:fixed;left:50%;top:50%;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:6px solid var(--ac,#38bdf8);box-shadow:0 0 32px var(--ac,#38bdf8);opacity:0;pointer-events:none;z-index:124;}
    .gg-ring.go{animation:ggRingAnim .65s ease-out forwards;}
    @keyframes ggRingAnim{0%{transform:scale(.2);opacity:1;}100%{transform:scale(4.2);opacity:0;}}
    .gg-poster{position:relative;z-index:126;width:100%;max-width:420px;text-align:center;border-radius:22px;padding:18px;background:radial-gradient(circle at 50% 0%,var(--abg,rgba(168,85,247,.38)),#080c17 68%);border:2.5px solid var(--ac,#c084fc);box-shadow:0 0 42px var(--ac,#c084fc),0 0 90px rgba(0,0,0,.95);opacity:0;transform:scale(2.2) rotate(-5deg);}
    .gg-poster.slam{animation:ggSlam .36s cubic-bezier(.16,1.15,.35,1) forwards;}
    @keyframes ggSlam{0%{opacity:1;transform:scale(2.15) rotate(-5deg);}65%{opacity:1;transform:scale(.93) rotate(1deg);}85%{opacity:1;transform:scale(1.04) rotate(-.5deg);}100%{opacity:1;transform:scale(1) rotate(0);}}
    .gg-s1{animation:ggSk1 .2s linear infinite;}
    .gg-s2{animation:ggSk2 .16s linear infinite;}
    .gg-s3{animation:ggSk3 .13s linear infinite;}
    .gg-s4{animation:ggSk4 .1s linear infinite;}
    .gg-mega{animation:ggSkM .09s linear infinite;}
    @keyframes ggSk1{0%,100%{transform:translate(0,0);}50%{transform:translate(-2px,2px);}}
    @keyframes ggSk2{0%,100%{transform:translate(0,0);}25%{transform:translate(-4px,3px);}75%{transform:translate(4px,-3px);}}
    @keyframes ggSk3{0%,100%{transform:translate(0,0);}25%{transform:translate(-7px,5px) rotate(-.6deg);}75%{transform:translate(7px,-5px) rotate(.6deg);}}
    @keyframes ggSk4{0%,100%{transform:translate(0,0);}25%{transform:translate(-11px,7px) rotate(-1deg);}75%{transform:translate(11px,-7px) rotate(1deg);}}
    @keyframes ggSkM{0%,100%{transform:translate(0,0);}20%{transform:translate(-15px,10px) rotate(-1.8deg);}40%{transform:translate(14px,-11px) rotate(1.6deg);}60%{transform:translate(-12px,-9px) rotate(-1.2deg);}80%{transform:translate(13px,11px) rotate(1.5deg);}}
  `;
  document.head.appendChild(s);
}

function getTheme(ann) {
  const t = (ann.title || "").toLowerCase(), r = (ann.rank || "").toLowerCase();
  if (t.includes("dangerlord")) return { kind:"king", c:"#f43f5e", e:"#fff", bg:"rgba(225,29,72,.42)", aura:"aura-dangerlord" };
  if (t.includes("bluedragon")) return { kind:"dragon", c:"#38bdf8", e:"#e0f2fe", bg:"rgba(14,165,233,.4)", aura:"aura-bluedragon" };
  if (r.includes("king")) return { kind:"king", c:"#c084fc", e:"#67e8f9", bg:"rgba(168,85,247,.4)", aura:"aura-kingx" };
  if (t.includes("[demon]")) return { kind:"demon", c:"#ef4444", e:"#fef08a", bg:"rgba(220,38,38,.36)", aura:"aura-dangerlord" };
  if (t.includes("[god]")) return { kind:"god", c:"#facc15", e:"#fff", bg:"rgba(234,179,8,.34)", aura:"aura-legendary" };
  if (t.includes("[dragon]")) return { kind:"dragon", c:"#22d3ee", e:"#fff", bg:"rgba(6,182,212,.34)", aura:"aura-bluedragon" };
  return { kind:"king", c:"#facc15", e:"#fff", bg:"rgba(245,158,11,.34)", aura:"aura-legendary" };
}

function figureSvg(th) {
  const top = th.kind === "demon"
    ? `<path d="M92 66 Q72 30 98 20 Q92 44 106 60Z M148 66 Q168 30 142 20 Q148 44 134 60Z" fill="${th.c}"/>`
    : th.kind === "god"
    ? `<ellipse cx="120" cy="40" rx="40" ry="9" fill="none" stroke="${th.c}" stroke-width="6"/>`
    : `<path d="M88 64 L82 28 L104 48 L120 18 L136 48 L158 28 L152 64Z" fill="${th.c}"/>`;
  const wings = th.kind === "dragon"
    ? `<path d="M74 125 L8 60 L26 142 L68 165Z M166 125 L232 60 L214 142 L172 165Z" fill="${th.c}" opacity=".55"/>` : "";
  return `<svg viewBox="0 0 240 300" style="width:100%;height:auto;">
    ${wings}
    <path d="M70 100 L18 285 L222 285 L170 100Z" fill="#060913" stroke="${th.c}" stroke-width="3"/>
    <path d="M56 120 Q120 82 184 120 L196 225 L44 225Z" fill="#0a0f1e" stroke="${th.c}" stroke-width="3"/>
    <circle cx="120" cy="76" r="28" fill="#070a14" stroke="${th.c}" stroke-width="2.5"/>
    ${top}
    <ellipse cx="109" cy="76" rx="6" ry="3.5" fill="${th.e}"/>
    <ellipse cx="131" cy="76" rx="6" ry="3.5" fill="${th.e}"/>
    <rect x="86" y="138" width="68" height="86" rx="8" fill="#0f172a" stroke="${th.c}" stroke-width="4"/>
    <line x1="98" y1="158" x2="142" y2="158" stroke="${th.c}" stroke-width="3"/>
    <line x1="98" y1="176" x2="142" y2="176" stroke="${th.e}" stroke-width="2.5"/>
    <line x1="98" y1="194" x2="132" y2="194" stroke="${th.c}" stroke-width="2.5"/>
  </svg>`;
}

function boom(f1, f2, dur, vol) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = f1 < 80 ? "sawtooth" : "triangle";
    o.frequency.setValueAtTime(f1, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(f2, ctx.currentTime + dur);
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + dur + 0.02);
  } catch {}
}

function speakGodVoice(text) {
  if (!("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.pitch = 0.35; u.rate = 0.78; u.volume = 1;
    const vs = window.speechSynthesis.getVoices();
    const dv = vs.find(v => v.lang.startsWith("en") && /male|david|george|google/i.test(v.name));
    if (dv) u.voice = dv;
    window.speechSynthesis.speak(u);
  } catch {}
}

function clearShake() {
  document.body.classList.remove("gg-s1","gg-s2","gg-s3","gg-s4","gg-mega","earthquake-active");
}
function setShake(cls) { clearShake(); if (cls) document.body.classList.add(cls); }
function stopAll() { timers.forEach(t => clearTimeout(t)); timers = []; clearShake(); }

export function triggerEarthquake() {
  setShake("gg-mega"); navigator.vibrate?.([160,60,300,60,550]);
  timers.push(setTimeout(clearShake, 1800));
}

export function showWorldAnnouncement(ann, force = false) {
  if (!ann || !ann.id) return;
  if (!force) { try { if (localStorage.getItem(LAST_SEEN_KEY) === ann.id) return; } catch {} }
  injectCinematicCss(); stopAll();
  $("ggCinOverlay")?.remove();
  const th = getTheme(ann);
  const ov = document.createElement("div");
  ov.id = "ggCinOverlay";
  ov.style.setProperty("--ac", th.c);
  ov.style.setProperty("--abg", th.bg);
  ov.innerHTML = `
    <div id="ggCinStage">
      <div id="ggWalkWrap" class="gg-walker">${figureSvg(th)}</div>
      <div id="ggRing" class="gg-ring"></div>
      <div id="ggFlash" class="gg-flash"></div>
      <div id="ggPoster" class="gg-poster">
        <div style="font-size:10.5px;font-weight:900;letter-spacing:2px;color:${th.c};text-transform:uppercase;margin-bottom:4px;">⚡ WORLD BROADCAST ⚡</div>
        <div style="font-size:40px;margin:2px 0;">${th.kind==="dragon"?"🐉💥":th.kind==="demon"?"🩸🔥":th.kind==="god"?"☀️👑":"👑⚡"}</div>
        <h2 class="${th.aura}" style="margin:2px 0 4px;font-size:21px;font-weight:900;">${esc(ann.rank || "KINGx")} ARRIVES!</h2>
        <div class="muted" style="font-size:12px;margin-bottom:10px;">The screen trembles before their power...</div>
        <div class="card" style="background:rgba(8,12,24,.94);border:1px solid ${th.c};padding:12px;margin-bottom:12px;">
          <div class="${th.aura}" style="font-size:20px;font-weight:900;">${esc(ann.userName)}</div>
          <div style="font-size:11.5px;color:#fde047;font-weight:800;margin-top:2px;">[${esc(ann.rank || "KINGx")}] • ${esc(ann.title)}</div>
          <div style="font-size:13px;color:#7dd3fc;margin-top:6px;font-weight:700;">Conquered: ${esc(ann.workoutName || "Brutal Workout")} (+${ann.xp || 0} XP)</div>
        </div>
        <div class="row">
          <button class="btn btn-ghost btn-sm" onclick="app.replayBossEntrance()">🔁 Replay</button>
          <button class="btn btn-primary" onclick="app.closeWorldAnnounce('${esc(ann.id)}')">WITNESS GLORY ⚡</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(ov);
  window._ggLastAnn = ann;

  // Phase 1: Heavy escalating footsteps as the King marches closer
  setShake("gg-s1"); boom(74, 38, 0.25, 0.14); navigator.vibrate?.(45);
  timers.push(setTimeout(() => { setShake("gg-s2"); boom(66, 32, 0.3, 0.24); navigator.vibrate?.(75); }, 520));
  timers.push(setTimeout(() => { setShake("gg-s3"); boom(58, 26, 0.38, 0.34); navigator.vibrate?.(120); }, 1040));
  timers.push(setTimeout(() => { setShake("gg-s4"); boom(50, 22, 0.45, 0.45); navigator.vibrate?.(180); }, 1550));

  // Phase 2: POSTER SLAM + BLINDING FLASH + MEGA QUAKE!
  timers.push(setTimeout(() => {
    $("ggWalkWrap")?.remove();
    $("ggFlash")?.classList.add("go");
    $("ggRing")?.classList.add("go");
    $("ggPoster")?.classList.add("slam");
    setShake("gg-mega");
    boom(95, 20, 1.3, 0.55);
    navigator.vibrate?.([220, 60, 380, 60, 600]);
  }, 2050));

  // Phase 3: Deep God Voice Announcement!
  timers.push(setTimeout(() => {
    speakGodVoice(`The ground shakes! Sovereign ${ann.userName}, ${ann.title}, has conquered the arena!`);
  }, 2250));

  timers.push(setTimeout(clearShake, 3650));
}

export function closeWorldAnnouncement(id) {
  stopAll();
  if (id && id !== "preview") { try { localStorage.setItem(LAST_SEEN_KEY, id); } catch {} }
  $("ggCinOverlay")?.remove();
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

// Adds a Replay handler + a "Preview Boss Entrance" button in Settings!
window.addEventListener("load", () => setTimeout(() => {
  if (window.app) {
    window.app.replayBossEntrance = () => window._ggLastAnn && showWorldAnnouncement(window._ggLastAnn, true);
    window.app.previewBossEntrance = () => {
      window.app.closeSettings?.();
      showWorldAnnouncement({ id:"preview", userName:"DangerLord07", title:"DangerLord07", rank:"KINGx", workoutName:"Chest & Back Destruction", xp:270 }, true);
    };
  }
  const sc = document.querySelector("#settingsModal .modal-card");
  if (sc && !document.getElementById("ggPrevBossBtn")) {
    const b = document.createElement("button");
    b.id = "ggPrevBossBtn"; b.className = "btn btn-ghost"; b.style.marginBottom = "8px";
    b.textContent = "🎬 Test Boss Entrance (Shake + Voice)";
    b.onclick = () => window.app?.previewBossEntrance?.();
    const lb = sc.querySelector(".btn-danger");
    if (lb) sc.insertBefore(b, lb); else sc.appendChild(b);
  }
}, 500));

export const ANNOUNCE_READY = true;
