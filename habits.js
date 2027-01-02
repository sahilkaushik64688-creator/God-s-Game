import { $, esc, db, doc, updateDoc, getTodayKey, getWeekKey, showToast } from "./helpers.js";

const DEFAULT_HABITS = [
  { id: "h_wake", name: "Wake up at 7 AM", diff: "Easy", xp: 5 },
  { id: "h_water", name: "Drink 3L water", diff: "Medium", xp: 10 },
  { id: "h_steps", name: "Walk 8,000 steps", diff: "Hard", xp: 15 }
];
const XP_MAP = { Easy: 5, Medium: 10, Hard: 15 };
const DIFF_COL = { Easy: "#4ade80", Medium: "#facc15", Hard: "#fb7185" };

let appSt = null, tab = "todo", dayOff = 0;

function activeKey() {
  const d = new Date(); d.setDate(d.getDate() + dayOff);
  return getTodayKey(d);
}
function activeLabel() {
  if (dayOff === 0) return "Today";
  if (dayOff === -1) return "Yesterday";
  const d = new Date(); d.setDate(d.getDate() + dayOff);
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}
function getHabits() {
  const list = appSt?.myProfile?.habits;
  return Array.isArray(list) ? list : DEFAULT_HABITS;
}

function ensureCard() {
  let c = $("ggHabitCard");
  if (c) return c;
  const feedList = $("feedList");
  if (!feedList || !feedList.parentNode) return null;
  c = document.createElement("div"); c.id = "ggHabitCard"; c.className = "card";
  feedList.parentNode.insertBefore(c, feedList);
  return c;
}

export function renderHabits() {
  if (!appSt?.currentUser || !appSt?.myProfile) return;
  const c = ensureCard(); if (!c) return;
  const dk = activeKey(), all = getHabits();
  const dayLog = (appSt.myProfile.habitLog || {})[dk] || {};
  const todos = all.filter(h => !dayLog[h.id]);
  const done = all.filter(h => dayLog[h.id] === "done");
  const skip = all.filter(h => dayLog[h.id] === "skip");
  const shown = tab === "todo" ? todos : tab === "done" ? done : skip;
  const isToday = dayOff === 0;

  const rows = shown.length ? shown.map(h => {
    const col = DIFF_COL[h.diff] || "#38bdf8";
    const btns = tab === "todo"
      ? `${isToday ? `<button class="btn btn-ghost btn-sm" style="padding:5px 8px;" onclick="app.skipHabit('${esc(h.id)}')" title="Skip">»</button><button class="btn btn-primary btn-sm" style="padding:5px 9px;" onclick="app.doneHabit('${esc(h.id)}')" title="Done">✓</button>` : `<span class="muted" style="font-size:10px;">Pending</span>`}`
      : tab === "done"
      ? `<span style="font-size:11px;font-weight:800;color:#4ade80;">✓ Done</span>`
      : `${isToday ? `<button class="btn btn-ghost btn-sm" style="padding:5px 8px;" onclick="app.undoHabit('${esc(h.id)}')">Undo</button>` : `<span class="muted" style="font-size:10px;">Skipped</span>`}`;
    return `<div style="display:flex;align-items:center;gap:9px;padding:9px 10px;background:#181e2c;border:1px solid rgba(255,255,255,.08);border-radius:12px;margin-bottom:7px;">
      <div style="flex:1;min-width:0;">
        <div style="font-size:13.5px;font-weight:700;color:#f5f7fb;">${esc(h.name)}</div>
        <div style="font-size:10.5px;color:${col};font-weight:700;margin-top:1px;">Daily • ${esc(h.diff)} • +${h.xp} XP</div>
      </div>
      <div style="display:flex;gap:5px;align-items:center;flex-shrink:0;">
        ${btns}
        <button class="btn btn-danger btn-sm" style="padding:5px 7px;font-size:10px;" onclick="app.delHabit('${esc(h.id)}')" title="Delete">✕</button>
      </div>
    </div>`;
  }).join("") : `<div class="muted" style="text-align:center;padding:10px 0;">${tab==="todo"?"All done for this day! 🎉":tab==="done"?"No completed habits yet.":"No skipped habits."}</div>`;

  c.innerHTML = `
    <div class="card-title" style="margin-bottom:8px;">
      <span>Daily Quests</span>
      <div style="display:flex;gap:5px;align-items:center;">
        <button class="btn btn-ghost btn-sm" style="padding:4px 8px;" onclick="app.moveHabitDay(-1)">‹</button>
        <span class="muted" style="font-size:11px;min-width:56px;text-align:center;">${activeLabel()}</span>
        <button class="btn btn-ghost btn-sm" style="padding:4px 8px;" onclick="app.moveHabitDay(1)" ${isToday?"disabled":""}>›</button>
        <button class="btn btn-primary btn-sm" style="padding:4px 9px;" onclick="app.openAddHabit()">+</button>
      </div>
    </div>
    <div class="seg" style="margin-bottom:9px;">
      <button class="${tab==='todo'?'active':''}" onclick="app.setHabitTab('todo')">To-dos (${todos.length})</button>
      <button class="${tab==='done'?'active':''}" onclick="app.setHabitTab('done')">Done (${done.length})</button>
      <button class="${tab==='skip'?'active':''}" onclick="app.setHabitTab('skip')">Skipped (${skip.length})</button>
    </div>
    ${rows}`;
}

