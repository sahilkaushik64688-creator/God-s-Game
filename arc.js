import { $, esc, compressImage, showToast } from "./helpers.js";

const ARC_START = new Date(2027, 0, 1, 0, 0, 0);
const ARC_END = new Date(2027, 2, 31, 23, 59, 59);
const TOTAL_DAYS = 90;
let appSt = null, playTimer = null;

function pKey() { return `gg_arc_photos_${appSt?.currentUser?.uid || "me"}`; }
function loadPhotos() { try { return JSON.parse(localStorage.getItem(pKey()) || "{}"); } catch { return {}; } }
function savePhotos(obj) { try { localStorage.setItem(pKey(), JSON.stringify(obj)); return true; } catch { showToast("⚠️ Phone storage full!"); return false; } }

function getArcStats() {
  const now = new Date(), msDay = 86400000;
  let day = 0, label = "";
  if (now < ARC_START) { day = 0; label = "Starts Tomorrow • Jan 1!"; }
  else if (now > ARC_END) { day = TOTAL_DAYS; label = "Arc Complete! 🏆"; }
  else { day = Math.min(TOTAL_DAYS, Math.floor((now - ARC_START) / msDay) + 1); label = `Day ${day} / ${TOTAL_DAYS}`; }
  const pct = Math.round((day / TOTAL_DAYS) * 100);
  const sSec = Math.floor(ARC_START.getTime() / 1000), eSec = Math.floor(ARC_END.getTime() / 1000);
  const ws = (appSt?.myWorkouts || []).filter(w => w.type !== "story" && w.type !== "photo" && (w.createdAt?.seconds || 0) >= sSec && (w.createdAt?.seconds || 0) <= eSec);
  let kg = 0;
  ws.forEach(w => { if (w.type === "gym") (w.exercises || []).forEach(e => { if (e.isBw || e.unit === "bw" || e.unit === "sec" || e.unit === "min") return; (e.setsList || []).forEach(s => { if (!s.isBw) kg += (Number(s.reps)||0)*(Number(s.weight)||0); }); (e.dropSets || []).forEach(ds => (ds?.steps || []).forEach(s => { kg += (Number(s.reps)||0)*(Number(s.weight)||0); })); }); });
  return { day, pct, label, workouts: ws.length, kg: Math.round(kg), left: Math.max(0, TOTAL_DAYS - day) };
}

function stageSvg(stage) {
  const sw = stage === 1 ? 2.5 : stage === 2 ? 3 : 3.5;
  const col = stage === 1 ? "#64748b" : stage === 2 ? "#38bdf8" : "#67e8f9";
  const sh = stage === 1 ? [34, 66] : stage === 2 ? [24, 76] : [16, 84];
  const wst = stage === 1 ? [40, 60] : stage === 2 ? [38, 62] : [36, 64];
  const glow = stage === 3 ? `filter:drop-shadow(0 0 8px #38bdf8);` : stage === 2 ? `filter:drop-shadow(0 0 4px rgba(56,189,248,.6));` : "";
  const abs = stage === 1 ? "" : stage === 2
    ? `<line x1="50" y1="54" x2="50" y2="82" stroke="${col}" stroke-width="1.5" opacity=".7"/><line x1="41" y1="62" x2="59" y2="62" stroke="${col}" stroke-width="1.5" opacity=".7"/><line x1="42" y1="71" x2="58" y2="71" stroke="${col}" stroke-width="1.5" opacity=".7"/>`
    : `<path d="M32 50 Q50 58 68 50" fill="none" stroke="${col}" stroke-width="2"/><line x1="50" y1="52" x2="50" y2="86" stroke="${col}" stroke-width="2"/><line x1="40" y1="60" x2="60" y2="60" stroke="${col}" stroke-width="1.8"/><line x1="40" y1="69" x2="60" y2="69" stroke="${col}" stroke-width="1.8"/><line x1="42" y1="78" x2="58" y2="78" stroke="${col}" stroke-width="1.8"/>`;
  return `<svg viewBox="0 0 100 110" style="width:100%;height:96px;display:block;${glow}">
    <circle cx="50" cy="22" r="11" fill="#0f172a" stroke="${col}" stroke-width="${sw}"/>
    <path d="M${sh[0]} 44 Q50 32 ${sh[1]} 44 L${wst[1]+4} 96 L${wst[0]-4} 96 Z" fill="#131e36" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round"/>
    ${abs}
  </svg>`;
}

function ensureArcInput() {
  let inp = $("ggArcPhotoInp");
  if (!inp) {
    inp = document.createElement("input");
    inp.id = "ggArcPhotoInp"; inp.type = "file"; inp.accept = "image/*"; inp.className = "hidden";
    inp.onchange = async () => {
      const f = inp.files?.[0], slot = inp.dataset.slot;
      if (!f || !slot) return;
      const data = await compressImage(f, 420, 0.62);
      const photos = loadPhotos(); photos[slot] = data;
      if (savePhotos(photos)) showToast("📸 Saved privately on your phone!");
      inp.value = ""; renderArc();
    };
    document.body.appendChild(inp);
  }
  return inp;
}

