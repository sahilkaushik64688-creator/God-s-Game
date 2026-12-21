import {
  GYM_PRESETS, HOME_PRESETS, $, esc, getTodayKey, getWeekKey, getLevelInfo,
  getRankTier, getBadges, avatarHtml, getTodayFuel, formatEx, formatTime
} from "./helpers.js";
import { getPlayerTitleData } from "./titles.js";
import { DAYS, FULL_DAYS, getDayIdx, buildMonthCal, renderMe } from "./me.js";

export { renderMe };

function auraOf(u) {
  const td = getPlayerTitleData(u), today = getTodayKey();
  const trained = u?.lastWorkoutDate === today || (u?.workoutDays && u.workoutDays[today] > 0);
  const cold = !trained && (u?.streak || 0) === 0;
  return `${td.auraClass || ""} ${trained ? "aura-blazing" : cold ? "aura-cold" : ""}`.trim();
}

function domOf(td) {
  if (td.rank === "KINGx") return "dom-kingx";
  if (td.rank === "Legendary") return "dom-legendary";
  if (td.rank === "Mythic") return "dom-mythic";
  return "";
}

export function renderHUD(st) {
  const p = st.myProfile; if (!p) return;
  const td = getPlayerTitleData(p), { level, cur, need, pct } = getLevelInfo(p.xp || 0);
  const tier = getRankTier(level), streak = p.streak || 0;
  $("hudAvatar").innerHTML = avatarHtml(p, 40);
  $("hudName").textContent = p.name;
  $("hudName").className = `player-name ${auraOf(p)}`;
  $("hudTitle").textContent = `${td.tierData.icon} ${td.title}`;
  $("hudTitle").className = `title-badge ${td.auraClass || ""}`;
  $("hudStreak").textContent = `🔥 ${streak}d`;
  $("hudTier").textContent = `${tier.icon} ${tier.name}`;
  $("hudTier").className = `pill ${tier.cls}`;
  $("hudLevel").textContent = `Lv. ${level}`;
  $("hudXpFill").style.width = `${pct}%`;
  $("hudXpLabel").textContent = `${cur} / ${need} XP (Total: ${p.xp || 0})`;
  $("hudMult").textContent = `Streak: ${(1 + Math.min(streak * 0.05, 0.5)).toFixed(2)}x`;
}

