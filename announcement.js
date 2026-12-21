import { $, esc } from "./helpers.js";

const LAST_SEEN_KEY = "gg_last_announcement_seen";
let timers = [];

function injectCss() {
  if ($("ggCinCss")) return;
  const s = document.createElement("style");
  s.id = "ggCinCss";
  s.textContent = `
    #ggCinOverlay{position:fixed;top:0;left:0;width:100vw;height:100dvh;z-index:9999;background:radial-gradient(circle at 50% 45%,#1a2440,#04060d 78%);display:flex;align-items:center;justify-content:center;overflow:hidden;}
    #ggCinStage{position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:14px;}
    .gg-close-x{position:absolute;top:16px;right:16px;z-index:10010;width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.55);color:#fff;font-size:16px;font-weight:800;cursor:pointer;}
    .gg-bg-aura{position:absolute;width:280px;height:280px;border-radius:50%;background:radial-gradient(circle,var(--ac,#f43f5e),transparent 70%);opacity:.42;animation:ggAuraGrow 2.05s ease-in forwards;}
    @keyframes ggAuraGrow{0%{transform:scale(.5);opacity:.25;}100%{transform:scale(3.2);opacity:.7;}}
    .gg-walker{position:absolute;width:250px;max-width:78vw;z-index:10002;filter:drop-shadow(0 0 22px var(--ac,#f43f5e));animation:ggWalk 2.05s ease-in forwards;}
    @keyframes ggWalk{
      0%{transform:scale(.38) translateY(55px);opacity:.92;}
      22%{transform:scale(.50) translateY(28px);opacity:1;}
      30%{transform:scale(.53) translateY(38px);opacity:1;}
      48%{transform:scale(.68) translateY(10px);opacity:1;}
      56%{transform:scale(.72) translateY(20px);opacity:1;}
      76%{transform:scale(.95) translateY(-4px);opacity:1;}
      85%{transform:scale(1.02) translateY(6px);opacity:1;}
      100%{transform:scale(1.42) translateY(-10px);opacity:0;}
    }
    .gg-flash{position:absolute;inset:0;z-index:10005;pointer-events:none;background:radial-gradient(circle,#fff,var(--ac,#38bdf8) 45%,transparent 75%);opacity:0;}
    .gg-flash.go{animation:ggFl .5s ease-out forwards;}
    @keyframes ggFl{0%{opacity:.95;}100%{opacity:0;}}
    .gg-ring{position:absolute;left:50%;top:50%;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:6px solid var(--ac,#38bdf8);box-shadow:0 0 32px var(--ac,#38bdf8);opacity:0;pointer-events:none;z-index:10004;}
    .gg-ring.go{animation:ggRg .65s ease-out forwards;}
    @keyframes ggRg{0%{transform:scale(.2);opacity:1;}100%{transform:scale(4.4);opacity:0;}}
    .gg-poster{position:relative;z-index:10006;width:100%;max-width:400px;text-align:center;border-radius:22px;padding:18px;background:radial-gradient(circle at 50% 0%,var(--abg,rgba(225,29,72,.4)),#080c17 70%);border:2.5px solid var(--ac,#f43f5e);box-shadow:0 0 42px var(--ac,#f43f5e),0 0 80px rgba(0,0,0,.95);opacity:0;pointer-events:none;transform:scale(2.2) rotate(-5deg);}
    .gg-poster.slam{pointer-events:auto;animation:ggSlam .36s cubic-bezier(.16,1.15,.35,1) forwards;}
    @keyframes ggSlam{0%{opacity:1;transform:scale(2.15) rotate(-5deg);}65%{opacity:1;transform:scale(.93) rotate(1deg);}85%{opacity:1;transform:scale(1.04) rotate(-.5deg);}100%{opacity:1;transform:scale(1) rotate(0);}}
    .gg-s1{animation:ggSk1 .2s linear infinite;}
    .gg-s2{animation:ggSk2 .15s linear infinite;}
    .gg-s3{animation:ggSk3 .12s linear infinite;}
    .gg-s4{animation:ggSk4 .09s linear infinite;}
    .gg-mega{animation:ggSkM .08s linear infinite;}
    @keyframes ggSk1{0%,100%{transform:translate(0,0);}50%{transform:translate(-3px,2px);}}
    @keyframes ggSk2{0%,100%{transform:translate(0,0);}25%{transform:translate(-6px,4px);}75%{transform:translate(6px,-4px);}}
    @keyframes ggSk3{0%,100%{transform:translate(0,0);}25%{transform:translate(-9px,6px) rotate(-.7deg);}75%{transform:translate(9px,-6px) rotate(.7deg);}}
    @keyframes ggSk4{0%,100%{transform:translate(0,0);}25%{transform:translate(-13px,8px) rotate(-1.1deg);}75%{transform:translate(13px,-8px) rotate(1.1deg);}}
    @keyframes ggSkM{0%,100%{transform:translate(0,0);}20%{transform:translate(-18px,12px) rotate(-2deg);}40%{transform:translate(17px,-12px) rotate(1.8deg);}60%{transform:translate(-14px,-10px) rotate(-1.4deg);}80%{transform:translate(15px,12px) rotate(1.6deg);}}
  `;
  document.head.appendChild(s);
}

