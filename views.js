import {
  GYM_PRESETS, HOME_PRESETS, $, esc, getTodayKey, getWeekKey, getLevelInfo,
  getRankTier, getBadges, avatarHtml, computeUniqueTitles, TITLE_LIST, getTitleExplain,
  getTodayFuel, formatEx, formatTime
} from "./helpers.js";
import { DAYS, FULL_DAYS, getDayIdx, buildMonthCal, computeTrueStreak, renderMe } from "./me.js";

export { renderMe };

const posOpts = (len, cur) => Array.from({ length: len }, (_, k) => `<option value="${k}" ${k===cur?"selected":""}>${k+1}</option>`).join("");

function subRank(lv) {
  if (lv >= 15) return "GOD I";
  if (lv >= 14) return "DIAMOND I";
  if (lv >= 12) return "DIAMOND II";
  if (lv >= 10) return "DIAMOND III";
  if (lv >= 8) return "GOLD I";
  if (lv === 7) return "GOLD II";
  if (lv === 6) return "GOLD III";
  if (lv === 5) return "SILVER I";
  if (lv === 4) return "SILVER II";
  if (lv === 3) return "SILVER III";
  if (lv === 2) return "BRONZE I";
  return "BRONZE III";
}

function rpgStats(u, srk) {
  return {
    STR: Math.min(99, 5 + Math.floor((u?.totalVolumeKg || 0) / 1500) + (u?.prsHit || 0) * 2),
    END: Math.min(99, 5 + Math.floor((u?.totalCardioKm || 0) / 2) + (u?.cardioCount || 0) * 2),
    CON: Math.min(99, 5 + (srk || 0) * 2 + Math.floor((u?.bestStreak || 0) / 2)),
    DIS: Math.min(99, 5 + (u?.gymCount || 0) + (u?.homeCount || 0) + (u?.cardioCount || 0)),
    HYD: Math.min(99, 5 + (u?.waterGoalsHit || 0) * 3)
  };
}

function arcDayText() {
  const s = new Date(2027, 0, 1), n = new Date();
  if (n < s) return "DAY 0 / 90";
  const d = Math.min(90, Math.floor((n - s) / 86400000) + 1);
  return `DAY ${d} / 90`;
}

function trueStreakOf(st, u) {
  const c = { ...(u?.workoutDays || {}) };
  (st.feedPosts || []).filter(p => p.uid === u?.uid && p.type !== "story" && p.type !== "photo").forEach(p => {
    if (p.createdAt?.toDate) { const k = getTodayKey(p.createdAt.toDate()); c[k] = Math.max(c[k] || 0, 1); }
  });
  if (u?.lastWorkoutDate && !c[u.lastWorkoutDate]) c[u.lastWorkoutDate] = 1;
  return computeTrueStreak(c, u?.restDays || {}, getTodayKey());
}

function renderHeroCard(st) {
  const p = st.myProfile, feed = $("tabFeed"); if (!p || !feed) return;
  let hc = $("ggHeroCard");
  if (!hc) { hc = document.createElement("div"); hc.id = "ggHeroCard"; hc.className = "hero-card"; feed.insertBefore(hc, feed.firstChild); }
  else hc.className = "hero-card";
  const { level, cur, need, pct } = getLevelInfo(p.xp || 0), srk = trueStreakOf(st, p);
  const mult = (1 + Math.min(srk * 0.05, 0.5)).toFixed(2), tier = getRankTier(level);
  const rs = rpgStats(p, srk), sr = subRank(level);
  hc.innerHTML = `<div class="hero-day-row"><span class="arc-lbl">${arcDayText()}</span><span class="arc-sub">🔥 ${srk}d • ${mult}× XP</span></div>
    <div class="hero-main">
      <div class="hero-left">
        <div class="hero-name">${esc(p.name)}</div>
        <div class="hero-lv-row"><span class="hero-lv-lbl">LV</span><span class="hero-lv-num">${level}</span></div>
        <div class="xp-bar-bg" style="margin:4px 0;"><div class="xp-bar-fill" style="width:${pct}%;"></div></div>
        <div class="muted" style="font-size:10.5px;">${need - cur} XP to Lv.${level + 1}</div>
      </div>
      <div class="hero-portrait" onclick="app.pickDp()" title="Change avatar">
        <div class="hero-aura"></div>
        ${avatarHtml(p, 90)}
        <span class="hero-tier-tag ${tier.cls}">${sr}</span>
      </div>
    </div>
    <div class="rpg-stats">${Object.entries(rs).map(([k, v]) => `<div class="rpg-stat">${k}<b>${v}</b></div>`).join("")}</div>`;
}