export function renderFeed(st) {
  const today = getTodayKey(), now = Date.now(), byId = Object.fromEntries(st.allUsers.map(u => [u.uid, u]));
  $("todayDateLabel").textContent = `${DAYS[new Date().getDay()]} • ${today}`;
  const stories = st.feedPosts.filter(p => p.type === "story" && (p.expiresAt || 0) > now);
  const storyMap = {}; stories.forEach(s => { if (!storyMap[s.uid]) storyMap[s.uid] = s; });
  $("storyStrip").innerHTML = [`<div class="story-item" onclick="app.pickStory()"><div class="story-ring"><div class="story-plus">+</div>${avatarHtml(st.myProfile, 52)}</div><div class="story-name">Add Story</div></div>`,
    ...Object.keys(storyMap).map(uid => `<div class="story-item" onclick="app.openStory('${uid}')"><div class="story-ring has-story">${avatarHtml(byId[uid]||{name:"Warrior"}, 52)}</div><div class="story-name">${uid === st.currentUser?.uid ? "Your Story" : esc((byId[uid]||{}).name||"Warrior")}</div></div>`)
  ].join("");

  const active = st.allUsers.filter(u => u.lastWorkoutDate === today);
  $("todayStrip").innerHTML = active.length ? active.map(u => `<div class="story-item" style="width:58px;" onclick="app.openPlayer('${u.uid}')">${avatarHtml(u, 42)}<div class="story-name ${auraOf(u)}" style="margin-top:3px;">${esc(u.name)}</div></div>`).join("") : `<span class="muted">No one trained today yet — be first!</span>`;

  const posts = st.feedPosts.filter(p => p.type !== "story" && p.type !== "photo");
  if (!posts.length) { $("feedList").innerHTML = `<div class="card muted" style="text-align:center;">No workouts logged yet. Tap <b>Log Workout</b> to start!</div>`; return; }
  $("feedList").innerHTML = posts.map(p => {
    const u = byId[p.uid] || { name: p.userName || "Warrior", xp: 0 }, lv = getLevelInfo(u.xp || 0).level, tier = getRankTier(lv);
    const td = getPlayerTitleData(u), cheers = p.cheers || [], cheered = cheers.includes(st.currentUser?.uid), cmts = p.comments || [];
    const tagCls = p.type === "gym" ? "tag-gym" : p.type === "home" ? "tag-home" : "tag-cardio";
    const di = getDayIdx(p), dLbl = p.dayName || (di >= 0 ? DAYS[di] : "");
    const pT = p.planName ? `<div style="font-weight:800;font-size:13px;color:#38bdf8;margin-bottom:4px;">📋 ${esc(p.planName)}</div>` : "";
    const det = p.type === "cardio" ? `<div class="ex-line">🏃 <b>${esc(p.activity)}</b> ${p.distance>0?p.distance+" km ":""}${p.duration>0?`(${p.duration} mins)`:""}</div>` : (p.exercises || []).map(e => `<div class="ex-line">• <b>${esc(e.name)}</b>: ${formatEx(e, p.type === "gym")}</div>`).join("");
    const pr = (p.prs && p.prs.length) ? `<div class="pr-badge">🏆 NEW PR: ${p.prs.map(esc).join(", ")}</div>` : "";
    const note = p.note ? `<div style="font-size:13px;margin-top:6px;color:#e2e8f5;">"${esc(p.note)}"</div>` : "";
    const delBtn = p.uid === st.currentUser?.uid ? `<button class="cheer-btn" style="margin-left:auto;color:var(--fire);" onclick="app.deleteWorkout('${p.id}')">🗑️</button>` : "";
    const cHtml = cmts.map(c => {
      const cu = byId[c.uid] || { name: c.name, xp: 0 }, ctd = getPlayerTitleData(cu);
      const badge = ctd.rank === "KINGx" ? "👑 " : ctd.rank === "Legendary" ? "⭐ " : "";
      return `<div class="comment-item ${domOf(ctd)}"><b class="clickable ${auraOf(cu)}" onclick="app.openPlayer('${c.uid}')">${badge}${esc(cu.name || c.name)}:</b> ${esc(c.text)}</div>`;
    }).join("");
    return `<div class="card ${td.rank==="KINGx"?"dom-kingx":td.rank==="Legendary"?"dom-legendary":""}"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><div style="display:flex;align-items:center;gap:9px;">${avatarHtml(u, 38)}<div><div style="font-weight:900;font-size:14px;"><span class="clickable ${auraOf(u)}" onclick="app.openPlayer('${p.uid}')">${esc(u.name)}</span> <span class="muted">${tier.icon} Lv.${lv}</span></div><div style="font-size:10.5px;font-weight:700;" class="${td.auraClass||"muted"}">${td.tierData.icon} ${esc(td.title)} • ${esc(dLbl)} ${formatTime(p.createdAt)}</div></div></div><div style="text-align:right;"><span class="tag ${tagCls}">${esc(p.type)}</span>${p.xpEarned ? `<div style="font-size:11px;font-weight:900;color:var(--cyan);margin-top:2px;">+${p.xpEarned} XP</div>` : ""}</div></div>${pT}${det}${pr}${note}<div class="post-actions"><button class="cheer-btn ${cheered?"cheered":""}" onclick="app.toggleCheer('${p.id}')">🔥 Cheer (${cheers.length})</button><button class="cheer-btn" onclick="app.toggleComments('${p.id}')">💬 Comment (${cmts.length})</button>${delBtn}</div><div class="comment-box ${st.openComments.has(p.id)?"":"hidden"}">${cHtml}<div class="row" style="margin-top:6px;"><input id="cmt_${p.id}" type="text" placeholder="Comment on ${esc(u.name)}'s workout..." style="margin:0;padding:8px;" /><button class="btn btn-primary btn-sm" onclick="app.addComment('${p.id}')">Send</button></div></div></div>`;
  }).join("");
}