function getTheme(ann) {
  const t = (ann.title || "").toLowerCase(), r = (ann.rank || "").toLowerCase();
  if (t.includes("dangerlord")) return { kind:"king", c:"#f43f5e", e:"#fff", bg:"rgba(225,29,72,.45)", aura:"aura-dangerlord" };
  if (t.includes("bluedragon")) return { kind:"dragon", c:"#38bdf8", e:"#e0f2fe", bg:"rgba(14,165,233,.45)", aura:"aura-bluedragon" };
  if (r.includes("king")) return { kind:"king", c:"#c084fc", e:"#67e8f9", bg:"rgba(168,85,247,.42)", aura:"aura-kingx" };
  if (t.includes("[demon]")) return { kind:"demon", c:"#ef4444", e:"#fef08a", bg:"rgba(220,38,38,.4)", aura:"aura-dangerlord" };
  if (t.includes("[god]")) return { kind:"god", c:"#facc15", e:"#fff", bg:"rgba(234,179,8,.38)", aura:"aura-legendary" };
  if (t.includes("[dragon]")) return { kind:"dragon", c:"#22d3ee", e:"#fff", bg:"rgba(6,182,212,.38)", aura:"aura-bluedragon" };
  return { kind:"king", c:"#facc15", e:"#fff", bg:"rgba(245,158,11,.38)", aura:"aura-legendary" };
}

function figureSvg(th) {
  const top = th.kind === "demon"
    ? `<path d="M90 66 Q66 26 96 14 Q92 42 108 58Z M150 66 Q174 26 144 14 Q148 42 132 58Z" fill="${th.c}" stroke="#fff" stroke-width="2"/>`
    : th.kind === "god"
    ? `<ellipse cx="120" cy="36" rx="44" ry="10" fill="none" stroke="${th.c}" stroke-width="7"/>`
    : `<path d="M84 62 L76 22 L103 44 L120 12 L137 44 L164 22 L156 62Z" fill="${th.c}" stroke="#fff" stroke-width="2"/>`;
  const wings = th.kind === "dragon"
    ? `<path d="M68 124 L4 52 L22 146 L68 168Z M172 124 L236 52 L218 146 L172 168Z" fill="${th.c}" opacity=".78" stroke="#fff" stroke-width="2"/>` : "";
  return `<svg viewBox="0 0 240 300" style="width:100%;height:auto;display:block;">
    ${wings}
    <path d="M68 102 L14 290 L226 290 L172 102Z" fill="#11192e" stroke="${th.c}" stroke-width="4"/>
    <path d="M52 120 Q120 80 188 120 L200 228 L40 228Z" fill="#1a2642" stroke="${th.c}" stroke-width="4"/>
    <circle cx="120" cy="76" r="29" fill="#0f172a" stroke="${th.c}" stroke-width="3.5"/>
    ${top}
    <ellipse cx="108" cy="75" rx="7" ry="4" fill="${th.e}"/>
    <ellipse cx="132" cy="75" rx="7" ry="4" fill="${th.e}"/>
    <rect x="82" y="136" width="76" height="92" rx="10" fill="#1e293b" stroke="${th.c}" stroke-width="4.5"/>
    <line x1="96" y1="158" x2="144" y2="158" stroke="${th.c}" stroke-width="4"/>
    <line x1="96" y1="178" x2="144" y2="178" stroke="${th.e}" stroke-width="3.5"/>
    <line x1="96" y1="198" x2="132" y2="198" stroke="${th.c}" stroke-width="3.5"/>
    <path d="M36 30 L56 80 L40 84 L62 130 M204 28 L184 78 L200 82 L178 128" fill="none" stroke="${th.e}" stroke-width="3" opacity=".75"/>
  </svg>`;
}

