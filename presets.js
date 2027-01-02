import { $, db, doc, updateDoc, showToast } from "./helpers.js";

const PRESETS = [
  { id: "bolt", name: "Storm", bg: "#0c1e3a", c1: "#67e8f9", c2: "#2563eb", svg: `<path d="M56 16 L28 54 H48 L42 84 L74 44 H52 Z" fill="url(#g)"/>` },
  { id: "crown", name: "Monarch", bg: "#1c1236", c1: "#e9d5ff", c2: "#7c3aed", svg: `<path d="M18 68 L14 32 L36 48 L50 22 L64 48 L86 32 L82 68 Z M20 74 H80 V80 H20 Z" fill="url(#g)"/>` },
  { id: "flame", name: "Blaze", bg: "#2b1018", c1: "#fde047", c2: "#e11d48", svg: `<path d="M50 14 C64 34 78 44 74 66 C71 79 62 86 50 86 C34 86 24 74 26 58 C27 46 36 38 38 28 C44 38 46 42 50 14 Z" fill="url(#g)"/>` },
  { id: "shield", name: "Vanguard", bg: "#0c2220", c1: "#5eead4", c2: "#059669", svg: `<path d="M50 14 L80 26 V50 C80 68 67 80 50 87 C33 80 20 68 20 50 V26 Z" fill="none" stroke="url(#g)" stroke-width="6"/><path d="M50 28 L66 36 V49 C66 60 59 68 50 73 C41 68 34 60 34 49 V36 Z" fill="url(#g)"/>` },
  { id: "sun", name: "Solar", bg: "#261b08", c1: "#fef08a", c2: "#d97706", svg: `<circle cx="50" cy="50" r="18" fill="url(#g)"/><path d="M50 12 V24 M50 76 V88 M12 50 H24 M76 50 H88 M23 23 L32 32 M68 68 L77 77 M77 23 L68 32 M32 68 L23 77" stroke="url(#g)" stroke-width="6" stroke-linecap="round"/>` },
  { id: "blade", name: "Frost", bg: "#091b29", c1: "#e0f2fe", c2: "#0284c7", svg: `<path d="M50 12 L62 34 L56 64 H44 L38 34 Z M36 64 H64 V71 H36 Z M46 71 H54 V86 H46 Z" fill="url(#g)"/>` },
  { id: "hex", name: "Titan", bg: "#24160e", c1: "#fed7aa", c2: "#ea580c", svg: `<polygon points="50,14 81,32 81,68 50,86 19,68 19,32" fill="none" stroke="url(#g)" stroke-width="7"/><polygon points="50,32 66,41 66,59 50,68 34,59 34,41" fill="url(#g)"/>` },
  { id: "void", name: "Eclipse", bg: "#13102b", c1: "#38bdf8", c2: "#4f46e5", svg: `<path d="M14 50 Q50 18 86 50 Q50 82 14 50 Z" fill="none" stroke="url(#g)" stroke-width="6"/><circle cx="50" cy="50" r="12" fill="url(#g)"/>` }
];

let selected = PRESETS[0].id, appSt = null;

function makeSvg(p) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="180" height="180"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${p.c1}"/><stop offset="100%" stop-color="${p.c2}"/></linearGradient></defs><rect width="100" height="100" fill="${p.bg}"/><circle cx="50" cy="50" r="46" fill="none" stroke="url(#g)" stroke-width="2" opacity="0.45"/>${p.svg}</svg>`;
}

function svgToJpeg(p) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(makeSvg(p));
    img.onload = () => {
      const cv = document.createElement("canvas"); cv.width = 180; cv.height = 180;
      cv.getContext("2d").drawImage(img, 0, 0, 180, 180);
      resolve(cv.toDataURL("image/jpeg", 0.85));
    };
    img.src = url;
  });
}

function drawPicker() {
  const cur = PRESETS.find(x => x.id === selected) || PRESETS[0];
  const prevUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(makeSvg(cur));
  const grid = PRESETS.map(p => {
    const u = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(makeSvg(p));
    const on = p.id === selected;
    return `<div style="text-align:center;cursor:pointer;" onclick="app.selectPreset('${p.id}')"><img src="${u}" style="width:100%;aspect-ratio:1;border-radius:50%;border:${on?"2.5px solid #38bdf8":"1.5px solid rgba(255,255,255,0.12)"};box-shadow:${on?"0 0 12px rgba(56,189,248,0.5)":"none"};" /><div class="muted" style="font-size:10px;margin-top:2px;color:${on?"#7dd3fc":"var(--muted)"};">${p.name}</div></div>`;
  }).join("");
  $("ggDpBody").innerHTML = `
    <div class="card-title"><span>Choose Your Look</span><button class="btn btn-ghost btn-sm" onclick="app.closeDpPicker()">✕</button></div>
    <div style="text-align:center;margin:4px 0 12px;">
      <img src="${prevUrl}" style="width:92px;height:92px;border-radius:50%;border:2.5px solid #38bdf8;box-shadow:0 0 24px rgba(56,189,248,0.35);" />
      <div class="muted" style="margin-top:4px;font-size:11px;">Same XP for every look • ${cur.name}</div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:12px;">${grid}</div>
    <button class="btn btn-primary" style="margin-bottom:8px;" onclick="app.savePresetDp()">THIS IS ME</button>
    <button class="btn btn-ghost" onclick="app.closeDpPicker();document.getElementById('dpInput').click()">📁 Upload Photo from Gallery</button>`;
}

export function openDpPicker(st) {
  appSt = st;
  let m = $("ggDpModal");
  if (!m) {
    m = document.createElement("div"); m.id = "ggDpModal"; m.className = "modal-bg hidden";
    m.onclick = (e) => { if (e.target === m) closeDpPicker(); };
    m.innerHTML = `<div class="modal-card" id="ggDpBody"></div>`;
    document.body.appendChild(m);
  }
  drawPicker(); m.classList.remove("hidden");
}

export function closeDpPicker() { $("ggDpModal")?.classList.add("hidden"); }
export function selectPreset(id) { selected = id; drawPicker(); }

export async function savePresetDp() {
  if (!appSt?.currentUser) return;
  const p = PRESETS.find(x => x.id === selected) || PRESETS[0];
  showToast("⏳ Setting avatar...");
  const dp = await svgToJpeg(p);
  await updateDoc(doc(db, "users", appSt.currentUser.uid), { dp });
  closeDpPicker(); showToast(`✅ ${p.name} avatar equipped!`);
}
export const PRESETS_READY = true;