export function renderTrainBuilder(st) {
  const isGym = st.trainMode === "gym", presets = isGym ? GYM_PRESETS : HOME_PRESETS;
  $("strengthTitle").textContent = st.planName ? `${isGym ? "🏋️" : "🏠"} ${st.planName}` : (isGym ? "🏋️ Log Gym Workout" : "🏠 Log Home Workout");
  $("quickChips").innerHTML = presets.map(n => `<span class="chip" onclick="app.quickAddEx('${esc(n)}')">+ ${esc(n)}</span>`).join("");
  $("exerciseRows").innerHTML = st.exerciseRows.map((ex, i) => `<div class="card" style="background:var(--card2);padding:10px;margin-bottom:8px;"><div class="row" style="margin-bottom:8px;"><input type="text" placeholder="Exercise" value="${esc(ex.name)}" oninput="app.updateExName(${i},this.value)" style="margin:0;" /><button class="btn btn-danger btn-sm" onclick="app.removeExerciseRow(${i})">✕</button></div>${(ex.setsList||[]).map((s,si)=>`<div class="set-row"><span class="set-lbl">S${si+1}</span><input type="number" placeholder="Reps" value="${s.reps}" oninput="app.updateSet(${i},${si},'reps',this.value)" /><span class="set-unit">reps</span>${isGym?`<input type="number" step="0.5" placeholder="kg" value="${s.weight}" oninput="app.updateSet(${i},${si},'weight',this.value)" /><span class="set-unit">kg</span>`:""}${ex.setsList.length>1?`<button class="btn btn-danger btn-sm" onclick="app.removeSet(${i},${si})">✕</button>`:""}</div>`).join("")}<button class="btn btn-ghost btn-sm" style="width:100%;margin-top:4px;" onclick="app.addSet(${i})">+ Add Set</button></div>`).join("");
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
  const wk = getWeekKey(), today = getTodayKey();
  $("weekLabel").textContent = wk;
  $("rankHeading").textContent = st.rankMode === "weekly" ? "Weekly Leaderboard" : "All-Time Power";
  const list = [...st.allUsers].map(u => ({ ...u, dXp: st.rankMode === "weekly" ? (u.weekKey === wk ? (u.weeklyXp || 0) : 0) : (u.xp || 0) })).sort((a, b) => b.dXp - a.dXp);
  $("rankList").innerHTML = list.map((u, i) => {
    const lv = getLevelInfo(u.xp || 0).level, tier = getRankTier(lv), td = getPlayerTitleData(u);
    const did = u.lastWorkoutDate === today || (u.workoutDays && u.workoutDays[today] > 0), rst = !!(u.restDays && u.restDays[today]);
    const stIco = did ? "🟢" : rst ? "🟡" : "⏳";
    return `<div class="rank-row ${u.uid===st.currentUser?.uid?"me":""}" onclick="app.openPlayer('${u.uid}')"><div class="rank-num">${i===0?"👑":i===1?"🥈":i===2?"🥉":`#${i+1}`}</div>${avatarHtml(u, 36)}<div style="flex:1;min-width:0;"><div style="font-weight:900;"><span class="${auraOf(u)}">${esc(u.name)}</span> ${stIco} <span class="muted">${tier.icon} Lv.${lv}</span></div><div style="font-size:10.5px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" class="${td.auraClass||"muted"}">${td.tierData.icon} ${esc(td.title)} • 🔥${u.streak||0}d</div></div><div style="text-align:right;font-weight:900;color:var(--cyan);">${u.dXp} XP</div></div>`;
  }).join("");
}

