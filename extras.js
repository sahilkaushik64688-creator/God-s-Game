import { $, showToast } from "./helpers.js";
import { renderRtFormRows, renderTrainBuilder } from "./views.js";
import { ensureLibrary, setLibGroup, setLibEquip, setLibQuery, openExModal, closeExModal, getExById, addExToExistingPlan } from "./library.js";
import { openCoachModal, closeCoachModal, generateCoachPlan, saveCoachWeek } from "./planner.js";
import { openProPlans, viewProPlan, saveProPlan } from "./proplans.js";
import { initHelp, openHelp, closeHelp, startTour, finishTour } from "./help.js";
import { initArc, renderArc, pickArcPhoto, clearArcPhotos, playArcMorph, closeArcMorph } from "./arc.js";

export function attachExtras(app, st) {
  Object.assign(app, {
    moveRtEx(from, to) {
      from = Number(from); to = Number(to);
      if (isNaN(to) || to === from || to < 0 || to >= st.rtExRows.length) return;
      const [item] = st.rtExRows.splice(from, 1);
      st.rtExRows.splice(to, 0, item);
      renderRtFormRows(st);
    },
    moveExRow(from, to) {
      from = Number(from); to = Number(to);
      if (isNaN(to) || to === from || to < 0 || to >= st.exerciseRows.length) return;
      const [item] = st.exerciseRows.splice(from, 1);
      st.exerciseRows.splice(to, 0, item);
      renderTrainBuilder(st);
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
      closeExModal();
      st.editRoutineId = "";
      if ($("rtFormTitle")) $("rtFormTitle").textContent = "📋 New Workout Plan";
      $("rtName").value = "";
      $("rtType").value = ex.equipment === "body only" ? "home" : "gym";
      $("rtScope").value = st.planScope;
      if ($("rtDay")) $("rtDay").value = "";
      st.rtExRows = [{ name: ex.name, sets: 3, reps: "10" }];
      renderRtFormRows(st);
      $("routineForm").classList.remove("hidden");
      app.switchTab("Routines");
      showToast(`➕ Added "${ex.name}" to new plan!`);
    },
    doExNow(id, eq) {
      const ex = getExById(id); if (!ex) return;
      closeExModal();
      app.setTrainMode(eq);
      st.exerciseRows.push({ name: ex.name, unit: eq === "gym" ? "kg" : "reps", isBw: false, setsList: [{ reps: 12, weight: eq === "gym" ? 20 : 0 }], dropSets: [] });
      renderTrainBuilder(st);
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
    renderArc() { renderArc(); },
    pickArcPhoto(s) { pickArcPhoto(s); },
    clearArcPhotos() { clearArcPhotos(); },
    playArcMorph() { playArcMorph(); },
    closeArcMorph() { closeArcMorph(); },
    jumpArcStage(i) { window._ggArcDraw?.(i); }
  });
  initHelp();
  initArc(st);
}
export const EXTRAS_READY = true;
