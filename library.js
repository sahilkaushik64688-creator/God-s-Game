import { $, esc, db, collection, addDoc, deleteDoc, doc, serverTimestamp, showToast } from "./helpers.js";

const DB_URL = "https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@v1.0.0/dist/exercises.json";
const IMG_BASE = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/";

const GROUPS = {
  All: null,
  Chest: ["chest"],
  Back: ["lats", "middle back", "lower back", "traps"],
  Shoulders: ["shoulders"],
  Biceps: ["biceps"],
  Triceps: ["triceps"],
  Legs: ["quadriceps", "hamstrings", "glutes", "calves", "abductors", "adductors"],
  Abs: ["abdominals"],
  Forearms: ["forearms"],
  Cardio: "cardio"
};

let allEx = [], loading = false, animTimer = null;
let curGroup = "Chest", curEquip = "all", curQuery = "";

export async function ensureLibrary() {
  if (allEx.length) { renderLib(); return; }
  if (loading) return;
  loading = true;
  $("libList").innerHTML = `<div class="card muted" style="text-align:center;">⏳ Loading 800+ exercises...</div>`;
  try {
    const res = await fetch(DB_URL);
    allEx = await res.json();
    renderLib();
  } catch {
    $("libList").innerHTML = `<div class="card muted" style="text-align:center;color:var(--fire);">⚠️ Could not load exercises. Check internet and try again.</div>`;
  }
  loading = false;
}

export function setLibGroup(g) { curGroup = g; renderLib(); }
export function setLibEquip(e) { curEquip = e; renderLib(); }
export function setLibQuery(q) { curQuery = (q || "").trim().toLowerCase(); renderLib(); }

export function renderLib() {
  const chipSt = (on) => on ? "border-color:#38bdf8;color:#38bdf8;background:rgba(56,189,248,0.16);font-weight:800;" : "";
  $("libChips").innerHTML = Object.keys(GROUPS).map(g => `<span class="chip" style="${chipSt(curGroup===g)}" onclick="app.setLibGroup('${g}')">${g}</span>`).join("");
  ["all","gym","home"].forEach(k => $("libEq_" + k)?.classList.toggle("active", curEquip === k));

  const target = GROUPS[curGroup];
  const filtered = allEx.filter(ex => {
    if (curGroup !== "All") {
      if (target === "cardio") { if (ex.category !== "cardio") return false; }
      else if (!(ex.primaryMuscles || []).some(m => target.includes(m))) return false;
    }
    if (curEquip === "home" && ex.equipment !== "body only") return false;
    if (curEquip === "gym" && ex.equipment === "body only") return false;
    if (curQuery && !ex.name.toLowerCase().includes(curQuery)) return false;
    return true;
  });

  $("libCount").textContent = `${filtered.length} found`;
  if (!filtered.length) {
    $("libList").innerHTML = `<div class="card muted" style="text-align:center;">No exercises match. Try another name or muscle!</div>`;
    return;
  }
  const shown = filtered.slice(0, 35);
  $("libList").innerHTML = shown.map(ex => {
    const img = ex.images?.[0] ? `<img src="${IMG_BASE}${ex.images[0]}" loading="lazy" style="width:58px;height:58px;border-radius:10px;object-fit:cover;background:#0b0d14;flex-shrink:0;border:1px solid var(--border);" />` : "";
    const eq = ex.equipment === "body only" ? "🏠 Home" : `🏋️ ${ex.equipment || "Gym"}`;
    return `<div class="card" style="padding:10px;display:flex;gap:10px;align-items:center;cursor:pointer;" onclick="app.openEx('${esc(ex.id)}')">${img}<div style="flex:1;min-width:0;"><div style="font-weight:800;font-size:14px;">${esc(ex.name)}</div><div class="muted" style="margin-top:2px;">${esc(eq)} • ${esc(ex.level || "all")}</div></div><span style="color:#38bdf8;font-weight:900;">▶</span></div>`;
  }).join("") + (filtered.length > 35 ? `<div class="muted" style="text-align:center;padding:6px;">Showing first 35 of ${filtered.length}. Type in search to narrow down!</div>` : "");
}