export function renderHUD(st) {
  const p = st.myProfile; if (!p) return;
  const titles = computeUniqueTitles(st.allUsers), { level, cur, need, pct } = getLevelInfo(p.xp || 0);
  const tier = getRankTier(level), streak = trueStreakOf(st, p);
  $("hudAvatar").innerHTML = avatarHtml(p, 38);
  $("hudName").textContent = p.name; $("hudName").className = "player-name";
  $("hudTitle").textContent = `${titles[p.uid] || "Warrior"} ⓘ`; $("hudTitle").className = "title-badge";
  $("hudTitle").style.cursor = "pointer"; $("hudTitle").onclick = () => window.app.openTitleInfo(p.uid);
  $("hudStreak").textContent = `🔥 ${streak}d`;
  $("hudTier").textContent = `${tier.icon} ${tier.name}`; $("hudTier").className = `pill ${tier.cls}`;
  $("hudLevel").textContent = `Lv. ${level}`;
  $("hudXpFill").style.width = `${pct}%`; $("hudXpLabel").textContent = `${cur} / ${need} XP`;
  $("hudMult").textContent = `Streak: ${(1 + Math.min(streak * 0.05, 0.5)).toFixed(2)}×`;
  renderHeroCard(st);
}

export function renderFeed(st) {
  renderHeroCard(st);
  const today = getTodayKey(), now = Date.now(), byId = Object.fromEntries(st.allUsers.map(u => [u.uid, u])), titles = computeUniqueTitles(st.allUsers);
  $("todayDateLabel").textContent = `${DAYS[new Date().getDay()]} • ${today}`;
  const stories = st.feedPosts.filter(p => p.type === "story" && (p.expiresAt || 0) > now);
  const storyMap = {}; stories.forEach(s => { if (!storyMap[s.uid]) storyMap[s.uid] = s; });
  $("storyStrip").innerHTML = [`<div class="story-item" onclick="app.pickStory()"><div class="story-ring"><div class="story-plus">+</div>${avatarHtml(st.myProfile, 50)}</div><div class="story-name">Add Story</div></div>`,
    ...Object.keys(storyMap).map(uid => `<div class="story-item" onclick="app.openStory('${uid}')"><div class="story-ring has-story">${avatarHtml(byId[uid]||{name:"Warrior"}, 50)}</div><div class="story-name">${uid === st.currentUser?.uid ? "Your Story" : esc((byId[uid]||{}).name||"Warrior")}</div></div>`)
  ].join("");
  const active = st.allUsers.filter(u => u.lastWorkoutDate === today);
  $("todayStrip").innerHTML = active.length ? active.map(u => `<div class="story-item" style="width:56px;" onclick="app.openPlayer('${u.uid}')">${avatarHtml(u, 40)}<div class="story-name" style="margin-top:3px;">${esc(u.name)}</div></div>`).join("") : `<span class="muted">No one trained today yet — be first!</span>`;
  const posts = st.feedPosts.filter(p => p.type !== "story" && p.type !== "photo");
  if (!posts.length) { $("feedList").innerHTML = `<div class="card muted" style="text-align:center;">No workouts logged yet. Tap <b>Train</b> to start!</div>`; return; }
  $("feedList").innerHTML = posts.map(p => {
    const u = byId[p.uid] || { name: p.userName || "Warrior", xp: 0 }, lv = getLevelInfo(u.xp || 0).level, tier = getRankTier(lv);
    const cheers = p.cheers || [], cheered = cheers.includes(st.currentUser?.uid), cmts = p.comments || [];
    const tagCls = p.type === "gym" ? "tag-gym" : p.type === "home" ? "tag-home" : "tag-cardio";
    const di = getDayIdx(p), dLbl = p.dayName || (di >= 0 ? DAYS[di] : "");
    const pT = p.planName ? `<div style="font-weight:800;font-size:13px;color:#38bdf8;margin-bottom:4px;">📋 ${esc(p.planName)}</div>` : "";
    const det = p.type === "cardio" ? `<div class="ex-line">🏃 <b>${esc(p.activity)}</b> ${p.distance>0?p.distance+" km ":""}${p.duration>0?`(${p.duration} mins)`:""}</div>` : (p.exercises || []).map((e, ei) => `<div class="ex-line"><b>${ei + 1}. ${esc(e.name)}</b>: ${formatEx(e, p.type === "gym")}</div>`).join("");
    const pr = (p.prs && p.prs.length) ? `<div class="pr-badge">🏆 NEW PR: ${p.prs.map(esc).join(", ")}</div>` : "";
    const note = p.note ? `<div style="font-size:13px;margin-top:6px;color:#e2e8f5;">"${esc(p.note)}"</div>` : "";
    const delBtn = p.uid === st.currentUser?.uid ? `<button class="cheer-btn" style="margin-left:auto;color:var(--fire);" onclick="app.deleteWorkout('${p.id}')">🗑️</button>` : "";
    return `<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><div style="display:flex;align-items:center;gap:9px;">${avatarHtml(u, 38)}<div><div style="font-weight:900;font-size:14px;"><span class="clickable" onclick="app.openPlayer('${p.uid}')">${esc(u.name)}</span> <span class="muted">${tier.icon} Lv.${lv}</span></div><div style="font-size:11px;color:var(--gold);font-weight:700;">${esc(titles[p.uid]||"Warrior")} • ${esc(dLbl)} ${formatTime(p.createdAt)}</div></div></div><div style="text-align:right;"><span class="tag ${tagCls}">${esc(p.type)}</span>${p.xpEarned ? `<div style="font-size:11px;font-weight:900;color:var(--cyan);margin-top:2px;">+${p.xpEarned} XP</div>` : ""}</div></div>${pT}${det}${pr}${note}<div class="post-actions"><button class="cheer-btn ${cheered?"cheered":""}" onclick="app.toggleCheer('${p.id}')">🔥 Cheer (${cheers.length})</button><button class="cheer-btn" onclick="app.toggleComments('${p.id}')">💬 Comment (${cmts.length})</button>${delBtn}</div><div class="comment-box ${st.openComments.has(p.id)?"":"hidden"}">${cmts.map(c=>`<div class="comment-item"><b>${esc(c.name)}:</b> ${esc(c.text)}</div>`).join("")}<div class="row" style="margin-top:6px;"><input id="cmt_${p.id}" type="text" placeholder="Write a comment..." style="margin:0;padding:8px;" /><button class="btn btn-primary btn-sm" onclick="app.addComment('${p.id}')">Send</button></div></div></div>`;
  }).join("");
}

