import { $, esc } from "./helpers.js";

const LAST_SEEN_KEY = "gg_last_announcement_seen";

function playEarthquakeRumble() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(68, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(22, ctx.currentTime + 2.8);
    gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 3.0);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 3.0);
  } catch {}
}

function speakGodVoice(text) {
  if (!("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.pitch = 0.42;
    u.rate = 0.82;
    u.volume = 1.0;
    const voices = window.speechSynthesis.getVoices();
    const deepVoice = voices.find(v => v.lang.startsWith("en") && /male|david|george|google/i.test(v.name));
    if (deepVoice) u.voice = deepVoice;
    window.speechSynthesis.speak(u);
  } catch {}
}

export function triggerEarthquake() {
  document.body.classList.add("earthquake-active");
  navigator.vibrate?.([200, 80, 350, 80, 500, 100, 700]);
  setTimeout(() => document.body.classList.remove("earthquake-active"), 2800);
}

export function showWorldAnnouncement(ann) {
  if (!ann || !ann.id) return;
  try {
    if (localStorage.getItem(LAST_SEEN_KEY) === ann.id) return;
  } catch {}

  triggerEarthquake();
  playEarthquakeRumble();

  const voiceMsg = `Warning! Sovereign ${ann.userName} has completed their workout and conquered the arena!`;
  speakGodVoice(voiceMsg);

  let m = $("worldAnnounceModal");
  if (!m) {
    m = document.createElement("div");
    m.id = "worldAnnounceModal";
    m.className = "modal-bg hidden";
    m.innerHTML = `<div class="modal-card announce-card" id="worldAnnounceBody"></div>`;
    document.body.appendChild(m);
  }

  const isDanger = ann.title === "DangerLord07";
  const isDragon = ann.title === "BlueDragon27";
  const auraCls = isDanger ? "aura-dangerlord" : isDragon ? "aura-bluedragon" : "aura-kingx";
  const rankLabel = ann.rank || "KINGx";

  $("worldAnnounceBody").innerHTML = `
    <div style="font-size:11px;font-weight:900;letter-spacing:2px;color:#f43f5e;text-transform:uppercase;margin-bottom:4px;">⚡ WORLD BROADCAST ⚡</div>
    <div style="font-size:42px;margin:6px 0;">🌋💥👑</div>
    <h2 style="margin:2px 0 6px;font-size:22px;" class="${auraCls}">A SOVEREIGN HAS STRUCK!</h2>
    <div style="font-size:13px;color:#cbd5e1;margin-bottom:12px;">The ground trembles beneath their power.</div>
    <div class="card" style="background:rgba(10,15,28,0.95);border:1px solid rgba(56,189,248,0.4);padding:12px;margin-bottom:14px;">
      <div style="font-size:17px;font-weight:900;" class="${auraCls}">${esc(ann.userName)}</div>
      <div style="font-size:11px;color:#facc15;font-weight:800;margin-top:2px;">[${esc(rankLabel)}] • ${esc(ann.title)}</div>
      <div style="font-size:13px;color:#67e8f9;margin-top:6px;font-weight:700;">Completed: ${esc(ann.workoutName || "Brutal Workout")} (+${ann.xp || 0} XP)</div>
    </div>
    <button class="btn btn-primary" onclick="app.closeWorldAnnounce('${ann.id}')">WITNESS THE GLORY ⚡</button>
  `;
  m.classList.remove("hidden");
}

export function closeWorldAnnouncement(id) {
  try { if (id) localStorage.setItem(LAST_SEEN_KEY, id); } catch {}
  $("worldAnnounceModal")?.classList.add("hidden");
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}
export const ANNOUNCE_READY = true;