export function renderArc() {
  if (!appSt?.currentUser) return;
  const statsCard = $("meStatsCard");
  if (!statsCard || !statsCard.parentNode) return;
  let card = $("ggArcCard");
  if (!card) {
    card = document.createElement("div"); card.id = "ggArcCard"; card.className = "card";
    statsCard.parentNode.insertBefore(card, statsCard.nextSibling);
  }
  const s = getArcStats(), photos = loadPhotos();
  const s2On = s.day >= 42 || s.workouts >= 20, s3On = s.day >= 90 || s.workouts >= 45;
  const slots = [
    { id: "s1", lbl: "JAN 1 • START", sub: "Stage 1", on: true, stage: 1 },
    { id: "s2", lbl: "WEEK 6 • LEVEL UP", sub: "Day 42 / 20w", on: s2On, stage: 2 },
    { id: "s3", lbl: "MAR 31 • 90 DAYS", sub: "Stage 3 Peak", on: s3On, stage: 3 }
  ];
  const grid = slots.map(sl => {
    const ph = photos[sl.id];
    const visual = ph ? `<img src="${ph}" style="width:100%;height:96px;object-fit:cover;border-radius:10px;display:block;${sl.on?"filter:contrast(1.06) saturate(1.1);":"opacity:.55;"}" />` : stageSvg(sl.stage);
    const bdr = sl.on ? (sl.stage===3?"border-color:#67e8f9;box-shadow:0 0 12px rgba(56,189,248,.35);":"border-color:#38bdf8;") : "border-color:rgba(148,163,184,.18);opacity:.78;";
    return `<div style="flex:1;min-width:0;background:rgba(8,12,24,.78);border:1px solid;${bdr}border-radius:12px;padding:6px;text-align:center;cursor:pointer;" onclick="app.pickArcPhoto('${sl.id}')">
      <div style="font-size:8.5px;font-weight:800;color:${sl.on?"#7dd3fc":"var(--muted)"};margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${sl.lbl}</div>
      ${visual}
      <div class="muted" style="font-size:9px;margin-top:4px;">${ph?"Tap to change":"📷 Add photo"}</div>
    </div>`;
  }).join("");

  card.innerHTML = `
    <div class="card-title"><span>🗓️ 2027 Training Arc</span><span class="title-badge">${esc(s.label)}</span></div>
    <div class="xp-bar-bg" style="margin-top:2px;"><div class="xp-bar-fill" style="width:${Math.max(s.pct, s.day===0?0:3)}%;"></div></div>
    <div class="xp-text" style="margin-bottom:10px;"><span>Jan 1 → Mar 31 (${s.pct}%)</span><span>💪 ${s.workouts}w • ${s.kg} kg</span></div>
    <div style="display:flex;gap:7px;margin-bottom:9px;">${grid}</div>
    <div class="row" style="gap:6px;">
      <button class="btn btn-primary btn-sm" style="flex:1;" onclick="app.playArcMorph()">▶ Play Evolution</button>
      ${Object.keys(photos).length?`<button class="btn btn-ghost btn-sm" onclick="app.clearArcPhotos()">Reset Pics</button>`:""}
    </div>
    <div class="muted" style="font-size:10px;text-align:center;margin-top:6px;">🔒 Photos stay private on your phone only (friends cannot see them).</div>`;
}

export function pickArcPhoto(slot) {
  const inp = ensureArcInput(); inp.dataset.slot = slot; inp.click();
}

export function clearArcPhotos() {
  if (!confirm("Remove your private transformation photos?")) return;
  try { localStorage.removeItem(pKey()); } catch {}
  renderArc(); showToast("🗑️ Transformation photos cleared");
}

export function playArcMorph() {
  clearInterval(playTimer);
  const photos = loadPhotos(), s = getArcStats();
  const stages = [
    { id: "s1", stage: 1, title: "JAN 1 • START", sub: "Day 1 — Beginning the 2027 Arc" },
    { id: "s2", stage: 2, title: "WEEK 6 • LEVEL UP", sub: "Day 42 — Momentum & Strength" },
    { id: "s3", stage: 3, title: "MAR 31 • 90 DAYS", sub: `Peak Form • ${s.workouts} Workouts • ${s.kg} kg` }
  ];
  let m = $("ggArcModal");
  if (!m) { m = document.createElement("div"); m.id = "ggArcModal"; m.className = "modal-bg hidden"; m.onclick = (e) => { if (e.target === m) closeArcMorph(); }; m.innerHTML = `<div class="modal-card" id="ggArcModalBody" style="text-align:center;"></div>`; document.body.appendChild(m); }
  let idx = 0;
  const draw = () => {
    const cur = stages[idx], ph = photos[cur.id];
    const vis = ph ? `<img src="${ph}" style="width:100%;max-height:290px;object-fit:contain;border-radius:14px;background:#050811;border:1px solid #38bdf8;transition:all .4s;" />` : `<div style="transform:scale(1.45);padding:26px 0;">${stageSvg(cur.stage)}</div>`;
    $("ggArcModalBody").innerHTML = `<div class="card-title"><span>⚡ 90-Day Evolution</span><button class="btn btn-ghost btn-sm" onclick="app.closeArcMorph()">✕</button></div><div style="font-size:15px;font-weight:900;color:#7dd3fc;margin-bottom:4px;">${cur.title}</div><div class="muted" style="margin-bottom:10px;">${cur.sub}</div><div style="margin:8px 0 12px;">${vis}</div><div class="seg" style="margin-bottom:10px;">${stages.map((st,i)=>`<button class="${i===idx?"active":""}" onclick="app.jumpArcStage(${i})">${i+1}. ${i===0?"Start":i===1?"Wk 6":"90d"}</button>`).join("")}</div><button class="btn btn-primary" onclick="app.closeArcMorph()">Keep Grinding 💪</button>`;
  };
  window._ggArcDraw = (i) => { idx = i; clearInterval(playTimer); draw(); };
  draw(); m.classList.remove("hidden");
  playTimer = setInterval(() => { idx = (idx + 1) % 3; draw(); }, 1800);
}

export function closeArcMorph() { clearInterval(playTimer); $("ggArcModal")?.classList.add("hidden"); }

export function initArc(st) {
  appSt = st;
  setInterval(() => { if (appSt?.currentUser && !$("ggArcCard")) renderArc(); }, 1200);
  renderArc();
}
export const ARC_READY = true;
