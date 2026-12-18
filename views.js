import {
  GYM_PRESETS, HOME_PRESETS, $, esc, getTodayKey, getWeekKey, getLevelInfo,
  getRankTier, getBadges, avatarHtml, computeUniqueTitles, getTodayFuel, formatEx, formatTime
} from "./helpers.js";

export function renderHUD(st) {
  const p = st.myProfile; if (!p) return;
  const titles = computeUniqueTitles(st.allUsers), { level, cur, need, pct } = getLevelInfo(p.xp || 0);
  const tier = getRankTier(level), streak = p.streak || 0;
  $("hudAvatar").innerHTML = avatarHtml(p, 40);
  $("hudName").textContent = p.name;
  $("hudTitle").textContent = `🏅 ${titles[p.uid] || "Warrior"}`;
  $("hudStreak").textContent = `🔥 ${streak}d`;
  $("hudTier").textContent = `${tier.icon} ${tier.name}`;
  $("hudTier").className = `pill ${tier.cls}`;
  $("hudLevel").textContent = `Lv. ${level}`;
  $("hudXpFill").style.width = `${pct}%`;
  $("hudXpLabel").textContent = `${cur} / ${need} XP (Total: ${p.xp || 0})`;
  $("hudMult").textContent = `Streak: ${(1 + Math.min(streak * 0.05, 0.5)).toFixed(2)}x`;
}

export function renderFeed(st) {
  const today = getTodayKey(), now = Date.now(), byId = Object.fromEntries(st.allUsers.map(u => [u.uid, u])), titles = computeUniqueTitles(st.allUsers);
  $("todayDateLabel").textContent = today;
  const stories = st.feedPosts.filter(p => p.type === "story" && (p.expiresAt || 0) > now);
  const storyMap = {}; stories.forEach(s => { if (!storyMap[s.uid]) storyMap[s.uid] = s; });
  $("storyStrip").innerHTML = [`<div class="story-item" onclick="app.pickStory()"><div class="story-ring"><div class="story-plus">+</div>${avatarHtml(st.myProfile, 52)}</div><div class="story-name">Add Story</div></div>`,
    ...Object.keys(storyMap).map(uid => `<div class="story-item" onclick="app.openStory('${uid}')"><div class="story-ring has-story">${avatarHtml(byId[uid]||{name:"Warrior"}, 52)}</div><div class="story-name">${uid === st.currentUser?.uid ? "Your Story" : esc((byId[uid]||{}).name||"Warrior")}</div></div>`)
  ].join("");

  const active = st.allUsers.filter(u => u.lastWorkoutDate === today);
  $("todayStrip").innerHTML = active.length ? active.map(u => `<div class="story-item" style="width:58px;" onclick="app.openPlayer('${u.uid}')">${avatarHtml(u, 42)}<div class="story-name" style="margin-top:3px;">${esc(u.name)}</div></div>`).join("") : `<span class="muted">No one trained today yet — be first!</span>`;

  const posts = st.feedPosts.filter(p => p.type !== "story" && p.type !== "photo");
  if (!posts.length) { $("feedList").innerHTML = `<div class="card muted" style="text-align:center;">No workouts logged yet. Tap <b>Log Workout</b> to start!</div>`; return; }
  $("feedList").innerHTML = posts.map(p => {
    const u = byId[p.uid] || { name: p.userName || "Warrior", xp: 0 }, lv = getLevelInfo(u.xp || 0).level, tier = getRankTier(lv);
    const cheers = p.cheers || [], cheered = cheers.includes(st.currentUser?.uid), cmts = p.comments || [];
    const tagCls = p.type === "gym" ? "tag-gym" : p.type === "home" ? "tag-home" : "tag-cardio";
    const det = p.type === "cardio" ? `<div class="ex-line">🏃 <b>${esc(p.activity)}</b> — ${p.distance} km in ${p.duration} mins</div>` : (p.exercises || []).map(e => `<div class="ex-line">• <b>${esc(e.name)}</b>: ${formatEx(e, p.type === "gym")}</div>`).join("");
    const pr = (p.prs && p.prs.length) ? `<div class="pr-badge">🏆 NEW PR: ${p.prs.map(esc).join(", ")}</div>` : "";
    const note = p.note ? `<div style="font-size:13px;margin-top:6px;color:#e2e8f5;">"${esc(p.note)}"</div>` : "";
    const delBtn = p.uid === st.currentUser?.uid ? `<button class="cheer-btn" style="margin-left:auto;color:var(--fire);" onclick="app.deleteWorkout('${p.id}')">🗑️</button>` : "";
    return `<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><div style="display:flex;align-items:center;gap:9px;">${avatarHtml(u, 38)}<div><div style="font-weight:900;font-size:14px;"><span class="clickable" onclick="app.openPlayer('${p.uid}')">${esc(u.name)}</span> <span class="muted">${tier.icon} Lv.${lv}</span></div><div style="font-size:11px;color:var(--gold);font-weight:700;">${esc(titles[p.uid]||"Warrior")} • ${formatTime(p.createdAt)}</div></div></div><div style="text-align:right;"><span class="tag ${tagCls}">${esc(p.type)}</span>${p.xpEarned ? `<div style="font-size:11px;font-weight:900;color:var(--cyan);margin-top:2px;">+${p.xpEarned} XP</div>` : ""}</div></div>${det}${pr}${note}<div class="post-actions"><button class="cheer-btn ${cheered?"cheered":""}" onclick="app.toggleCheer('${p.id}')">🔥 Cheer (${cheers.length})</button><button class="cheer-btn" onclick="app.toggleComments('${p.id}')">💬 (${cmts.length})</button>${delBtn}</div><div class="comment-box ${st.openComments.has(p.id)?"":"hidden"}">${cmts.map(c=>`<div class="comment-item"><b>${esc(c.name)}:</b> ${esc(c.text)}</div>`).join("")}<div class="row" style="margin-top:6px;"><input id="cmt_${p.id}" type="text" placeholder="Write a comment..." style="margin:0;padding:8px;" /><button class="btn btn-primary btn-sm" onclick="app.addComment('${p.id}')">Send</button></div></div></div>`;
  }).join("");
}