export function renderRtFormRows(st) {
  $("rtExList").innerHTML = st.rtExRows.map((ex, i) => `<div class="row" style="margin-bottom:6px;"><input type="text" placeholder="Exercise" value="${esc(ex.name)}" oninput="app.updateRtEx(${i},'name',this.value)" style="margin:0;flex:2;" /><input type="number" placeholder="Sets" value="${ex.sets}" oninput="app.updateRtEx(${i},'sets',this.value)" style="margin:0;" /><input type="number" placeholder="Reps" value="${ex.reps}" oninput="app.updateRtEx(${i},'reps',this.value)" style="margin:0;" /><button class="btn btn-danger btn-sm" onclick="app.removeRtEx(${i})">✕</button></div>`).join("");
}

export function renderRoutines(st) {
  const isGlobal = st.planScope !== "personal", todayName = FULL_DAYS[new Date().getDay()];
  const list = st.routines.filter(r => isGlobal ? (!r.scope || r.scope === "global") : (r.scope === "personal" && r.uid === st.currentUser?.uid));
  if (!list.length) { $("routineList").innerHTML = `<div class="card muted" style="text-align:center;">${isGlobal ? "No Global plans yet. Create & share one!" : "No Personal plans yet. Save your private plans here!"}</div>`; return; }
  $("routineList").innerHTML = list.map(r => {
    const isToday = r.dayName && r.dayName === todayName, mine = r.uid === st.currentUser?.uid;
    const dBadge = r.dayName ? `<span class="title-badge" style="margin-right:6px;${isToday?"background:rgba(34,197,94,.2);color:#4ade80;border-color:#22c55e;":""}">📅 ${esc(r.dayName)}${isToday?" • TODAY":""}</span>` : "";
    return `<div class="card" style="${isToday?"border-color:#22c55e;":""}"><div class="card-title"><span>${esc(r.name)}</span><span class="tag ${r.type==="gym"?"tag-gym":"tag-home"}">${esc(r.type)}</span></div><div class="muted" style="margin-bottom:8px;">${dBadge}${r.scope==="personal"?"🔒 Private":`🌍 By ${esc(r.creatorName||"Squad")}`}</div>${(r.exercises||[]).map(e=>`<div class="ex-line">• <b>${esc(e.name)}</b>: ${e.sets} × ${e.reps}</div>`).join("")}<div class="row" style="margin-top:10px;flex-wrap:wrap;"><button class="btn btn-primary btn-sm" onclick="app.startRoutine('${r.id}')">⚡ Start</button>${r.scope!=="personal"?`<button class="btn btn-ghost btn-sm" onclick="app.copyPlanPersonal('${r.id}')">📥 Copy</button>`:`<button class="btn btn-ghost btn-sm" onclick="app.sharePlanGlobal('${r.id}')">🌍 Global</button>`}${mine?`<button class="btn btn-ghost btn-sm" onclick="app.editRoutine('${r.id}')">✏️</button><button class="btn btn-danger btn-sm" onclick="app.deleteRoutine('${r.id}')">🗑️</button>`:""}</div></div>`;
  }).join("");
}

