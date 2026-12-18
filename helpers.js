import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, updateDoc, addDoc, deleteDoc, collection, query, where, orderBy, limit, onSnapshot, arrayUnion, arrayRemove, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

export const INVITE_CODE = "GODGAME77";
const firebaseConfig = {
  apiKey: "AIzaSyB56dbSk4bQXEElCXMU3h2YKKS2Rv1Modg",
  authDomain: "god-game-2c69d.firebaseapp.com",
  projectId: "god-game-2c69d",
  storageBucket: "god-game-2c69d.firebasestorage.app",
  messagingSenderId: "770998462219",
  appId: "1:770998462219:web:c9c464fa98aeefd2b9e40e"
};

const fbApp = initializeApp(firebaseConfig);
export const auth = getAuth(fbApp);
export const db = getFirestore(fbApp);
export { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, doc, setDoc, getDoc, updateDoc, addDoc, deleteDoc, collection, query, where, orderBy, limit, onSnapshot, arrayUnion, arrayRemove, serverTimestamp };

export const GYM_PRESETS = ["Bench Press", "Squat", "Deadlift", "Overhead Press", "Lat Pulldown", "Barbell Row", "Bicep Curl", "Leg Press"];
export const HOME_PRESETS = ["Push-ups", "Bodyweight Squats", "Pull-ups", "Lunges", "Plank (sec)", "Burpees", "Pike Push-ups", "Crunches"];
export const $ = (id) => document.getElementById(id);
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function getTodayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function getYesterdayKey() {
  const d = new Date(); d.setDate(d.getDate() - 1); return getTodayKey(d);
}
export function getWeekKey(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const y0 = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return `${d.getUTCFullYear()}-W${String(Math.ceil((((d - y0) / 86400000) + 1) / 7)).padStart(2, "0")}`;
}
export function getLevelInfo(xp = 0) {
  let level = 1, rem = xp;
  while (true) {
    const need = 50 + level * 100;
    if (rem < need) return { level, cur: rem, need, pct: Math.round((rem / need) * 100) };
    rem -= need; level++;
  }
}
export function computeUniqueTitles(users) {
  const sorted = [...users].sort((a, b) => (b.xp || 0) - (a.xp || 0));
  const used = new Set(), map = {};
  for (const u of sorted) {
    const g = u.gymCount || 0, h = u.homeCount || 0, c = u.cardioCount || 0, tot = g + h + c;
    const list = [];
    if (tot === 0) list.push("Awakened Rookie", "Fresh Challenger", "Day-One Initiate");
    else {
      if (g > 0 && h > 0 && c > 0) list.push("Hybrid God", "Omni-Athlete", "Tri-Mode Beast");
      if ((u.prsHit || 0) >= 3) list.push("PR Destroyer", "Limit Breaker", "Record Shatterer");
      if ((u.streak || 0) >= 7) list.push("Unstoppable Flame", "Eternal Grinder", "Iron Discipline");
      if (g >= h && g >= c && g > 0) {
        if ((u.totalVolumeKg || 0) >= 10000) list.push("Titan of Iron", "Gravity Crusher");
        list.push("Iron Warlord", "Gym Gladiator", "Heavy Lifter");
      }
      if (c >= g && c >= h && c > 0) {
        if ((u.totalCardioKm || 0) >= 25) list.push("Speed Demon", "Sonic Strider");
        list.push("Road Phantom", "Endurance Engine", "Cardio King");
      }
      if (h >= g && h >= c && h > 0) list.push("Calisthenics Monk", "Home Warrior", "Shadow Grinder", "Floor General");
      if ((u.waterGoalsHit || 0) >= 5) list.push("Clean Machine", "Hydro Alchemist");
      if ((u.cheersGiven || 0) >= 10) list.push("Squad Hype Boss", "Morale Commander");
      list.push("Arena Fighter", "Rising Legend", "Relentless Soul");
    }
    let picked = list.find(t => !used.has(t)) || `${list[0]} • Lv.${getLevelInfo(u.xp || 0).level}`;
    used.add(picked); map[u.uid] = picked;
  }
  return map;
}
export function showToast(msg) {
  const t = $("toast"); t.textContent = msg; t.classList.remove("hidden");
  clearTimeout(window._toastTimer); window._toastTimer = setTimeout(() => t.classList.add("hidden"), 3200);
}
export function getTodayFuel(st) {
  const p = st.myProfile;
  if (!p || p.fuelDate !== getTodayKey()) return { water: 0, calories: 0, waterBonusClaimed: false };
  return { water: p.waterToday || 0, calories: p.caloriesToday || 0, waterBonusClaimed: !!p.waterBonusClaimed };
}
function formatEx(e, isGym) {
  if (Array.isArray(e.setsList) && e.setsList.length) {
    return e.setsList.map((s, i) => `S${i + 1}: ${s.reps}${isGym && s.weight > 0 ? `×${s.weight}kg` : " reps"}`).join(" | ");
  }
  return `${e.sets} × ${e.reps}${isGym && e.weight > 0 ? ` @ ${e.weight}kg` : ""}`;
}
function formatTime(ts) {
  return ts?.toDate ? ts.toDate().toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "Just now";
}
export function renderHUD(st) {
  const p = st.myProfile; if (!p) return;
  const titles = computeUniqueTitles(st.allUsers), { level, cur, need, pct } = getLevelInfo(p.xp || 0), streak = p.streak || 0;
  $("hudName").textContent = p.name;
  $("hudTitle").textContent = `🏅 ${titles[p.uid] || "Warrior"}`;
  $("hudStreak").textContent = `🔥 ${streak}d`;
  $("hudLevel").textContent = `Lv. ${level}`;
  $("hudXpFill").style.width = `${pct}%`;
  $("hudXpLabel").textContent = `${cur} / ${need} XP (Total: ${p.xp || 0})`;
  $("hudMult").textContent = `Streak Bonus: ${(1 + Math.min(streak * 0.05, 0.5)).toFixed(2)}x`;
}
export function renderFeed(st) {
  const today = getTodayKey(); $("todayDateLabel").textContent = today;
  const titles = computeUniqueTitles(st.allUsers), byId = Object.fromEntries(st.allUsers.map(u => [u.uid, u]));
  const active = st.allUsers.filter(u => u.lastWorkoutDate === today);
  $("todayStrip").innerHTML = active.length ? active.map(u => `<div class="today-user" onclick="app.openPlayer('${u.uid}')"><div class="avatar">${esc((u.name||"?")[0].toUpperCase())}</div><div style="font-weight:800;overflow:hidden;text-overflow:ellipsis;">${esc(u.name)}</div></div>`).join("") : `<span class="muted">No one has logged today yet — be first!</span>`;
  if (!st.feedPosts.length) { $("feedList").innerHTML = `<div class="card muted" style="text-align:center;">No workouts yet. Tap <b>Train</b> to start!</div>`; return; }
  $("feedList").innerHTML = st.feedPosts.map(p => {
    const u = byId[p.uid] || { name: p.userName || "Warrior", xp: 0 }, lv = getLevelInfo(u.xp || 0).level;
    const cheers = p.cheers || [], cheered = cheers.includes(st.currentUser.uid), cmts = p.comments || [];
    const tagCls = p.type === "gym" ? "tag-gym" : p.type === "home" ? "tag-home" : "tag-cardio";
    const det = p.type === "cardio"
      ? `<div class="ex-line">🏃 <b>${esc(p.activity)}</b> — ${p.distance} km in ${p.duration} mins (${p.distance > 0 ? (p.duration / p.distance).toFixed(1) : "-"} min/km)</div>`
      : (p.exercises || []).map(e => `<div class="ex-line">• <b>${esc(e.name)}</b>: ${formatEx(e, p.type === "gym")}</div>`).join("");
    const pr = (p.prs && p.prs.length) ? `<div class="pr-badge">🏆 NEW PR: ${p.prs.map(esc).join(", ")}</div>` : "";
    const note = p.note ? `<div class="muted" style="margin-top:6px;">"${esc(p.note)}"</div>` : "";
    const delBtn = p.uid === st.currentUser?.uid ? `<button class="cheer-btn" style="margin-left:auto;color:var(--fire);" onclick="app.deleteWorkout('${p.id}')">🗑️</button>` : "";
    return `<div class="card"><div style="display:flex;justify-content:space-between;margin-bottom:8px;"><div><div style="font-weight:900;font-size:15px;"><span class="clickable" onclick="app.openPlayer('${p.uid}')">${esc(u.name)}</span> <span class="muted">• Lv.${lv}</span></div><div style="font-size:11px;color:var(--gold);font-weight:700;">${esc(titles[p.uid]||"Warrior")} • ${formatTime(p.createdAt)}</div></div><div style="text-align:right;"><span class="tag ${tagCls}">${esc(p.type)}</span><div style="font-size:12px;font-weight:900;color:var(--cyan);margin-top:3px;">+${p.xpEarned||0} XP</div></div></div>${det}${pr}${note}<div class="post-actions"><button class="cheer-btn ${cheered?"cheered":""}" onclick="app.toggleCheer('${p.id}')">🔥 Cheer (${cheers.length})</button><button class="cheer-btn" onclick="app.toggleComments('${p.id}')">💬 (${cmts.length})</button>${delBtn}</div><div class="comment-box ${st.openComments.has(p.id)?"":"hidden"}">${cmts.map(c=>`<div class="comment-item"><b>${esc(c.name)}:</b> ${esc(c.text)}</div>`).join("")}<div class="row" style="margin-top:6px;"><input id="cmt_${p.id}" type="text" placeholder="Hype your friend..." style="margin:0;padding:8px;" /><button class="btn btn-primary btn-sm" onclick="app.addComment('${p.id}')">Send</button></div></div></div>`;
  }).join("");
}
export function renderTrainBuilder(st) {
  const isGym = st.trainMode === "gym", presets = isGym ? GYM_PRESETS : HOME_PRESETS;
  $("strengthTitle").textContent = isGym ? "🏋️ Log Gym Workout" : "🏠 Log Home Workout";
  $("quickChips").innerHTML = presets.map(n => `<span class="chip" onclick="app.quickAddEx('${esc(n)}')">+ ${esc(n)}</span>`).join("");
  $("exerciseRows").innerHTML = st.exerciseRows.map((ex, i) => `
    <div class="card" style="background:var(--card2);padding:10px;margin-bottom:8px;">
      <div class="row" style="margin-bottom:8px;">
        <input type="text" placeholder="Exercise (e.g. Bench Press)" value="${esc(ex.name)}" oninput="app.updateExName(${i},this.value)" style="margin:0;" />
        <button class="btn btn-danger btn-sm" onclick="app.removeExerciseRow(${i})">✕</button>
      </div>
      ${(ex.setsList || []).map((s, si) => `
        <div class="set-row">
          <span class="set-lbl">S${si + 1}</span>
          <input type="number" placeholder="Reps" value="${s.reps}" oninput="app.updateSet(${i},${si},'reps',this.value)" />
          <span class="set-unit">reps</span>
          ${isGym ? `<input type="number" step="0.5" placeholder="kg" value="${s.weight}" oninput="app.updateSet(${i},${si},'weight',this.value)" /><span class="set-unit">kg</span>` : ""}
          ${ex.setsList.length > 1 ? `<button class="btn btn-danger btn-sm" onclick="app.removeSet(${i},${si})">✕</button>` : ""}
        </div>`).join("")}
      <button class="btn btn-ghost btn-sm" style="width:100%;margin-top:4px;" onclick="app.addSet(${i})">+ Add Set</button>
    </div>`).join("");
}
export function renderFuel(st) {
  const p = st.myProfile; if (!p) return;
  const fuel = getTodayFuel(st), wg = p.waterGoal || 3000, cg = p.calGoal || 2200;
  $("waterText").textContent = `${fuel.water} / ${wg} ml`;
  $("waterFill").style.width = `${Math.min(100, Math.round((fuel.water / wg) * 100))}%`;
  $("calText").textContent = `${fuel.calories} / ${cg} kcal`;
  $("calFill").style.width = `${Math.min(100, Math.round((fuel.calories / cg) * 100))}%`;
  $("goalWater").value = wg; $("goalCal").value = cg;
}
export function renderRanks(st) {
  const wk = getWeekKey(), titles = computeUniqueTitles(st.allUsers);
  $("weekLabel").textContent = wk;
  $("rankHeading").textContent = st.rankMode === "weekly" ? "Weekly Leaderboard" : "All-Time Power";
  const list = [...st.allUsers].map(u => ({ ...u, dXp: st.rankMode === "weekly" ? (u.weekKey === wk ? (u.weeklyXp || 0) : 0) : (u.xp || 0) })).sort((a, b) => b.dXp - a.dXp);
  $("rankList").innerHTML = list.map((u, i) => `<div class="rank-row ${u.uid===st.currentUser?.uid?"me":""}" onclick="app.openPlayer('${u.uid}')"><div class="rank-num">${i===0?"👑":i===1?"🥈":i===2?"🥉":`#${i+1}`}</div><div style="flex:1;"><div style="font-weight:900;">${esc(u.name)} <span class="muted">Lv.${getLevelInfo(u.xp||0).level}</span></div><div style="font-size:11px;color:var(--gold);font-weight:700;">${esc(titles[u.uid]||"Warrior")} • 🔥${u.streak||0}d</div></div><div style="text-align:right;font-weight:900;color:var(--cyan);">${u.dXp} XP</div></div>`).join("");
}
export function renderRtFormRows(st) {
  $("rtExList").innerHTML = st.rtExRows.map((ex, i) => `<div class="row" style="margin-bottom:6px;"><input type="text" placeholder="Exercise" value="${esc(ex.name)}" oninput="app.updateRtEx(${i},'name',this.value)" style="margin:0;flex:2;" /><input type="number" placeholder="Sets" value="${ex.sets}" oninput="app.updateRtEx(${i},'sets',this.value)" style="margin:0;" /><input type="number" placeholder="Reps" value="${ex.reps}" oninput="app.updateRtEx(${i},'reps',this.value)" style="margin:0;" /><button class="btn btn-danger btn-sm" onclick="app.removeRtEx(${i})">✕</button></div>`).join("");
}
export function renderRoutines(st) {
  if (!st.routines.length) { $("routineList").innerHTML = `<div class="card muted" style="text-align:center;">No shared routines yet. Create one!</div>`; return; }
  $("routineList").innerHTML = st.routines.map(r => `<div class="card"><div class="card-title"><span>${esc(r.name)}</span><span class="tag ${r.type==="gym"?"tag-gym":"tag-home"}">${esc(r.type)}</span></div><div class="muted" style="margin-bottom:8px;">Shared by ${esc(r.creatorName||"Squad Member")}</div>${(r.exercises||[]).map(e=>`<div class="ex-line">• <b>${esc(e.name)}</b>: ${e.sets} × ${e.reps}</div>`).join("")}<div class="row" style="margin-top:10px;"><button class="btn btn-primary btn-sm" onclick="app.startRoutine('${r.id}')">⚡ Start This Routine</button>${r.uid===st.currentUser?.uid?`<button class="btn btn-danger btn-sm" onclick="app.deleteRoutine('${r.id}')">Delete</button>`:""}</div></div>`).join("");
}
export function renderMe(st) {
  const p = st.myProfile; if (!p) return;
  const titles = computeUniqueTitles(st.allUsers), lv = getLevelInfo(p.xp || 0).level;
  $("meStatsCard").innerHTML = `<div class="card-title"><span>👤 ${esc(p.name)} • Lv.${lv}</span><span class="title-badge">${esc(titles[p.uid]||"Warrior")}</span></div><div class="stat-grid"><div class="stat-box"><div class="stat-val">${(p.gymCount||0)+(p.homeCount||0)+(p.cardioCount||0)}</div><div class="muted">Workouts</div></div><div class="stat-box"><div class="stat-val">🔥 ${p.bestStreak||0}d</div><div class="muted">Best Streak</div></div><div class="stat-box"><div class="stat-val">${p.totalVolumeKg||0} kg</div><div class="muted">Lifted</div></div><div class="stat-box"><div class="stat-val">${p.prsHit||0} 🏆</div><div class="muted">PRs Hit</div></div></div>`;
  const exMap = {};
  st.myWorkouts.filter(w => w.type !== "cardio").forEach(w => {
    (w.exercises || []).forEach(e => {
      const k = (e.name || "").trim().toLowerCase(); if (!k) return;
      if (!exMap[k]) exMap[k] = { label: e.name.trim(), sessions: [] };
      exMap[k].sessions.push({ date: formatTime(w.createdAt), ex: e, isGym: w.type === "gym" });
    });
  });
  const keys = Object.keys(exMap).sort();
  if (!keys.length) {
    $("meExSelect").innerHTML = `<option value="">No exercises logged yet</option>`;
    $("meExProgress").innerHTML = `<div class="muted">Log a Gym or Home workout to track your progress & records!</div>`;
  } else {
    if (!st.meExFilter || !exMap[st.meExFilter]) st.meExFilter = keys[0];
    $("meExSelect").innerHTML = keys.map(k => `<option value="${esc(k)}" ${k===st.meExFilter?"selected":""}>${esc(exMap[k].label)} (${exMap[k].sessions.length}x)</option>`).join("");
    const cur = exMap[st.meExFilter];
    let bestW = 0, bestR = 0;
    cur.sessions.forEach(s => {
      const sl = Array.isArray(s.ex.setsList) ? s.ex.setsList : [{ reps: s.ex.reps || 0, weight: s.ex.weight || 0 }];
      sl.forEach(x => { if ((x.weight||0) > bestW) bestW = x.weight||0; if ((x.reps||0) > bestR) bestR = x.reps||0; });
    });
    $("meExProgress").innerHTML = `<div class="pr-chip"><span>🏆 Best Weight: <b style="color:var(--gold)">${bestW} kg</b></span><span>Max Reps: <b style="color:var(--cyan)">${bestR}</b></span></div>${cur.sessions.slice(0, 10).map(s => `<div class="ex-line"><span class="muted">${s.date}:</span> ${formatEx(s.ex, s.isGym)}</div>`).join("")}`;
  }
  const list = st.meFilter === "all" ? st.myWorkouts : st.myWorkouts.filter(w => w.type === st.meFilter);
  $("meHistoryList").innerHTML = list.length ? list.map(w => {
    const det = w.type === "cardio" ? `🏃 ${esc(w.activity)} ${w.distance}km (${w.duration}m)` : (w.exercises||[]).map(e=>`<div>• <b>${esc(e.name)}</b>: ${formatEx(e, w.type==="gym")}</div>`).join("");
    return `<div class="card" style="background:var(--card2);padding:10px;margin-bottom:8px;"><div style="display:flex;justify-content:space-between;margin-bottom:4px;"><span class="muted">${formatTime(w.createdAt)} • +${w.xpEarned||0} XP</span><button class="btn btn-danger btn-sm" onclick="app.deleteWorkout('${w.id}')">🗑️</button></div><div style="font-size:13px;">${det}</div></div>`;
  }).join("") : `<div class="muted">No workouts in this category yet.</div>`;
}
export function renderPlayerModal(st, uid) {
  const u = st.allUsers.find(x => x.uid === uid); if (!u) return;
  const titles = computeUniqueTitles(st.allUsers), lv = getLevelInfo(u.xp || 0).level;
  const prObj = u.prDetails || {}, prKeys = Object.keys(prObj);
  const oldPrs = Object.entries(u.prs || {});
  const prHtml = prKeys.length
    ? prKeys.sort().map(k => `<div class="pr-chip"><b>${esc(prObj[k].name || k)}</b><span style="color:var(--gold)">${prObj[k].weight} kg × ${prObj[k].reps}</span></div>`).join("")
    : oldPrs.length ? oldPrs.map(([k, w]) => `<div class="pr-chip"><b>${esc(k)}</b><span style="color:var(--gold)">${w} kg</span></div>`).join("") : `<div class="muted">No gym PRs logged yet.</div>`;
  $("playerModalBody").innerHTML = `<div class="card-title"><span>⚔️ ${esc(u.name)} (Lv.${lv})</span><button class="btn btn-ghost btn-sm" onclick="app.closePlayer()">✕</button></div><div style="margin-bottom:10px;"><span class="title-badge">🏅 ${esc(titles[u.uid]||"Warrior")}</span></div><div class="stat-grid"><div class="stat-box"><div class="stat-val">${(u.gymCount||0)+(u.homeCount||0)+(u.cardioCount||0)}</div><div class="muted">Workouts</div></div><div class="stat-box"><div class="stat-val">🔥 ${u.bestStreak||0}d</div><div class="muted">Best Streak</div></div><div class="stat-box"><div class="stat-val">${u.totalVolumeKg||0} kg</div><div class="muted">Total Lifted</div></div><div class="stat-box"><div class="stat-val">${u.totalCardioKm||0} km</div><div class="muted">Cardio</div></div></div><div style="font-weight:800;margin:8px 0 6px;">🏆 Personal Records (PR Wall)</div>${prHtml}`;
  $("playerModal").classList.remove("hidden");
}
export const READY = true;