export function renderTrainBuilder(st) {
  const isGym = st.trainMode === "gym", presets = isGym ? GYM_PRESETS : HOME_PRESETS;
  $("strengthTitle").textContent = isGym ? "🏋️ Log Gym Workout" : "🏠 Log Home Workout";
  $("quickChips").innerHTML = presets.map(n => `<span class="chip" onclick="app.quickAddEx('${esc(n)}')">+ ${esc(n)}</span>`).join("");
  $("exerciseRows").innerHTML = st.exerciseRows.map((ex, i) => `
    <div class="card" style="background:var(--card2);padding:10px;margin-bottom:8px;">
      <div class="row" style="margin-bottom:8px;"><input type="text" placeholder="Exercise" value="${esc(ex.name)}" oninput="app.updateExName(${i},this.value)" style="margin:0;" /><button class="btn btn-danger btn-sm" onclick="app.removeExerciseRow(${i})">✕</button></div>
      ${(ex.setsList || []).map((s, si) => `
        <div class="set-row"><span class="set-lbl">S${si + 1}</span><input type="number" placeholder="Reps" value="${s.reps}" oninput="app.updateSet(${i},${si},'reps',this.value)" /><span class="set-unit">reps</span>${isGym ? `<input type="number" step="0.5" placeholder="kg" value="${s.weight}" oninput="app.updateSet(${i},${si},'weight',this.value)" /><span class="set-unit">kg</span>` : ""}${ex.setsList.length > 1 ? `<button class="btn btn-danger btn-sm" onclick="app.removeSet(${i},${si})">✕</button>` : ""}</div>`).join("")}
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
  $("rankList").innerHTML = list.map((u, i) => {
    const lv = getLevelInfo(u.xp || 0).level, tier = getRankTier(lv);
    return `<div class="rank-row ${u.uid===st.currentUser?.uid?"me":""}" onclick="app.openPlayer('${u.uid}')"><div class="rank-num">${i===0?"👑":i===1?"🥈":i===2?"🥉":`#${i+1}`}</div>${avatarHtml(u, 36)}<div style="flex:1;min-width:0;"><div style="font-weight:900;">${esc(u.name)} <span class="muted">${tier.icon} Lv.${lv}</span></div><div style="font-size:11px;color:var(--gold);font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(titles[u.uid]||"Warrior")} • 🔥${u.streak||0}d</div></div><div style="text-align:right;font-weight:900;color:var(--cyan);">${u.dXp} XP</div></div>`;
  }).join("");
}

