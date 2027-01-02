import { $, showToast } from "./helpers.js";
import { renderRtFormRows, renderTrainBuilder } from "./views.js";
import { ensureLibrary, setLibGroup, setLibEquip, setLibQuery, openExModal, closeExModal, getExById, addExToExistingPlan } from "./library.js";
import { openCoachModal, closeCoachModal, generateCoachPlan, saveCoachWeek } from "./planner.js";
import { openProPlans, viewProPlan, saveProPlan } from "./proplans.js";
import { initHelp, openHelp, closeHelp, startTour, finishTour } from "./help.js";
import { initArc, renderArc, pickArcPhoto, clearArcPhotos, playArcMorph, closeArcMorph } from "./arc.js";
import { initNotifs, openNotifs, closeNotifs, markAllNotifsRead, openNotifPost, askNotifPerm } from "./notifications.js";
import { initHabits, renderHabits, setHabitTab, moveHabitDay, openAddHabit, saveNewHabit, doneHabit, skipHabit, undoHabit, delHabit } from "./habits.js";
import { openDpPicker, closeDpPicker, selectPreset, savePresetDp } from "./presets.js";

const NAV_SVGS = {
  navFeed: `<svg viewBox="0 0 24 24"><path d="M12 3c.5 3.5-2 5.5-2 8.5a2 2 0 0 0 4 0c0-1.5-.5-2.5-.5-2.5 2.5 1.8 4.5 4.2 4.5 7A6 6 0 1 1 6 16c0-4.2 3.2-7.5 6-13z"/></svg>`,
  navTrain: `<svg viewBox="0 0 24 24"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>`,
  navFuel: `<svg viewBox="0 0 24 24"><path d="M12 3.5s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10.5 12 3.5 12 3.5z"/></svg>`,
  navRanks: `<svg viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/></svg>`,
  navRoutines: `<svg viewBox="0 0 24 24"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>`,
  navMe: `<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>`
};

function upgradeNavIcons() {
  Object.entries(NAV_SVGS).forEach(([id, svg]) => {
    const ico = document.querySelector(`#${id} .ico`);
    if (ico) ico.innerHTML = svg;
  });
}

export function attachExtras(app, st) {
  Object.assign(app, {
    moveRtEx(from, to) {
      from = Number(from); to = Number(to);
      if (isNaN(to) || to === from || to < 0 || to >= st.rtExRows.length) return;
      const [item] = st.rtExRows.splice(from, 1);
      st.rtExRows.splice(to, 0, item); renderRtFormRows(st);
    },
    moveExRow(from, to) {
      from = Number(from); to = Number(to);
      if (isNaN(to) || to === from || to < 0 || to >= st.exerciseRows.length) return;
      const [item] = st.exerciseRows.splice(from, 1);
      st.exerciseRows.splice(to, 0, item); renderTrainBuilder(st);
    },
    ensureLib() { ensureLibrary(); },
    setLibGroup(g) { setLibGroup(g); },
    setLibEquip(e) { setLibEquip(e); },
    setLibQuery(q) { setLibQuery(q); },
    openEx(id) { openExModal(st, id); },
    closeEx() { closeExModal(); },
    addExToPlan(id) { addExToExistingPlan(st, id); },
    newPlanWithEx(id) {
      const ex = getExById(id); if (!ex) return;
      closeExModal(); st.editRoutineId = "";
      if ($("rtFormTitle")) $("rtFormTitle").textContent = "📋 New Workout Plan";
      $("rtName").value = ""; $("rtType").value = ex.equipment === "body only" ? "home" : "gym";
      $("rtScope").value = st.planScope; if ($("rtDay")) $("rtDay").value = "";
      st.rtExRows = [{ name: ex.name, sets: 3, reps: "10" }];
      renderRtFormRows(st); $("routineForm").classList.remove("hidden");
      app.switchTab("Routines"); showToast(`➕ Added "${ex.name}" to new plan!`);
    },
    doExNow(id, eq) {
      const ex = getExById(id); if (!ex) return;
      closeExModal(); app.setTrainMode(eq);
      st.exerciseRows.push({ name: ex.name, unit: eq === "gym" ? "kg" : "reps", isBw: false, setsList: [{ reps: 12, weight: eq === "gym" ? 20 : 0 }], dropSets: [] });
      renderTrainBuilder(st); app.switchTab("Train"); showToast(`⚡ Added "${ex.name}" to Train!`);
    },
    openCoach() {
      openCoachModal();
      const body = $("coachModalBody"), bar = document.createElement("div");
      bar.className = "seg"; bar.style.marginBottom = "10px";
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
      closeCoachModal(); const inp = $("libSearch"); if (inp) inp.value = name;
      setLibGroup("All"); setLibEquip("all"); setLibQuery(name);
      app.switchTab("Lib"); ensureLibrary();
    },
    openHelp() { openHelp(); }, closeHelp() { closeHelp(); },
    startTour() { startTour(0); }, tourStep(n) { startTour(n); }, finishTour() { finishTour(); },
    renderArc() { renderArc(); }, pickArcPhoto(s) { pickArcPhoto(s); },
    clearArcPhotos() { clearArcPhotos(); }, playArcMorph() { playArcMorph(); },
    closeArcMorph() { closeArcMorph(); }, jumpArcStage(i) { window._ggArcDraw?.(i); },
    openNotifs() { openNotifs(); }, closeNotifs() { closeNotifs(); },
    markAllNotifsRead() { markAllNotifsRead(); },
    openNotifPost(n, p, c) { openNotifPost(n, p, c); },
    askNotifPerm() { askNotifPerm(); },
    setHabitTab(t) { setHabitTab(t); }, moveHabitDay(d) { moveHabitDay(d); },
    openAddHabit() { openAddHabit(); },
    async saveNewHabit() { await saveNewHabit(); setTimeout(renderHabits, 200); },
    async doneHabit(id) { await doneHabit(id); setTimeout(renderHabits, 200); },
    async skipHabit(id) { await skipHabit(id); setTimeout(renderHabits, 200); },
    async undoHabit(id) { await undoHabit(id); setTimeout(renderHabits, 200); },
    async delHabit(id) { await delHabit(id); setTimeout(renderHabits, 200); },
    pickDp() { openDpPicker(st); },
    closeDpPicker() { closeDpPicker(); },
    selectPreset(id) { selectPreset(id); },
    savePresetDp() { savePresetDp(); }
  });
  upgradeNavIcons();
  initHelp();
  initArc(st);
  initNotifs(st);
  initHabits(st);
  setInterval(() => { if (st?.currentUser) renderHabits(); }, 2500);
}
export const EXTRAS_READY = true;