export function renderTrainBuilder(st) {
  const isGym = st.trainMode === "gym", presets = isGym ? GYM_PRESETS : HOME_PRESETS, len = st.exerciseRows.length;
  $("strengthTitle").textContent = st.planName ? `${isGym ? "🏋️" : "🏠"} ${st.planName}` : (isGym ? "🏋️ Log Gym Workout" : "🏠 Log Home Workout");
  $("quickChips").innerHTML = presets.map(n => `<span class="chip" onclick="app.quickAddEx('${esc(n)}')">+ ${esc(n)}</span>`).join("");
  $("exerciseRows").innerHTML = st.exerciseRows.map((ex, i) => {
    const u = ex.unit || (ex.isBw ? "bw" : (isGym ? "kg" : "reps")), isTime = u === "sec" || u === "min";
    const opts = isGym ? `<option value="kg" ${u==="kg"?"selected":""}>kg</option><option value="bw" ${u==="bw"?"selected":""}>BW</option><option value="sec" ${u==="sec"?"selected":""}>sec</option><option value="min" ${u==="min"?"selected":""}>min</option>` : `<option value="reps" ${u==="reps"||u==="bw"||u==="kg"?"selected":""}>reps</option><option value="sec" ${u==="sec"?"selected":""}>sec</option><option value="min" ${u==="min"?"selected":""}>min</option>`;
    const tgt = ex.target ? `<div style="margin:-2px 0 8px;"><span class="title-badge" style="color:#fde047;border-color:rgba(250,204,21,.45);background:rgba(250,204,21,.12);">🎯 Target: ${esc(ex.target)} ${isTime ? u : "reps"}</span></div>` : "";
    const drops = (isGym && u === "kg" && Array.isArray(ex.dropSets)) ? ex.dropSets.map((ds, di) => `<div style="background:rgba(244,63,94,.08);border:1px solid rgba(244,63,94,.35);border-radius:10px;padding:8px;margin-top:8px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><span style="font-size:11px;font-weight:800;color:#fda4af;">🔥 Drop Set</span><button class="btn btn-danger btn-sm" style="padding:3px 7px;font-size:10px;" onclick="app.removeDropSet(${i},${di})">✕</button></div>${(ds.steps||[]).map((s,si)=>`<div class="set-row"><span class="set-lbl" style="color:#fb7185;">D${si+1}</span><input type="number" placeholder="Reps" value="${s.reps}" oninput="app.updateDropStep(${i},${di},${si},'reps',this.value)" /><span class="set-unit">reps</span><input type="number" step="0.5" placeholder="kg" value="${s.weight}" oninput="app.updateDropStep(${i},${di},${si},'weight',this.value)" /><span class="set-unit">kg</span>${ds.steps.length>1?`<button class="btn btn-danger btn-sm" onclick="app.removeDropStep(${i},${di},${si})">✕</button>`:""}</div>`).join("")}<button class="btn btn-ghost btn-sm" style="width:100%;margin-top:4px;font-size:11px;" onclick="app.addDropStep(${i},${di})">+ Add Drop</button></div>`).join("") : "";
    return `<div class="card" style="background:var(--card2);padding:10px;margin-bottom:8px;"><div class="row" style="margin-bottom:8px;gap:5px;"><select onchange="app.moveExRow(${i},this.value)" style="width:auto;flex:0 0 auto;margin:0;padding:7px 4px;font-size:12px;color:#38bdf8;font-weight:800;">${posOpts(len,i)}</select><input type="text" placeholder="Exercise" value="${esc(ex.name)}" oninput="app.updateExName(${i},this.value)" style="margin:0;" /><select onchange="app.setExUnit(${i},this.value)" style="width:auto;flex:0 0 auto;margin:0;padding:8px 6px;font-size:12px;">${opts}</select><button class="btn btn-danger btn-sm" onclick="app.removeExerciseRow(${i})">✕</button></div>${tgt}${(ex.setsList||[]).map((s,si)=>`<div class="set-row"><span class="set-lbl">S${si+1}</span><input type="number" ${u==="min"?'step="0.5"':""} placeholder="${isTime?u:"Reps"}" value="${s.reps}" oninput="app.updateSet(${i},${si},'reps',this.value)" /><span class="set-unit">${isTime?u:"reps"}</span>${isGym&&!isTime?(u==="bw"?`<span class="title-badge" style="margin:0;">BW</span>`:`<input type="number" step="0.5" placeholder="kg" value="${s.weight}" oninput="app.updateSet(${i},${si},'weight',this.value)" /><span class="set-unit">kg</span>`):""}${ex.setsList.length>1?`<button class="btn btn-danger btn-sm" onclick="app.removeSet(${i},${si})">✕</button>`:""}</div>`).join("")}${drops}<div class="row" style="margin-top:6px;"><button class="btn btn-ghost btn-sm" style="flex:1;" onclick="app.addSet(${i})">+ Add Set</button>${isGym&&u==="kg"?`<button class="btn btn-danger btn-sm" style="flex:1;" onclick="app.addDropSet(${i})">+ Drop Set 🔥</button>`:""}</div></div>`;
  }).join("");
}