export function renderRtFormRows(st) {
  $("rtExList").innerHTML = st.rtExRows.map((ex, i) => `<div class="row" style="margin-bottom:6px;"><input type="text" placeholder="Exercise" value="${esc(ex.name)}" oninput="app.updateRtEx(${i},'name',this.value)" style="margin:0;flex:2;" /><input type="number" placeholder="Sets" value="${ex.sets}" oninput="app.updateRtEx(${i},'sets',this.value)" style="margin:0;" /><input type="number" placeholder="Reps" value="${ex.reps}" oninput="app.updateRtEx(${i},'reps',this.value)" style="margin:0;" /><button class="btn btn-danger btn-sm" onclick="app.removeRtEx(${i})">✕</button></div>`).join("");
}

export function renderRoutines(st) {
  const isGlobal = st.planScope !== "personal";
  const list = st.routines.filter(r => isGlobal ? (!r.scope || r.scope === "global") : (r.scope === "personal" && r.uid === st.currentUser?.uid));
  if (!list.length) { $("routineList").innerHTML = `<div class="card muted" style="text-align:center;">${isGlobal ? "No Global plans yet. Create & share one!" : "No Personal plans yet. Save your private plans here!"}</div>`; return; }
  $("routineList").innerHTML = list.map(r => `<div class="card"><div class="card-title"><span>${esc(r.name)}</span><span class="tag ${r.type==="gym"?"tag-gym":"tag-home"}">${esc(r.type)}</span></div><div class="muted" style="margin-bottom:8px;">${r.scope==="personal"?"🔒 Private (Only you)":`🌍 Shared by ${esc(r.creatorName||"Squad Member")}`}</div>${(r.exercises||[]).map(e=>`<div class="ex-line">• <b>${esc(e.name)}</b>: ${e.sets} × ${e.reps}</div>`).join("")}<div class="row" style="margin-top:10px;"><button class="btn btn-primary btn-sm" onclick="app.startRoutine('${r.id}')">⚡ Start</button>${r.scope!=="personal"?`<button class="btn btn-ghost btn-sm" onclick="app.copyPlanPersonal('${r.id}')">📥 Copy</button>`:`<button class="btn btn-ghost btn-sm" onclick="app.sharePlanGlobal('${r.id}')">🌍 Send to Global</button>`}${r.uid===st.currentUser?.uid?`<button class="btn btn-danger btn-sm" onclick="app.deleteRoutine('${r.id}')">🗑️</button>`:""}</div></div>`).join("");
}

function renderStrengthGraph(pts) {
  if (!pts || pts.length < 2) return `<div class="muted" style="text-align:center;padding:8px 0;">Log 2+ sessions in this time range to see graph!</div>`;
  const vals = pts.map(p => p.val), maxW = Math.max(...vals), minW = Math.min(...vals), rng = (maxW - minW) || 1;
  const w = 320, h = 100, pad = 24, step = (w - pad * 2) / (pts.length - 1);
  const coords = pts.map((p, i) => ({ x: Math.round(pad + i * step), y: Math.round(h - pad - ((p.val - minW) / rng) * (h - pad * 2)), val: p.val, label: p.label }));
  const pathD = coords.reduce((a, c, i) => i ? `${a} L ${c.x} ${c.y}` : `M ${c.x} ${c.y}`, "");
  const dots = coords.map(c => `<circle cx="${c.x}" cy="${c.y}" r="3.5" fill="#38bdf8"/><text x="${c.x}" y="${c.y-6}" font-size="9" fill="#f3f6fc" text-anchor="middle" font-weight="bold">${c.val}kg</text><text x="${c.x}" y="${h-4}" font-size="8" fill="#8fa3c7" text-anchor="middle">${c.label}</text>`).join("");
  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;"><line x1="${pad}" y1="${h-pad}" x2="${w-pad}" y2="${h-pad}" stroke="#253252" stroke-width="1"/><path d="${pathD}" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/>${dots}</svg>`;
}

