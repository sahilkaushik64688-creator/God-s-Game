import { $, showToast, db, doc, updateDoc } from "./helpers.js";
import { LINEAGES } from "./titles.js";
import { renderRtFormRows } from "./views.js";
import { ensureLibrary, setLibGroup, setLibEquip, setLibQuery, openExModal, closeExModal, getExById, addExToExistingPlan } from "./library.js";
import { openCoachModal, closeCoachModal, generateCoachPlan, saveCoachWeek } from "./planner.js";
import { openProPlans, viewProPlan, saveProPlan } from "./proplans.js";
import { initHelp, openHelp, closeHelp, startTour, finishTour } from "./help.js";
import { initChat, toggleChatBox, sendChatMsg, delChatMsg } from "./chat.js";

const KING_TITLES_LIST = [
  { id: "DangerLord07", icon: "🔥", desc: "Supreme Sovereign of Crushing Iron & PRs" },
  { id: "BlueDragon27", icon: "🌊", desc: "Dragon Sovereign of Speed, Cardio & Unyielding Streaks" },
  { id: "KINGx • Apex Monarch", icon: "👑", desc: "Undisputed royal ruler of the Arena" },
  { id: "KINGx • Void Sovereign", icon: "🌌", desc: "Wielder of dark power from the Abyssal Void" },
  { id: "KINGx • Cataclysm Overlord", icon: "⚡", desc: "Bringer of cataclysmic volume & destruction" },
  { id: "auto", icon: "🎲", desc: "Procedural Dynamic King Title (Auto-forged)" }
];

function ensureModal(id) {
  let m = $(id);
  if (!m) {
    m = document.createElement("div");
    m.id = id;
    m.className = "modal-bg hidden";
    m.onclick = (e) => { if (e.target === m) m.classList.add("hidden"); };
    m.innerHTML = `<div class="modal-card" id="${id}Body"></div>`;
    document.body.appendChild(m);
  }
  return m;
}

