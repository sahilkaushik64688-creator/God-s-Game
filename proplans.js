import { $, esc, db, collection, addDoc, serverTimestamp, showToast } from "./helpers.js";
import { EASY_PLANS } from "./plans-easy.js";
import { MED_PLANS } from "./plans-med.js";
import { HARD_PLANS } from "./plans-hard.js";

const PRO_PLANS = [...EASY_PLANS, ...MED_PLANS, ...HARD_PLANS];

export function openProPlans(diff = "all") {
  const chipSt = (on) => on ? "border-color:#38bdf8;color:#38bdf8;background:rgba(56,189,248,0.16);font-weight:800;" : "";
  const list = diff === "all" ? PRO_PLANS : PRO_PLANS.filter(p => p.diff === diff);
  $("coachModalBody").innerHTML = `
    <div class="card-title"><span>🏆 Top Trainer Splits (${list.length})</span><button class="btn btn-ghost btn-sm" onclick="app.closeCoach()">✕</button></div>
    <div class="seg" style="margin-bottom:8px;"><button onclick="app.openCoach()">🧠 Plan Quiz</button><button class="active">🏆 Top Plans</button></div>
    <div class="chip-wrap">
      <span class="chip" style="${chipSt(diff==='all')}" onclick="app.openProPlans('all')">All (${PRO_PLANS.length})</span>
      <span class="chip" style="${chipSt(diff==='easy')}" onclick="app.openProPlans('easy')">🟢 Easy (6)</span>
      <span class="chip" style="${chipSt(diff==='medium')}" onclick="app.openProPlans('medium')">🟡 Medium (6)</span>
      <span class="chip" style="${chipSt(diff==='hard')}" onclick="app.openProPlans('hard')">🔴 Hard (6)</span>
    </div>
    ${list.map(p => `<div class="card" style="background:var(--card2);padding:11px;margin-bottom:8px;"><div class="card-title" style="margin-bottom:4px;"><span>${esc(p.name)}</span><span class="muted">${p.diffLbl}</span></div><div class="muted" style="margin-bottom:6px;">${p.level} • ${p.days} Days/wk • ${p.type==="gym"?"🏋️ Gym":"🏠 Home"}</div><div style="font-size:12px;color:#dbe2f0;margin-bottom:8px;">${esc(p.desc)}</div><button class="btn btn-primary btn-sm" style="width:100%;" onclick="app.viewProPlan('${p.id}')">👁️ View Full Week Chart</button></div>`).join("")}`;
  $("coachModal").classList.remove("hidden");
}

export function viewProPlan(id) {
  const p = PRO_PLANS.find(x => x.id === id); if (!p) return;
  const days = p.week.map(d => d.focus === "REST"
    ? `<div class="card" style="background:rgba(250,204,21,0.1);border-color:#facc15;padding:9px;margin-bottom:7px;"><b>🟡 ${d.day} — Rest & Recovery</b></div>`
    : `<div class="card" style="background:var(--card2);padding:9px;margin-bottom:7px;"><div style="font-weight:800;color:#38bdf8;margin-bottom:4px;">📅 ${d.day} — ${esc(d.focus)}</div>${d.ex.map(([n,s,r]) => `<div class="ex-line" style="display:flex;justify-content:space-between;align-items:center;"><span>• <b>${esc(n)}</b>: ${s}×${r}${/plank|wall sit|hold/i.test(n)?"s":""}</span><button class="btn btn-ghost btn-sm" style="padding:3px 7px;font-size:10px;" onclick="app.quickExGuide('${esc(n)}')">▶</button></div>`).join("")}</div>`
  ).join("");
  $("coachModalBody").innerHTML = `
    <div class="card-title"><span>${esc(p.name)}</span><button class="btn btn-ghost btn-sm" onclick="app.openProPlans('${p.diff}')">◀ Back</button></div>
    <div class="chip-wrap"><span class="tag tag-gym">${p.diffLbl}</span><span class="tag tag-home">${esc(p.level)}</span><span class="tag tag-cardio">${p.days} Days/wk</span></div>
    <div style="margin:6px 0 10px;">${days}</div>
    <button class="btn btn-primary" onclick="app.saveProPlan('${p.id}')">💾 Save Full Week to Personal Plans</button>`;
}

export async function saveProPlan(st, id) {
  const p = PRO_PLANS.find(x => x.id === id); if (!p || !st.currentUser) return;
  showToast("⏳ Saving full week...");
  for (const d of p.week) {
    if (d.focus === "REST") continue;
    await addDoc(collection(db, "routines"), {
      uid: st.currentUser.uid, creatorName: st.myProfile.name,
      name: `${d.day} — ${d.focus}`, type: p.type, scope: "personal",
      dayName: d.day, exercises: d.ex.map(([name, sets, reps]) => ({ name, sets, reps })),
      createdAt: serverTimestamp()
    });
  }
  $("coachModal").classList.add("hidden");
  window.app.setPlanScope("personal");
  window.app.switchTab("Routines");
  showToast(`🎉 "${p.name}" saved to Personal Plans!`);
}
export const PRO_READY = true;