export function renderMe(st) {
  const p = st.myProfile; if (!p) return;
  const titles = computeUniqueTitles(st.allUsers), lv = getLevelInfo(p.xp || 0).level, tier = getRankTier(lv);
  $("meStatsCard").innerHTML = `<div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">${avatarHtml(p, 58)}<div style="flex:1;min-width:0;"><div style="font-weight:900;font-size:17px;">${esc(p.name)} • ${tier.icon} Lv.${lv}</div><span class="title-badge">🏅 ${esc(titles[p.uid]||"Warrior")}</span></div><div style="display:flex;gap:6px;"><button class="btn btn-ghost btn-sm" onclick="app.pickDp()">📷 DP</button><button class="btn btn-ghost btn-sm" onclick="app.openSettings()" title="Settings">⚙️</button></div></div><div class="stat-grid"><div class="stat-box"><div class="stat-val">${(p.gymCount||0)+(p.homeCount||0)+(p.cardioCount||0)}</div><div class="muted">Workouts</div></div><div class="stat-box"><div class="stat-val">🔥 ${p.bestStreak||0}d</div><div class="muted">Best Streak</div></div><div class="stat-box"><div class="stat-val">${p.totalVolumeKg||0} kg</div><div class="muted">Lifted</div></div><div class="stat-box"><div class="stat-val">${p.prsHit||0} 🏆</div><div class="muted">PRs Hit</div></div></div><div style="font-weight:800;font-size:13px;margin:10px 0 6px;">🏆 Squad Badges</div><div class="badge-grid">${getBadges(p).map(b => `<div class="ach-badge ${b.ok ? "on" : ""}"><span style="font-size:18px;">${b.ico}</span><div><b>${esc(b.name)}</b><div class="muted" style="font-size:10px;">${esc(b.desc)}</div></div></div>`).join("")}</div>`;

  const dayCounts = {};
  st.myWorkouts.filter(w => w.type !== "story" && w.type !== "photo").forEach(w => {
    if (w.createdAt?.toDate) { const k = getTodayKey(w.createdAt.toDate()); dayCounts[k] = (dayCounts[k] || 0) + 1; }
  });
  if (p.lastWorkoutDate && !dayCounts[p.lastWorkoutDate]) dayCounts[p.lastWorkoutDate] = 1;
  const todayKey = getTodayKey();
  let activeDays = 0, calHtml = "";
  for (let i = 29; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const k = getTodayKey(d), cnt = dayCounts[k] || 0;
    if (cnt > 0) activeDays++;
    calHtml += `<div class="cal-day ${cnt >= 2 ? "hot" : cnt === 1 ? "on" : ""} ${k === todayKey ? "today" : ""}">${d.getDate()}</div>`;
  }
  $("meCalCount").textContent = `${activeDays} / 30 days active`;
  $("meCalendar").innerHTML = calHtml;

  const exMap = {};
  st.myWorkouts.filter(w => w.type === "gym" || w.type === "home").forEach(w => {
    (w.exercises || []).forEach(e => {
      const k = (e.name || "").trim().toLowerCase(); if (!k) return;
      if (!exMap[k]) exMap[k] = { label: e.name.trim(), sessions: [] };
      exMap[k].sessions.push({ date: formatTime(w.createdAt), ts: w.createdAt?.seconds || 0, ex: e, isGym: w.type === "gym" });
    });
  });
  const keys = Object.keys(exMap).sort();
  if (!keys.length) {
    $("meExSelect").innerHTML = `<option value="">No exercises logged yet</option>`;
    $("meExProgress").innerHTML = `<div class="muted">Log a Gym or Home workout to see your graph!</div>`;
  } else {
    if (!st.meExFilter || !exMap[st.meExFilter]) st.meExFilter = keys[0];
    $("meExSelect").innerHTML = keys.map(k => `<option value="${esc(k)}" ${k===st.meExFilter?"selected":""}>${esc(exMap[k].label)} (${exMap[k].sessions.length}x)</option>`).join("");
    const cur = exMap[st.meExFilter];
    let bestW = 0, bestR = 0;
    cur.sessions.forEach(s => (Array.isArray(s.ex.setsList) ? s.ex.setsList : [{ reps: s.ex.reps || 0, weight: s.ex.weight || 0 }]).forEach(x => { if ((x.weight||0) > bestW) bestW = x.weight||0; if ((x.reps||0) > bestR) bestR = x.reps||0; }));

    const nowSec = Date.now() / 1000, rng = st.graphRange === "30d" ? 30*86400 : st.graphRange === "1y" ? 365*86400 : Infinity;
    const sorted = [...cur.sessions].sort((a, b) => a.ts - b.ts).filter(s => (nowSec - s.ts) <= rng);
    const pts = sorted.map(s => {
      let mW = 0;
      (Array.isArray(s.ex.setsList) ? s.ex.setsList : [{ weight: s.ex.weight || 0 }]).forEach(x => { if ((x.weight || 0) > mW) mW = x.weight || 0; });
      const dt = s.ts ? new Date(s.ts * 1000) : new Date();
      return { val: mW, label: `${dt.getDate()}/${dt.getMonth() + 1}` };
    });

    let trendHtml = "";
    if (pts.length >= 2) {
      const diff = pts[pts.length - 1].val - pts[0].val;
      trendHtml = diff > 0 ? `<span class="trend-pill trend-up">📈 Improving (+${diff} kg)</span>` : diff < 0 ? `<span class="trend-pill trend-down">📉 Declining (${diff} kg)</span>` : `<span class="trend-pill trend-flat">⚖️ Steady (${pts[0].val} kg)</span>`;
    }

    $("meExProgress").innerHTML = `
      <div class="pr-chip"><span>🏆 Best Weight: <b style="color:var(--gold)">${bestW} kg</b></span><span>Max Reps: <b style="color:var(--cyan)">${bestR}</b></span></div>
      <div class="seg" style="margin:8px 0 4px;">
        <button class="${st.graphRange==='30d'?'active':''}" onclick="app.setGraphRange('30d')">30 Days</button>
        <button class="${st.graphRange==='1y'?'active':''}" onclick="app.setGraphRange('1y')">1 Year</button>
        <button class="${st.graphRange==='all'?'active':''}" onclick="app.setGraphRange('all')">All Time</button>
      </div>
      <div>${trendHtml}</div>
      <div class="chart-box">${renderStrengthGraph(pts)}</div>
      ${cur.sessions.slice(0, 8).map(s => `<div class="ex-line"><span class="muted">${s.date}:</span> ${formatEx(s.ex, s.isGym)}</div>`).join("")}
    `;
  }

  const mine = st.myWorkouts.filter(w => w.type !== "story" && w.type !== "photo" && (st.meFilter === "all" || w.type === st.meFilter));
  $("meHistoryList").innerHTML = mine.length ? mine.map(w => `<div class="card" style="background:var(--card2);padding:10px;margin-bottom:8px;"><div style="display:flex;justify-content:space-between;margin-bottom:4px;"><span class="muted">${formatTime(w.createdAt)} • +${w.xpEarned||0} XP</span><button class="btn btn-danger btn-sm" onclick="app.deleteWorkout('${w.id}')">🗑️</button></div><div style="font-size:13px;">${w.type==="cardio"?`🏃 ${esc(w.activity)} ${w.distance}km`: (w.exercises||[]).map(e=>`<div>• <b>${esc(e.name)}</b>: ${formatEx(e, w.type==="gym")}</div>`).join("")}</div></div>`).join("") : `<div class="muted">Nothing logged here yet.</div>`;
}