export function openExModal(st, id) {
  const ex = allEx.find(x => x.id === id); if (!ex) return;
  clearInterval(animTimer);
  const imgs = (ex.images || []).map(p => IMG_BASE + p);
  const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent("how to do " + ex.name + " proper form tutorial")}`;
  const myPlans = st.routines.filter(r => r.uid === st.currentUser?.uid);
  const planOpts = myPlans.map(r => `<option value="${esc(r.id)}">${r.scope==="personal"?"🔒":"🌍"} ${esc(r.name)}</option>`).join("");
  const steps = (ex.instructions || []).map((t, i) => `<div class="ex-line"><b>${i + 1}.</b> ${esc(t)}</div>`).join("") || `<div class="muted">Tap Watch Video Tutorial below for step-by-step form.</div>`;
  const eq = ex.equipment === "body only" ? "home" : "gym";
  $("exModalBody").innerHTML = `
    <div class="card-title"><span>${esc(ex.name)}</span><button class="btn btn-ghost btn-sm" onclick="app.closeEx()">✕</button></div>
    ${imgs.length ? `<img id="exAnimImg" src="${imgs[0]}" style="width:100%;max-height:240px;object-fit:contain;background:#070a12;border-radius:12px;border:1px solid var(--border);margin-bottom:8px;" />` : ""}
    <div class="chip-wrap"><span class="tag tag-gym">${esc((ex.primaryMuscles||[]).join(", ")||"full body")}</span><span class="tag tag-home">${esc(ex.equipment||"gym")}</span><span class="tag tag-cardio">${esc(ex.level||"all")}</span></div>
    <a href="${ytUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-danger" style="display:block;text-align:center;text-decoration:none;margin:8px 0;">▶️ Watch Video Tutorial (YouTube)</a>
    <div style="font-weight:800;font-size:13px;margin:8px 0 4px;">📖 How to Do It:</div>
    <div style="max-height:170px;overflow-y:auto;margin-bottom:10px;">${steps}</div>
    <div style="font-weight:800;font-size:13px;margin:8px 0 4px;">➕ Add to Plan:</div>
    ${myPlans.length ? `<div class="row" style="margin-bottom:8px;"><select id="libPlanPick" style="margin:0;">${planOpts}</select><button class="btn btn-primary btn-sm" onclick="app.addExToPlan('${esc(ex.id)}')">Add</button></div>` : ""}
    <div class="row"><button class="btn btn-ghost btn-sm" onclick="app.newPlanWithEx('${esc(ex.id)}')">📋 New Plan</button><button class="btn btn-cyan btn-sm" onclick="app.doExNow('${esc(ex.id)}','${eq}')">⚡ Do Now</button></div>`;
  $("exModal").classList.remove("hidden");
  if (imgs.length > 1) {
    let idx = 0;
    animTimer = setInterval(() => {
      const el = $("exAnimImg"); if (!el) { clearInterval(animTimer); return; }
      idx = (idx + 1) % imgs.length; el.src = imgs[idx];
    }, 900);
  }
}

export function closeExModal() { clearInterval(animTimer); $("exModal").classList.add("hidden"); }
export function getExById(id) { return allEx.find(x => x.id === id) || null; }

export async function addExToExistingPlan(st, exId) {
  const ex = getExById(exId), pid = $("libPlanPick")?.value;
  const r = st.routines.find(x => x.id === pid);
  if (!ex || !r || r.uid !== st.currentUser?.uid) return;
  const nextEx = [...(r.exercises || []), { name: ex.name, sets: 3, reps: 10 }];
  await addDoc(collection(db, "routines"), { uid: st.currentUser.uid, creatorName: st.myProfile.name, name: r.name, type: r.type, scope: r.scope || "global", dayName: r.dayName || "", exercises: nextEx, createdAt: serverTimestamp() });
  await deleteDoc(doc(db, "routines", r.id));
  closeExModal(); showToast(`✅ Added to "${r.name}"!`);
}
export const LIB_READY = true;