export function renderFuel(st) {
  const p = st.myProfile; if (!p) return;
  const fuel = getTodayFuel(st), wg = p.waterGoal || 3000, cg = p.calGoal || 2200;
  $("waterText").textContent = `${fuel.water} / ${wg} ml`; $("waterFill").style.width = `${Math.min(100, Math.round((fuel.water / wg) * 100))}%`;
  $("calText").textContent = `${fuel.calories} / ${cg} kcal`; $("calFill").style.width = `${Math.min(100, Math.round((fuel.calories / cg) * 100))}%`;
  $("goalWater").value = wg; $("goalCal").value = cg;
}

export function renderRanks(st) {
  const wk = getWeekKey(), today = getTodayKey(), titles = computeUniqueTitles(st.allUsers);
  $("weekLabel").textContent = wk; $("rankHeading").textContent = st.rankMode === "weekly" ? "Weekly Leaderboard" : "All-Time Power";
  const list = [...st.allUsers].map(u => ({ ...u, dXp: st.rankMode === "weekly" ? (u.weekKey === wk ? (u.weeklyXp || 0) : 0) : (u.xp || 0) })).sort((a, b) => b.dXp - a.dXp);
  $("rankList").innerHTML = list.map((u, i) => {
    const lv = getLevelInfo(u.xp || 0).level, srk = trueStreakOf(st, u);
    const did = u.lastWorkoutDate === today || (u.workoutDays && u.workoutDays[today] > 0), rst = !!(u.restDays && u.restDays[today]);
    return `<div class="rank-row ${u.uid===st.currentUser?.uid?"me":""}" onclick="app.openPlayer('${u.uid}')"><div class="rank-num">${i===0?"👑":i===1?"🥈":i===2?"🥉":`#${i+1}`}</div>${avatarHtml(u, 36)}<div style="flex:1;min-width:0;"><div style="font-weight:900;">${esc(u.name)} ${did?"🟢":rst?"🟡":"⏳"} <span class="muted">${subRank(lv)}</span></div><div style="font-size:11px;color:var(--gold);font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(titles[u.uid]||"Warrior")} • 🔥${srk}d</div></div><div style="text-align:right;font-weight:900;color:var(--cyan);">${u.dXp} XP</div></div>`;
  }).join("");
}