function cleanSpeech(s) {
  return String(s || "")
    .replace(/dangerlord\s*0?7/gi, "Danger Lord, zero seven")
    .replace(/bluedragon\s*27/gi, "Blue Dragon, twenty seven")
    .replace(/kingx/gi, "King X")
    .replace(/\[[^\]]*\]/g, "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([a-zA-Z])(\d+)/g, "$1 $2")
    .replace(/[^\w\s,.!]/g, " ")
    .replace(/\s+/g, " ").trim();
}

function boom(f1, f2, dur, vol) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sawtooth";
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
    u.pitch = 0.62; u.rate = 0.85; u.volume = 1;
    const vs = window.speechSynthesis.getVoices();
    const dv = vs.find(v => v.lang.startsWith("en") && /male|david|george|ravi|english india/i.test(v.name)) || vs.find(v => v.lang.startsWith("en"));
    if (dv) u.voice = dv;
    window.speechSynthesis.speak(u);
  } catch {}
}

function setStageShake(cls) {
  const st = $("ggCinStage"); if (!st) return;
  st.classList.remove("gg-s1","gg-s2","gg-s3","gg-s4","gg-mega");
  if (cls) st.classList.add(cls);
}
function stopAll() {
  timers.forEach(t => clearTimeout(t)); timers = [];
  document.body.classList.remove("gg-s1","gg-s2","gg-s3","gg-s4","gg-mega","earthquake-active");
  setStageShake("");
}

export function triggerEarthquake() {
  stopAll();
  navigator.vibrate?.([160,60,300,60,550]);
}