export function attachExtras(app, st) {
  Object.assign(app, {
    ensureLib() { ensureLibrary(); },
    setLibGroup(g) { setLibGroup(g); },
    setLibEquip(e) { setLibEquip(e); },
    setLibQuery(q) { setLibQuery(q); },
    openEx(id) { openExModal(st, id); },
    closeEx() { closeExModal(); },
    addExToPlan(id) { addExToExistingPlan(st, id); },
    newPlanWithEx(id) {
      const ex = getExById(id); if (!ex) return;
      closeExModal();
      st.editRoutineId = "";
      if ($("rtFormTitle")) $("rtFormTitle").textContent = "📋 New Workout Plan";
      $("rtName").value = "";
      $("rtType").value = ex.equipment === "body only" ? "home" : "gym";
      $("rtScope").value = st.planScope;
      if ($("rtDay")) $("rtDay").value = "";
      st.rtExRows = [{ name: ex.name, sets: 3, reps: 10 }];
      renderRtFormRows(st);
      $("routineForm").classList.remove("hidden");
      app.switchTab("Routines");
      showToast(`➕ Added "${ex.name}" to new plan!`);
    },
    doExNow(id, eq) {
      const ex = getExById(id); if (!ex) return;
      closeExModal();
      app.setTrainMode(eq);
      st.exerciseRows.push({ name: ex.name, setsList: [{ reps: 12, weight: eq === "gym" ? 20 : 0 }] });
      app.switchTab("Train");
      showToast(`⚡ Added "${ex.name}" to Train!`);
    },
    openCoach() {
      openCoachModal();
      const body = $("coachModalBody");
      const bar = document.createElement("div");
      bar.className = "seg";
      bar.style.marginBottom = "10px";
      bar.innerHTML = `<button class="active">🧠 Plan Quiz</button><button onclick="app.openProPlans('all')">🏆 Top Plans</button>`;
      if (body && body.children[1]) body.insertBefore(bar, body.children[1]);
    },
    closeCoach() { closeCoachModal(); },
    generateCoachPlan() { generateCoachPlan(); },
    saveCoachWeek() { saveCoachWeek(st); },
    openProPlans(d) { openProPlans(d); },
    viewProPlan(id) { viewProPlan(id); },
    saveProPlan(id) { saveProPlan(st, id); },
    quickExGuide(name) {
      closeCoachModal();
      const inp = $("libSearch"); if (inp) inp.value = name;
      setLibGroup("All"); setLibEquip("all"); setLibQuery(name);
      app.switchTab("Lib");
      ensureLibrary();
    },
    openHelp() { openHelp(); },
    closeHelp() { closeHelp(); },
    startTour() { startTour(0); },
    tourStep(n) { startTour(n); },
    finishTour() { finishTour(); },
    toggleChatBox() { toggleChatBox(); },
    sendChatMsg() { sendChatMsg(); },
    delChatMsg(at) { delChatMsg(at); },

    openLineageModal() {
      const m = ensureModal("lineageModal");
      const cur = st.myProfile?.lineage || "human";
      $("lineageModalBody").innerHTML = `
        <div class="card-title"><span>🧬 Choose Fantasy Bloodline</span><button class="btn btn-ghost btn-sm" onclick="$('lineageModal').classList.add('hidden')">✕</button></div>
        <div class="muted" style="margin-bottom:10px;">Your bloodline shapes your avatar aura and unlocks 7,000+ procedural fantasy RPG titles!</div>
        ${Object.values(LINEAGES).map(l => {
          const active = cur === l.id, isKing = l.id === "kingx";
          const border = active ? `border:1.5px solid ${l.color};box-shadow:0 0 14px ${l.color}45;` : "border:1px solid rgba(148,163,184,0.18);";
          const bg = isKing ? "background:linear-gradient(135deg,rgba(168,85,247,0.22),rgba(56,189,248,0.18));" : "background:var(--card2);";
          return `<div class="card" style="${bg}${border}padding:11px;margin-bottom:8px;cursor:pointer;" onclick="app.setLineage('${l.id}')">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <b style="color:${l.color};font-size:15px;">${l.icon} ${l.name}</b>
              ${active ? `<span class="title-badge" style="border-color:${l.color};color:${l.color};">EQUIPPED</span>` : ""}
            </div>
            <div class="muted" style="font-size:12px;margin-top:3px;">${l.desc}</div>
            ${isKing ? `<div style="font-size:11px;color:#c084fc;font-weight:700;margin-top:4px;">👑 Unlocks DangerLord07, BlueDragon27 & Supreme Monarch titles!</div>` : ""}
          </div>`;
        }).join("")}`;
      m.classList.remove("hidden");
    },
    async setLineage(race) {
      if (!st.currentUser) return;
      await updateDoc(doc(db, "users", st.currentUser.uid), { lineage: race });
      $("lineageModal")?.classList.add("hidden");
      showToast(`🧬 Bloodline awakened: ${LINEAGES[race]?.name || race}!`);
    },

    openKingModal() {
      const m = ensureModal("kingModal");
      const cur = st.myProfile?.customKingTitle || "auto";
      $("kingModalBody").innerHTML = `
        <div class="card-title"><span>👑 Exclusive KINGx Titles</span><button class="btn btn-ghost btn-sm" onclick="$('kingModal').classList.add('hidden')">✕</button></div>
        <div class="muted" style="margin-bottom:10px;">Select your royal Sovereign epithet:</div>
        ${KING_TITLES_LIST.map(t => {
          const active = (t.id === "auto" && !st.myProfile?.customKingTitle) || cur === t.id;
          return `<div class="card" style="background:var(--card2);border:1px solid ${active ? '#c084fc' : 'var(--border)'};padding:11px;margin-bottom:8px;cursor:pointer;" onclick="app.setKingTitle('${t.id}')">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <b style="color:#f4f7fd;font-size:14px;">${t.icon} ${t.id === "auto" ? "Procedural Auto-Forged" : t.id}</b>
              ${active ? `<span class="title-badge" style="border-color:#c084fc;color:#c084fc;">EQUIPPED</span>` : ""}
            </div>
            <div class="muted" style="font-size:11.5px;margin-top:3px;">${t.desc}</div>
          </div>`;
        }).join("")}`;
      m.classList.remove("hidden");
    },
    async setKingTitle(tId) {
      if (!st.currentUser) return;
      const val = tId === "auto" ? "" : tId;
      await updateDoc(doc(db, "users", st.currentUser.uid), { customKingTitle: val });
      $("kingModal")?.classList.add("hidden");
      showToast(val ? `👑 Equipped title: ${val}!` : `👑 Procedural King title active!`);
    }
  });
  initHelp();
  initChat(st);
}
export const EXTRAS_READY = true;