export function renderRtFormRows(st) {
  const len = st.rtExRows.length;
  $("rtExList").innerHTML = st.rtExRows.map((ex, i) => `<div class="row" style="margin-bottom:6px;gap:4px;"><select onchange="app.moveRtEx(${i},this.value)" style="width:auto;flex:0 0 auto;margin:0;padding:7px 3px;font-size:12px;color:#38bdf8;font-weight:800;">${posOpts(len,i)}</select><input type="text" placeholder="Exercise" value="${esc(ex.name)}" oninput="app.updateRtEx(${i},'name',this.value)" style="margin:0;flex:2;" /><input type="number" placeholder="Sets" value="${ex.sets}" oninput="app.updateRtEx(${i},'sets',this.value)" style="margin:0;flex:0.75;" /><input type="text" placeholder="6-8" value="${esc(ex.reps)}" oninput="app.updateRtEx(${i},'reps',this.value)" style="margin:0;flex:0.9;" /><button class="btn btn-danger btn-sm" style="padding:7px 9px;" onclick="app.removeRtEx(${i})">✕</button></div>`).join("");
}

export function renderRoutines(st) {
  const isGlobal = st.planScope !== "personal", todayName = FULL_DAYS[new Date().getDay()];
  const list = st.routines.filter(r => isGlobal ? (!r.scope || r.scope === "global") : (r.scope === "personal" && r.uid === st.currentUser?.uid));
  if (!list.length) { $("routineList").innerHTML = `<div class="card muted" style="text-align:center;">${isGlobal ? "No Global plans yet." : "No Personal plans yet."}</div>`; return; }
  $("routineList").innerHTML = list.map(r => {
    const isToday = r.dayName && r.dayName === todayName, mine = r.uid === st.currentUser?.uid;
    const dBadge = r.dayName ? `<span class="title-badge" style="margin-right:6px;${isToday?"background:rgba(34,197,94,.2);color:#4ade80;border-color:#22c55e;":""}">📅 ${esc(r.dayName)}${isToday?" • TODAY":""}</span>` : "";
    return `<div class="card" style="${isToday?"border-color:#22c55e;":""}"><div class="card-title"><span>${esc(r.name)}</span><span class="tag ${r.type==="gym"?"tag-gym":"tag-home"}">${esc(r.type)}</span></div><div class="muted" style="margin-bottom:8px;">${dBadge}${r.scope==="personal"?"🔒 Private":`🌍 By ${esc(r.creatorName||"Squad")}`}</div>${(r.exercises||[]).map((e,ei)=>`<div class="ex-line"><b style="color:#38bdf8;">${ei+1}.</b> <b>${esc(e.name)}</b>: ${e.sets} × ${esc(e.reps)}</div>`).join("")}<div class="row" style="margin-top:10px;flex-wrap:wrap;"><button class="btn btn-primary btn-sm" onclick="app.startRoutine('${r.id}')">⚡ Start</button>${r.scope!=="personal"?`<button class="btn btn-ghost btn-sm" onclick="app.copyPlanPersonal('${r.id}')">📥 Copy</button>`:`<button class="btn btn-ghost btn-sm" onclick="app.sharePlanGlobal('${r.id}')">🌍 Global</button>`}${mine?`<button class="btn btn-ghost btn-sm" onclick="app.editRoutine('${r.id}')">✏️</button><button class="btn btn-danger btn-sm" onclick="app.deleteRoutine('${r.id}')">🗑️</button>`:""}</div></div>`;
  }).join("");
}