export function showWorldAnnouncement(ann, force = false) {
  if (!ann || !ann.id) return;
  if (!force) { try { if (localStorage.getItem(LAST_SEEN_KEY) === ann.id) return; } catch {} }
  injectCss(); stopAll(); $("ggCinOverlay")?.remove();
  const th = getTheme(ann);
  const ov = document.createElement("div");
  ov.id = "ggCinOverlay";
  ov.style.setProperty("--ac", th.c);
  ov.style.setProperty("--abg", th.bg);
  ov.innerHTML = `
    <button class="gg-close-x" onclick="app.closeWorldAnnounce('${esc(ann.id)}')">✕</button>
    <div id="ggCinStage">
      <div class="gg-bg-aura"></div>
      <div id="ggWalkWrap" class="gg-walker">${figureSvg(th)}</div>
      <div id="ggRing" class="gg-ring"></div>
      <div id="ggFlash" class="gg-flash"></div>
      <div id="ggPoster" class="gg-poster">
        <div style="font-size:10.5px;font-weight:900;letter-spacing:2px;color:${th.c};text-transform:uppercase;margin-bottom:4px;">⚡ WORLD BROADCAST ⚡</div>
        <div style="font-size:40px;margin:2px 0;">${th.kind==="dragon"?"🐉💥":th.kind==="demon"?"🩸🔥":th.kind==="god"?"☀️👑":"👑⚡"}</div>
        <h2 class="${th.aura}" style="margin:2px 0 4px;font-size:21px;font-weight:900;">${esc(ann.rank || "KINGx")} ARRIVES!</h2>
        <div class="muted" style="font-size:12px;margin-bottom:10px;">The screen trembles before their power...</div>
        <div class="card" style="background:rgba(8,12,24,.95);border:1px solid ${th.c};padding:12px;margin-bottom:10px;">
          <div class="${th.aura}" style="font-size:20px;font-weight:900;">${esc(ann.userName)}</div>
          <div style="font-size:11.5px;color:#fde047;font-weight:800;margin-top:2px;">[${esc(ann.rank || "KINGx")}] • ${esc(ann.title)}</div>
          <div style="font-size:13px;color:#7dd3fc;margin-top:6px;font-weight:700;">Conquered: ${esc(ann.workoutName || "Brutal Workout")} (+${ann.xp || 0} XP)</div>
        </div>
        <div class="row" style="margin-bottom:8px;">
          <button class="btn btn-ghost btn-sm" onclick="app.previewKing('DangerLord07')">🔥 DangerLord</button>
          <button class="btn btn-ghost btn-sm" onclick="app.previewKing('BlueDragon27')">🐉 BlueDragon</button>
        </div>
        <div class="row">
          <button class="btn btn-ghost btn-sm" onclick="app.replayBossEntrance()">🔁 Replay</button>
          <button class="btn btn-primary" onclick="app.closeWorldAnnounce('${esc(ann.id)}')">WITNESS ⚡</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(ov);
  window._ggLastAnn = ann;

  setStageShake("gg-s1"); boom(78, 40, 0.25, 0.16); navigator.vibrate?.(45);
  timers.push(setTimeout(() => { setStageShake("gg-s2"); boom(68, 34, 0.3, 0.26); navigator.vibrate?.(80); }, 520));
  timers.push(setTimeout(() => { setStageShake("gg-s3"); boom(60, 28, 0.36, 0.36); navigator.vibrate?.(125); }, 1040));
  timers.push(setTimeout(() => { setStageShake("gg-s4"); boom(52, 24, 0.45, 0.46); navigator.vibrate?.(180); }, 1550));

  timers.push(setTimeout(() => {
    $("ggWalkWrap")?.remove();
    $("ggFlash")?.classList.add("go");
    $("ggRing")?.classList.add("go");
    $("ggPoster")?.classList.add("slam");
    setStageShake("gg-mega");
    boom(96, 22, 1.2, 0.55);
    navigator.vibrate?.([220, 60, 380, 60, 600]);
  }, 2050));

  timers.push(setTimeout(() => {
    const uSay = cleanSpeech(ann.userName), tSay = cleanSpeech(ann.title);
    const same = !tSay || uSay.toLowerCase() === tSay.toLowerCase();
    const line = same
      ? `The ground shakes! Sovereign ${uSay}, has conquered the arena!`
      : `The ground shakes! ${uSay}, ${tSay}, has conquered the arena!`;
    speakGodVoice(line);
  }, 2200));

  timers.push(setTimeout(() => setStageShake(""), 3600));
}

export function closeWorldAnnouncement(id) {
  stopAll();
  if (id && id !== "preview") { try { localStorage.setItem(LAST_SEEN_KEY, id); } catch {} }
  $("ggCinOverlay")?.remove();
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

function setupPreview() {
  if (window.app) {
    window.app.replayBossEntrance = () => window._ggLastAnn && showWorldAnnouncement(window._ggLastAnn, true);
    window.app.previewKing = (t) => showWorldAnnouncement({ id:"preview", userName:t, title:t, rank:"KINGx", workoutName:"Chest & Back Destruction", xp:270 }, true);
    window.app.previewBossEntrance = () => {
      window.app.closeSettings?.();
      window.app.previewKing("DangerLord07");
    };
  }
  const sc = document.querySelector("#settingsModal .modal-card");
  if (sc && !$("ggPrevBossBtn")) {
    const b = document.createElement("button");
    b.id = "ggPrevBossBtn"; b.className = "btn btn-ghost"; b.style.marginBottom = "8px";
    b.textContent = "🎬 Test Boss Entrance (Shake + Voice)";
    b.onclick = () => window.app?.previewBossEntrance?.();
    const lb = sc.querySelector(".btn-danger");
    if (lb) sc.insertBefore(b, lb); else sc.appendChild(b);
  }
}
setupPreview();
document.addEventListener("DOMContentLoaded", setupPreview);
setTimeout(setupPreview, 800);

export const ANNOUNCE_READY = true;