export function renderPlayerModal(st, uid) {
  const u = st.allUsers.find(x => x.uid === uid); if (!u) return;
  const titles = computeUniqueTitles(st.allUsers), lv = getLevelInfo(u.xp || 0).level, tier = getRankTier(lv);
  const prObj = u.prDetails || {}, prKeys = Object.keys(prObj), oldPrs = Object.entries(u.prs || {});
  const prHtml = prKeys.length ? prKeys.sort().map(k => `<div class="pr-chip"><b>${esc(prObj[k].name || k)}</b><span style="color:var(--gold)">${prObj[k].weight} kg × ${prObj[k].reps}</span></div>`).join("")
    : oldPrs.length ? oldPrs.map(([k, w]) => `<div class="pr-chip"><b>${esc(k)}</b><span style="color:var(--gold)">${w} kg</span></div>`).join("") : `<div class="muted">No gym PRs logged yet.</div>`;
  $("playerModalBody").innerHTML = `<div class="card-title"><div style="display:flex;align-items:center;gap:10px;">${avatarHtml(u, 44)}<div><div>${esc(u.name)}</div><div class="muted">${tier.icon} ${tier.name} • Lv.${lv}</div></div></div><button class="btn btn-ghost btn-sm" onclick="app.closePlayer()">✕</button></div><div style="margin-bottom:10px;"><span class="title-badge">🏅 ${esc(titles[u.uid]||"Warrior")}</span></div><div class="stat-grid"><div class="stat-box"><div class="stat-val">${(u.gymCount||0)+(u.homeCount||0)+(u.cardioCount||0)}</div><div class="muted">Workouts</div></div><div class="stat-box"><div class="stat-val">🔥 ${u.bestStreak||0}d</div><div class="muted">Best Streak</div></div><div class="stat-box"><div class="stat-val">${u.totalVolumeKg||0} kg</div><div class="muted">Total Lifted</div></div><div class="stat-box"><div class="stat-val">${u.totalCardioKm||0} km</div><div class="muted">Cardio</div></div></div><div style="font-weight:800;margin:8px 0 6px;">🏆 Personal Records (PR Wall)</div>${prHtml}<div style="font-weight:800;margin:10px 0 6px;">🎖️ Earned Badges</div><div class="badge-grid">${getBadges(u).map(b => `<div class="ach-badge ${b.ok ? "on" : ""}"><span style="font-size:18px;">${b.ico}</span><div><b>${esc(b.name)}</b><div class="muted" style="font-size:10px;">${esc(b.desc)}</div></div></div>`).join("")}</div>`;
  $("playerModal").classList.remove("hidden");
}

export function renderStoryModal(st, uid) {
  const now = Date.now(), s = st.feedPosts.find(p => p.type === "story" && p.uid === uid && (p.expiresAt || 0) > now);
  if (!s) return;
  const u = st.allUsers.find(x => x.uid === uid) || { name: s.userName || "Warrior", xp: 0 };
  $("storyModalBody").innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:#0d1322;"><div style="display:flex;align-items:center;gap:8px;">${avatarHtml(u, 34)}<div><div style="font-weight:900;font-size:14px;">${esc(u.name)}</div><div class="muted">${formatTime(s.createdAt)}</div></div></div><div style="display:flex;gap:6px;">${s.uid===st.currentUser?.uid?`<button class="btn btn-danger btn-sm" onclick="app.deleteStory('${s.id}')">🗑️</button>`:""}<button class="btn btn-ghost btn-sm" onclick="app.closeStory()">✕</button></div></div><img class="story-img" src="${s.photo}" />${s.note?`<div style="padding:10px 14px;text-align:center;font-size:14px;">${esc(s.note)}</div>`:""}`;
  $("storyModal").classList.remove("hidden");
}
export const VIEWS_READY = true;