export function renderPlayerModal(st, uid) {
  const u = st.allUsers.find(x => x.uid === uid); if (!u) return;
  const titles = computeUniqueTitles(st.allUsers), lv = getLevelInfo(u.xp || 0).level, srk = trueStreakOf(st, u);
  const rs = rpgStats(u, srk), sr = subRank(lv), bestSrk = Math.max(u.bestStreak || 0, srk);
  const counts = { ...(u.workoutDays || {}) };
  st.feedPosts.filter(p => p.uid === uid && p.type !== "story" && p.type !== "photo").forEach(p => { if (p.createdAt?.toDate) { const k = getTodayKey(p.createdAt.toDate()); counts[k] = Math.max(counts[k] || 0, 1); } });
  if (u.lastWorkoutDate && !counts[u.lastWorkoutDate]) counts[u.lastWorkoutDate] = 1;
  const cal = buildMonthCal(counts, u.restDays || {}, u.lastWorkoutDate, st.playerCalOffset || 0, true);
  const prObj = u.prDetails || {}, prKeys = Object.keys(prObj), oldPrs = Object.entries(u.prs || {});
  const prHtml = prKeys.length ? prKeys.sort().map(k => `<div class="pr-chip"><b>${esc(prObj[k].name||k)}</b><span style="color:var(--gold)">${prObj[k].weight} kg × ${prObj[k].reps}</span></div>`).join("") : oldPrs.length ? oldPrs.map(([k,w])=>`<div class="pr-chip"><b>${esc(k)}</b><span style="color:var(--gold)">${w} kg</span></div>`).join("") : `<div class="muted">No gym PRs yet.</div>`;
  $("playerModalBody").innerHTML = `<div class="card-title"><div style="display:flex;align-items:center;gap:10px;">${avatarHtml(u,48)}<div><div>${esc(u.name)}</div><div class="muted">${sr} • Lv.${lv} • 🔥 ${bestSrk}d</div></div></div><button class="btn btn-ghost btn-sm" onclick="app.closePlayer()">✕</button></div><div style="margin-bottom:8px;"><span class="title-badge" style="cursor:pointer;" onclick="app.openTitleInfo('${u.uid}')">🏅 ${esc(titles[u.uid]||"Warrior")} ⓘ</span></div><div class="rpg-stats" style="margin:6px 0 10px;">${Object.entries(rs).map(([k,v])=>`<div class="rpg-stat">${k}<b>${v}</b></div>`).join("")}</div><div style="font-weight:800;margin:8px 0 6px;">📅 Monthly Activity</div><div class="cal-grid" style="margin-bottom:10px;">${cal.html}</div><div style="font-weight:800;margin:8px 0 6px;">🏆 PR Wall</div>${prHtml}<div style="font-weight:800;margin:10px 0 6px;">🎖️ Badges</div><div class="badge-grid">${getBadges({...u,bestStreak:bestSrk}).map(b=>`<div class="ach-badge ${b.ok?"on":""}"><span style="font-size:18px;">${b.ico}</span><div><b>${esc(b.name)}</b><div class="muted" style="font-size:10px;">${esc(b.desc)}</div></div></div>`).join("")}</div>`;
  $("playerModal").classList.remove("hidden");
}