export function renderPlayerModal(st, uid) {
  const u = st.allUsers.find(x => x.uid === uid); if (!u) return;
  const td = getPlayerTitleData(u), lv = getLevelInfo(u.xp || 0).level, tier = getRankTier(lv);
  const counts = { ...(u.workoutDays || {}) };
  st.feedPosts.filter(p => p.uid === uid && p.type !== "story" && p.type !== "photo").forEach(p => { if (p.createdAt?.toDate) { const k = getTodayKey(p.createdAt.toDate()); counts[k] = Math.max(counts[k] || 0, 1); } });
  if (u.lastWorkoutDate && !counts[u.lastWorkoutDate]) counts[u.lastWorkoutDate] = 1;
  const cal = buildMonthCal(counts, u.restDays || {}, u.lastWorkoutDate, st.playerCalOffset || 0, true);
  const prObj = u.prDetails || {}, prKeys = Object.keys(prObj), oldPrs = Object.entries(u.prs || {});
  const prHtml = prKeys.length ? prKeys.sort().map(k => `<div class="pr-chip"><b>${esc(prObj[k].name || k)}</b><span style="color:var(--gold)">${prObj[k].weight} kg × ${prObj[k].reps}</span></div>`).join("")
    : oldPrs.length ? oldPrs.map(([k, w]) => `<div class="pr-chip"><b>${esc(k)}</b><span style="color:var(--gold)">${w} kg</span></div>`).join("") : `<div class="muted">No gym PRs logged yet.</div>`;
  $("playerModalBody").innerHTML = `<div class="card-title"><div style="display:flex;align-items:center;gap:10px;">${avatarHtml(u, 44)}<div><div class="${auraOf(u)}" style="font-size:17px;">${esc(u.name)}</div><div class="muted">${tier.icon} ${tier.name} • Lv.${lv}</div></div></div><button class="btn btn-ghost btn-sm" onclick="app.closePlayer()">✕</button></div><div style="margin-bottom:10px;"><span class="title-badge ${td.auraClass||""}">${td.tierData.icon} [${esc(td.rank)}] ${esc(td.title)}</span></div><div class="stat-grid"><div class="stat-box"><div class="stat-val">${(u.gymCount||0)+(u.homeCount||0)+(u.cardioCount||0)}</div><div class="muted">Workouts</div></div><div class="stat-box"><div class="stat-val">🔥 ${u.bestStreak||0}d</div><div class="muted">Best Streak</div></div><div class="stat-box"><div class="stat-val">${u.totalVolumeKg||0} kg</div><div class="muted">Total Lifted</div></div><div class="stat-box"><div class="stat-val">${u.totalCardioKm||0} km</div><div class="muted">Cardio</div></div></div><div style="font-weight:800;margin:8px 0 6px;">📅 Monthly Activity</div><div class="cal-grid" style="margin-bottom:10px;">${cal.html}</div><div style="font-weight:800;margin:8px 0 6px;">🏆 Personal Records (PR Wall)</div>${prHtml}<div style="font-weight:800;margin:10px 0 6px;">🎖️ Earned Badges</div><div class="badge-grid">${getBadges(u).map(b=>`<div class="ach-badge ${b.ok?"on":""}"><span style="font-size:18px;">${b.ico}</span><div><b>${esc(b.name)}</b><div class="muted" style="font-size:10px;">${esc(b.desc)}</div></div></div>`).join("")}</div>`;
  $("playerModal").classList.remove("hidden");
}

export function renderStoryModal(st, uid) {
  const now = Date.now(), s = st.feedPosts.find(p => p.type === "story" && p.uid === uid && (p.expiresAt || 0) > now);
  if (!s) return;
  const u = st.allUsers.find(x => x.uid === uid) || { name: s.userName || "Warrior", xp: 0 };
  $("storyModalBody").innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:#0d1322;"><div style="display:flex;align-items:center;gap:8px;">${avatarHtml(u, 34)}<div><div class="${auraOf(u)}" style="font-weight:900;font-size:14px;">${esc(u.name)}</div><div class="muted">${formatTime(s.createdAt)}</div></div></div><div style="display:flex;gap:6px;">${s.uid===st.currentUser?.uid?`<button class="btn btn-danger btn-sm" onclick="app.deleteStory('${s.id}')">🗑️</button>`:""}<button class="btn btn-ghost btn-sm" onclick="app.closeStory()">✕</button></div></div><img class="story-img" src="${s.photo}" />${s.note?`<div style="padding:10px 14px;text-align:center;font-size:14px;">${esc(s.note)}</div>`:""}`;
  $("storyModal").classList.remove("hidden");
}
export const VIEWS_READY = true;