export function setHabitTab(t) { tab = t; renderHabits(); }
export function moveHabitDay(d) { dayOff = Math.min(0, dayOff + d); renderHabits(); }

export function openAddHabit() {
  let m = $("ggHabitModal");
  if (!m) {
    m = document.createElement("div"); m.id = "ggHabitModal"; m.className = "modal-bg hidden";
    m.onclick = (e) => { if (e.target === m) m.classList.add("hidden"); };
    m.innerHTML = `<div class="modal-card">
      <div class="card-title"><span>➕ Add Daily Quest</span><button class="btn btn-ghost btn-sm" onclick="document.getElementById('ggHabitModal').classList.add('hidden')">✕</button></div>
      <input id="ggHabName" type="text" placeholder="e.g. Sleep 8 hours / Stretch 10 min" maxlength="40" />
      <select id="ggHabDiff">
        <option value="Easy">Easy (+5 XP)</option>
        <option value="Medium" selected>Medium (+10 XP)</option>
        <option value="Hard">Hard (+15 XP)</option>
      </select>
      <button class="btn btn-primary" onclick="app.saveNewHabit()">Save Quest</button>
    </div>`;
    document.body.appendChild(m);
  }
  $("ggHabName").value = ""; m.classList.remove("hidden");
}

export async function saveNewHabit() {
  if (!appSt?.currentUser) return;
  const name = ($("ggHabName")?.value || "").trim(), diff = $("ggHabDiff")?.value || "Medium";
  if (!name) return showToast("⚠️ Type a habit name!");
  const next = [...getHabits(), { id: "h_" + Date.now(), name, diff, xp: XP_MAP[diff] || 10 }];
  await updateDoc(doc(db, "users", appSt.currentUser.uid), { habits: next });
  $("ggHabitModal")?.classList.add("hidden");
  showToast("✅ Daily quest added!");
}

export async function doneHabit(id) {
  if (!appSt?.currentUser || dayOff !== 0) return;
  const dk = activeKey(), p = appSt.myProfile, h = getHabits().find(x => x.id === id); if (!h) return;
  const hLog = { ...(p.habitLog || {}) }, curDay = { ...(hLog[dk] || {}) };
  if (curDay[id] === "done") return;
  curDay[id] = "done"; hLog[dk] = curDay;
  const paidKey = `${dk}_${id}`, paid = { ...(p.habitPaid || {}) };
  const up = { habitLog: hLog, habits: getHabits() };
  if (!paid[paidKey]) {
    paid[paidKey] = true; up.habitPaid = paid;
    const wk = getWeekKey(), addXp = h.xp || 5;
    up.xp = (p.xp || 0) + addXp;
    up.weeklyXp = (p.weekKey === wk ? (p.weeklyXp || 0) : 0) + addXp;
    up.weekKey = wk;
    showToast(`✅ Quest Complete! +${addXp} XP`);
  } else showToast("✅ Quest Complete!");
  await updateDoc(doc(db, "users", appSt.currentUser.uid), up);
}

export async function skipHabit(id) {
  if (!appSt?.currentUser || dayOff !== 0) return;
  const dk = activeKey(), hLog = { ...(appSt.myProfile.habitLog || {}) };
  hLog[dk] = { ...(hLog[dk] || {}), [id]: "skip" };
  await updateDoc(doc(db, "users", appSt.currentUser.uid), { habitLog: hLog });
  showToast("» Moved to Skipped");
}

export async function undoHabit(id) {
  if (!appSt?.currentUser || dayOff !== 0) return;
  const dk = activeKey(), hLog = { ...(appSt.myProfile.habitLog || {}) };
  const cur = { ...(hLog[dk] || {}) }; delete cur[id]; hLog[dk] = cur;
  await updateDoc(doc(db, "users", appSt.currentUser.uid), { habitLog: hLog });
}

export async function delHabit(id) {
  if (!appSt?.currentUser || !confirm("Delete this daily quest?")) return;
  await updateDoc(doc(db, "users", appSt.currentUser.uid), { habits: getHabits().filter(h => h.id !== id) });
  showToast("🗑️ Quest removed");
}

export function initHabits(st) {
  appSt = st;
  setInterval(() => { if (appSt?.currentUser && !$("ggHabitCard")) renderHabits(); }, 1200);
  renderHabits();
}
export const HABITS_READY = true;