export function renderTitleInfoModal(st, uid) {
  const u = st.allUsers.find(x => x.uid === uid) || st.myProfile; if (!u) return;
  const titles = computeUniqueTitles(st.allUsers), curTitle = titles[u.uid] || "Warrior", info = getTitleExplain(curTitle), srk = trueStreakOf(st, u);
  let m = $("titleInfoModal");
  if (!m) { m = document.createElement("div"); m.id = "titleInfoModal"; m.className = "modal-bg hidden"; m.onclick = (e) => { if (e.target === m) m.classList.add("hidden"); }; m.innerHTML = `<div class="modal-card" id="titleInfoBody"></div>`; document.body.appendChild(m); }
  const allRows = TITLE_LIST.map(t => { const active = t.names.includes(curTitle.split(" • Lv.")[0]); return `<div class="pr-chip" style="flex-direction:column;gap:2px;${active?"border-color:#38bdf8;background:rgba(56,189,248,.16);":""}"><b style="color:${active?"#7dd3fc":"#f4f7fd"}">${active?"✅ ":""}${t.names[0]}</b><span class="muted" style="font-size:11px;">${t.rule}</span></div>`; }).join("");
  $("titleInfoBody").innerHTML = `<div class="card-title"><span>🏅 Title Info</span><button class="btn btn-ghost btn-sm" onclick="app.closeTitleInfo()">✕</button></div><div class="card" style="background:var(--card2);border-color:#38bdf8;padding:12px;margin-bottom:10px;"><div style="font-size:17px;font-weight:900;color:#7dd3fc;">${esc(curTitle)}</div><div style="font-size:13px;color:#dbe2f0;margin:4px 0;">${esc(info.meaning)}</div><div class="muted"><b>Why ${esc(u.name)} got it:</b> ${esc(info.rule)}</div></div><div class="stat-grid"><div class="stat-box"><div class="stat-val">${u.gymCount||0} / ${u.homeCount||0} / ${u.cardioCount||0}</div><div class="muted">Gym / Home / Cardio</div></div><div class="stat-box"><div class="stat-val">${u.totalVolumeKg||0} kg</div><div class="muted">Total Lifted</div></div><div class="stat-box"><div class="stat-val">${u.totalCardioKm||0} km</div><div class="muted">Cardio Dist.</div></div><div class="stat-box"><div class="stat-val">${u.prsHit||0} 🏆 • ${srk}d</div><div class="muted">PRs • Streak</div></div></div><div style="font-weight:800;font-size:13px;margin:8px 0 6px;">All Squad Titles:</div>${allRows}`;
  m.classList.remove("hidden");
}

export function renderStoryModal(st, uid) {
  const now = Date.now(), s = st.feedPosts.find(p => p.type === "story" && p.uid === uid && (p.expiresAt || 0) > now);
  if (!s) return;
  const u = st.allUsers.find(x => x.uid === uid) || { name: s.userName || "Warrior", xp: 0 };
  $("storyModalBody").innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:#0d1322;"><div style="display:flex;align-items:center;gap:8px;">${avatarHtml(u,34)}<div><div style="font-weight:900;font-size:14px;">${esc(u.name)}</div><div class="muted">${formatTime(s.createdAt)}</div></div></div><div style="display:flex;gap:6px;">${s.uid===st.currentUser?.uid?`<button class="btn btn-danger btn-sm" onclick="app.deleteStory('${s.id}')">🗑️</button>`:""}<button class="btn btn-ghost btn-sm" onclick="app.closeStory()">✕</button></div></div><img class="story-img" src="${s.photo}" />${s.note?`<div style="padding:10px 14px;text-align:center;font-size:14px;">${esc(s.note)}</div>`:""}`;
  $("storyModal").classList.remove("hidden");
}
export const VIEWS_READY = true;
