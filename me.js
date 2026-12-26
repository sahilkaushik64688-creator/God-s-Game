import { $, esc, getTodayKey, getWeekKey, getLevelInfo, getRankTier, getBadges, avatarHtml, computeUniqueTitles, formatEx, formatTime } from "./helpers.js";

export const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const FULL_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const stripNum = (n) => String(n || "").replace(/^\s*\d+[.)\-:\s]+/, "").trim();

export function getDayIdx(w) {
  if (typeof w?.dayIdx === "number") return w.dayIdx;
  const d = w?.createdAt?.toDate ? w.createdAt.toDate() : (w?.createdAt?.seconds ? new Date(w.createdAt.seconds * 1000) : null);
  return d ? d.getDay() : -1;
}

export function computeTrueStreak(counts, rest, todayKey = getTodayKey()) {
  const [yy, mm, dd] = todayKey.split("-").map(Number);
  let streak = 0;
  for (let i = 0; i < 400; i++) {
    const d = new Date(yy, mm - 1, dd - i);
    const k = getTodayKey(d);
    if ((counts && counts[k]) > 0) streak++;
    else if (i === 0) continue; // Today isn't over yet
    else if (rest && rest[k]) continue; // Rest day protects streak!
    else break; // Missed day ends streak
  }
  return streak;
}

function calcWorkoutVol(w) {
  if (w.type !== "gym") return 0;
  let vol = 0;
  (w.exercises || []).forEach(e => {
    if (e.isBw || e.unit === "bw" || e.unit === "sec" || e.unit === "min") return;
    if (Array.isArray(e.setsList) && e.setsList.length) e.setsList.forEach(s => { if (!s.isBw) vol += (Number(s.reps)||0) * (Number(s.weight)||0); });
    else vol += (Number(e.sets)||0) * (Number(e.reps)||0) * (Number(e.weight)||0);
    (e.dropSets || []).forEach(ds => (ds?.steps || []).forEach(s => { vol += (Number(s.reps)||0) * (Number(s.weight)||0); }));
  });
  return Math.round(vol);
}

export function buildMonthCal(counts, rest, lastDate, off = 0, readOnly = false) {
  const todayKey = getTodayKey(), allKeys = [...Object.keys(counts || {}), ...Object.keys(rest || {})];
  if (lastDate) allKeys.push(lastDate);
  allKeys.sort();
  const startKey = allKeys[0] || todayKey;
  const view = new Date(new Date().getFullYear(), new Date().getMonth() + off, 1);
  const y = view.getFullYear(), m = view.getMonth(), mLbl = view.toLocaleString("en-US", { month: "long", year: "numeric" });
  const firstDow = (new Date(y, m, 1).getDay() + 6) % 7, daysInM = new Date(y, m + 1, 0).getDate();
  const navFn = readOnly ? "app.movePlayerCal" : "app.moveCalMonth";
  let doneC = 0, restC = 0, missC = 0;
  let html = `<div class="cal-nav"><button class="btn btn-ghost btn-sm" onclick="${navFn}(-1)">◀</button><b style="font-size:14px;color:#38bdf8;">${mLbl}</b><button class="btn btn-ghost btn-sm" onclick="${navFn}(1)">▶</button></div>`;
  html += ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d => `<div class="cal-head">${d}</div>`).join("");
  for (let i = 0; i < firstDow; i++) html += `<div class="cal-day empty"></div>`;
  for (let day = 1; day <= daysInM; day++) {
    const k = `${y}-${String(m + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const c = (counts && counts[k]) || 0, isR = !!(rest && rest[k]);
    let cls = "";
    if (c > 0) { cls = c >= 2 ? "done2" : "done"; doneC++; }
    else if (isR) { cls = "rest"; restC++; }
    else if (k < todayKey && k >= startKey) { cls = "miss"; missC++; }
    if (k === todayKey) cls += " today";
    html += `<div class="cal-day ${cls}" ${readOnly?'style="cursor:default;"':`onclick="app.toggleRestDay('${k}')"`}>${day}</div>`;
  }
  html += `<div style="grid-column:1/-1;text-align:center;font-size:11px;margin-top:6px;">🟢 <b>${doneC}</b> Done &nbsp;•&nbsp; 🟡 <b>${restC}</b> Rest &nbsp;•&nbsp; 🔴 <b>${missC}</b> Missed</div>`;
  if (!readOnly) html += `<div class="muted" style="grid-column:1/-1;text-align:center;font-size:10px;">Tap Today or future dates for Rest Day (protects streak!)</div>`;
  return { html, doneC, restC, missC };
}

function renderGraph(pts, unit = "kg") {
  if (!pts || !pts.length) return `<div class="muted" style="text-align:center;padding:8px 0;">Log a workout in this range to see graph!</div>`;
  const vals = pts.map(p => p.val), maxW = Math.max(...vals), minW = Math.min(...vals), rng = (maxW - minW) || 1;
  const w = 320, h = 104, pad = 24, showLblStep = pts.length > 8 ? Math.ceil(pts.length / 6) : 1;
  const cs = pts.length === 1 ? [{ x: w/2, y: h/2, val: pts[0].val, lbl: pts[0].lbl }]
    : pts.map((p, i) => ({ x: Math.round(pad + i * ((w - pad*2) / (pts.length - 1))), y: Math.round(h - pad - ((p.val - minW) / rng) * (h - pad*2)), val: p.val, lbl: p.lbl }));
  const d = cs.length > 1 ? cs.reduce((a, c, i) => i ? `${a} L ${c.x} ${c.y}` : `M ${c.x} ${c.y}`, "") : "";
  const fmt = (v) => v >= 1000 && unit === "kg" ? `${(v/1000).toFixed(1)}k` : `${v}${unit}`;
  const dots = cs.map((c, i) => `<circle cx="${c.x}" cy="${c.y}" r="3.5" fill="#38bdf8"/>${(i%showLblStep===0||i===cs.length-1)?`<text x="${c.x}" y="${c.y-7}" font-size="8.5" fill="#f3f6fc" text-anchor="middle" font-weight="bold">${fmt(c.val)}</text><text x="${c.x}" y="${h-4}" font-size="8" fill="#8fa3c7" text-anchor="middle">${c.lbl}</text>`:""}`).join("");
  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;"><line x1="${pad}" y1="${h-pad}" x2="${w-pad}" y2="${h-pad}" stroke="#253252" stroke-width="1"/>${d?`<path d="${d}" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/>`:""}${dots}</svg>`;
}

export function renderMe(st) {
  const p = st.myProfile; if (!p) return;
  const titles = computeUniqueTitles(st.allUsers), lv = getLevelInfo(p.xp || 0).level, tier = getRankTier(lv);
  const counts = { ...(p.workoutDays || {}) };
  const realW = st.myWorkouts.filter(w => w.type !== "story" && w.type !== "photo");
  realW.forEach(w => { if (w.createdAt?.toDate) { const k = getTodayKey(w.createdAt.toDate()); counts[k] = Math.max(counts[k] || 0, 1); } });
  if (p.lastWorkoutDate && !counts[p.lastWorkoutDate]) counts[p.lastWorkoutDate] = 1;
  const trueStreak = computeTrueStreak(counts, p.restDays || {}, getTodayKey());
  const bestSt = Math.max(p.bestStreak || 0, trueStreak);

  $("meStatsCard").innerHTML = `<div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">${avatarHtml(p, 58)}<div style="flex:1;min-width:0;"><div style="font-weight:900;font-size:17px;">${esc(p.name)} • ${tier.icon} Lv.${lv}</div><span class="title-badge" style="cursor:pointer;" onclick="app.openTitleInfo('${p.uid}')">🏅 ${esc(titles[p.uid]||"Warrior")} ⓘ</span></div><div style="display:flex;gap:6px;"><button class="btn btn-ghost btn-sm" onclick="app.pickDp()">📷 DP</button><button class="btn btn-ghost btn-sm" onclick="app.openSettings()">⚙️</button></div></div><div class="stat-grid"><div class="stat-box"><div class="stat-val">${(p.gymCount||0)+(p.homeCount||0)+(p.cardioCount||0)}</div><div class="muted">Workouts</div></div><div class="stat-box"><div class="stat-val">🔥 ${bestSt}d</div><div class="muted">Best Streak</div></div><div class="stat-box"><div class="stat-val">${p.totalVolumeKg||0} kg</div><div class="muted">Lifted</div></div><div class="stat-box"><div class="stat-val">${p.prsHit||0} 🏆</div><div class="muted">PRs Hit</div></div></div><div style="font-weight:800;font-size:13px;margin:10px 0 6px;">🏆 Squad Badges</div><div class="badge-grid">${getBadges({...p, bestStreak: bestSt}).map(b=>`<div class="ach-badge ${b.ok?"on":""}"><span style="font-size:18px;">${b.ico}</span><div><b>${esc(b.name)}</b><div class="muted" style="font-size:10px;">${esc(b.desc)}</div></div></div>`).join("")}</div>`;

  const cal = buildMonthCal(counts, p.restDays || {}, p.lastWorkoutDate, st.calOffset || 0, false);
  const titleEl = $("meCalCount")?.previousElementSibling;
  if (titleEl) titleEl.textContent = "📅 Monthly Activity";
  $("meCalCount").textContent = `${cal.doneC} done • ${cal.restC} rest`;
  $("meCalendar").innerHTML = cal.html;

  const gMode = st.meGraphMode || "overall", rngKey = st.graphRange || "30d";
  const nowS = Date.now()/1000, rngSec = rngKey==="30d" ? 30*86400 : rngKey==="1y" ? 365*86400 : Infinity;
  const modeBar = `<div class="seg" style="margin:0 0 8px;"><button class="${gMode==='overall'?'active':''}" onclick="app.setMeGraphMode('overall')">📊 Overall</button><button class="${gMode==='exercise'?'active':''}" onclick="app.setMeGraphMode('exercise')">🎯 By Exercise</button></div>`;
  const rngBar = `<div class="seg" style="margin:8px 0 4px;"><button class="${rngKey==='30d'?'active':''}" onclick="app.setGraphRange('30d')">30 Days</button><button class="${rngKey==='1y'?'active':''}" onclick="app.setGraphRange('1y')">1 Year</button><button class="${rngKey==='all'?'active':''}" onclick="app.setGraphRange('all')">All Time</button></div>`;
  const selEl = $("meExSelect");

  if (gMode === "overall") {
    if (selEl) selEl.classList.add("hidden");
    const inRng = [...realW].filter(w => (nowS - (w.createdAt?.seconds || nowS)) <= rngSec).sort((a,b)=>(a.createdAt?.seconds||0)-(b.createdAt?.seconds||0));
    const totKg = inRng.reduce((sum, w) => sum + calcWorkoutVol(w), 0);
    const buckets = {};
    inRng.forEach(w => {
      const dt = w.createdAt?.toDate ? w.createdAt.toDate() : new Date(), vol = calcWorkoutVol(w);
      let k, lbl;
      if (rngKey === "30d") { k = getTodayKey(dt); lbl = `${dt.getDate()}/${dt.getMonth()+1}`; }
      else if (rngKey === "1y") { k = getWeekKey(dt); lbl = k.split("-")[1]; }
      else { k = `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,"0")}`; lbl = dt.toLocaleString("en-US",{month:"short"}); }
      if (!buckets[k]) buckets[k] = { lbl, vol: 0, cnt: 0 };
      buckets[k].vol += vol; buckets[k].cnt += 1;
    });
    const pts = Object.keys(buckets).sort().map(k => ({ val: buckets[k].vol, lbl: buckets[k].lbl, cnt: buckets[k].cnt }));
    const kgPts = pts.filter(x => x.val > 0);
    const diff = kgPts.length >= 2 ? kgPts[kgPts.length-1].val - kgPts[0].val : null;
    const tr = diff === null ? "" : diff > 0 ? `<span class="trend-pill trend-up">📈 Improving (+${diff} kg)</span>` : diff < 0 ? `<span class="trend-pill trend-down">📉 Declining (${diff} kg)</span>` : `<span class="trend-pill trend-flat">⚖️ Steady</span>`;
    const recent = [...inRng].reverse().slice(0, 6).map(w => {
      const dt = w.createdAt?.toDate ? w.createdAt.toDate() : new Date(), v = calcWorkoutVol(w);
      const nm = w.planName || (w.type==="cardio" ? w.activity : `${w.type.toUpperCase()} Workout`);
      return `<div class="ex-line"><span class="muted">${DAYS[dt.getDay()]} ${dt.getDate()}/${dt.getMonth()+1}:</span> <b>${esc(nm)}</b>${v>0?` — ${v} kg`:""}</div>`;
    }).join("");
    $("meExProgress").innerHTML = `${modeBar}<div class="pr-chip"><span>💪 Workouts: <b style="color:var(--cyan)">${inRng.length}</b></span><span>🏋️ Total: <b style="color:var(--gold)">${totKg} kg</b></span></div>${rngBar}<div>${tr}</div><div class="chart-box">${renderGraph(kgPts.length?kgPts:pts, kgPts.length?"kg":"")}</div>${recent || `<div class="muted">Log workouts to see your overall graph!</div>`}`;
  } else {
    if (selEl) selEl.classList.remove("hidden");
    const exMap = {};
    realW.filter(w => w.type === "gym" || w.type === "home").forEach(w => {
      const di = getDayIdx(w), dn = di >= 0 ? DAYS[di] + " • " : "";
      (w.exercises || []).forEach(e => {
        const clean = stripNum(e.name), k = clean.toLowerCase(); if (!k) return;
        if (!exMap[k]) exMap[k] = { label: clean, sessions: [] };
        exMap[k].sessions.push({ date: dn + formatTime(w.createdAt), ts: w.createdAt?.seconds || 0, ex: e, isGym: w.type === "gym" });
      });
    });
    const keys = Object.keys(exMap).sort((a, b) => exMap[b].sessions.length - exMap[a].sessions.length || a.localeCompare(b));
    if (!keys.length) { if (selEl) selEl.innerHTML = `<option value="">No exercises logged</option>`; $("meExProgress").innerHTML = `${modeBar}<div class="muted">Log a workout to see exercise graphs!</div>`; }
    else {
      if (!st.meExFilter || !exMap[st.meExFilter]) st.meExFilter = keys[0];
      if (selEl) selEl.innerHTML = keys.map(k => `<option value="${esc(k)}" ${k===st.meExFilter?"selected":""}>${esc(exMap[k].label)} (${exMap[k].sessions.length}x)</option>`).join("");
      const cur = exMap[st.meExFilter]; let bW = 0, bR = 0, bSec = 0;
      const isSec = cur.sessions.some(s => s.ex.unit === "sec"), isMin = !isSec && cur.sessions.some(s => s.ex.unit === "min"), isTime = isSec || isMin;
      cur.sessions.forEach(s => { const su = s.ex.unit || ""; (Array.isArray(s.ex.setsList)?s.ex.setsList:[{reps:s.ex.reps||0,weight:s.ex.weight||0,unit:su}]).forEach(x=>{ const xu=x.unit||su; if((x.weight||0)>bW)bW=x.weight||0; if((x.reps||0)>bR)bR=x.reps||0; const sv=xu==="min"?(x.reps||0)*60:(xu==="sec"?(x.reps||0):0); if(sv>bSec)bSec=sv; }); });
      const useReps = !isTime && bW === 0, unit = isSec ? "s" : isMin ? "m" : useReps ? "r" : "kg", unitLbl = isSec ? "sec" : isMin ? "min" : useReps ? "reps" : "kg";
      const inRng = [...cur.sessions].sort((a,b)=>a.ts-b.ts).filter(s=>(nowS-s.ts)<=rngSec);
      let pts = inRng.map(s => { let mV = 0; const su = s.ex.unit || ""; (Array.isArray(s.ex.setsList)?s.ex.setsList:[{weight:s.ex.weight||0,reps:s.ex.reps||0,unit:su}]).forEach(x=>{ const xu=x.unit||su; const v=isSec?(xu==="min"?(x.reps||0)*60:(x.reps||0)):(isMin||useReps?(x.reps||0):(x.weight||0)); if(v>mV)mV=v; }); const dt=s.ts?new Date(s.ts*1000):new Date(); return { val:Number(mV.toFixed(1)), lbl:`${dt.getDate()}/${dt.getMonth()+1}` }; });
      if (inRng.length === 1 && Array.isArray(inRng[0].ex.setsList) && inRng[0].ex.setsList.length > 1) {
        const s0 = inRng[0], su = s0.ex.unit || ""; pts = s0.ex.setsList.map((x, idx) => { const xu=x.unit||su; const v=isSec?(xu==="min"?(x.reps||0)*60:(x.reps||0)):(isMin||useReps?(x.reps||0):(x.weight||0)); return { val:Number((v||0).toFixed(1)), lbl:`S${idx+1}` }; });
      }
      const diff = inRng.length >= 2 ? Number((pts[pts.length-1].val - pts[0].val).toFixed(1)) : null;
      const tr = diff === null ? "" : diff > 0 ? `<span class="trend-pill trend-up">📈 Improving (+${diff} ${unitLbl})</span>` : diff < 0 ? `<span class="trend-pill trend-down">📉 Declining (${diff} ${unitLbl})</span>` : `<span class="trend-pill trend-flat">⚖️ Steady (${pts[0].val} ${unitLbl})</span>`;
      const bestLbl = isSec ? `${bSec} sec` : isMin ? `${bR} min` : useReps ? "Bodyweight" : `${bW} kg`;
      $("meExProgress").innerHTML = `${modeBar}<div class="pr-chip"><span>🏆 Best: <b style="color:var(--gold)">${bestLbl}</b></span><span>${isTime?"Timed Hold":`Max Reps: <b style="color:var(--cyan)">${bR}</b>`}</span></div>${rngBar}<div>${tr}</div><div class="chart-box">${renderGraph(pts, unit)}</div>${cur.sessions.slice(0,8).map(s=>`<div class="ex-line"><span class="muted">${s.date}:</span> ${formatEx(s.ex,s.isGym)}</div>`).join("")}`;
    }
  }

  const sel = typeof st.meDay === "number" ? st.meDay : -1;
  const chipSt = (on) => on ? "border-color:#38bdf8;color:#38bdf8;background:rgba(56,189,248,0.16);font-weight:800;" : "";
  const dayBar = `<div class="chip-wrap" style="margin-bottom:10px;"><span class="chip" style="${chipSt(sel===-1)}" onclick="app.setMeDay(-1)">All Days</span>${[1,2,3,4,5,6,0].map(i=>`<span class="chip" style="${chipSt(sel===i)}" onclick="app.setMeDay(${i})">${DAYS[i]}</span>`).join("")}</div>`;
  const mine = realW.filter(w => (st.meFilter === "all" || w.type === st.meFilter) && (sel === -1 || getDayIdx(w) === sel));
  const cards = mine.length ? mine.map(w => {
    const di = getDayIdx(w), dLbl = w.dayName || (di >= 0 ? FULL_DAYS[di] : "");
    const pT = w.planName ? `<div style="font-weight:800;font-size:13px;color:#38bdf8;margin-bottom:4px;">📋 ${esc(w.planName)}</div>` : "";
    const body = w.type === "cardio" ? `🏃 ${esc(w.activity)} ${w.distance>0?w.distance+"km ":""}${w.duration>0?`(${w.duration}m)`:""}` : (w.exercises||[]).map(e=>`<div>• <b>${esc(e.name)}</b>: ${formatEx(e,w.type==="gym")}</div>`).join("");
    return `<div class="card" style="background:var(--card2);padding:10px;margin-bottom:8px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;"><span class="muted">📅 <b style="color:#fff">${esc(dLbl)}</b> • ${formatTime(w.createdAt)} • +${w.xpEarned||0} XP</span><button class="btn btn-danger btn-sm" onclick="app.deleteWorkout('${w.id}')">🗑️</button></div>${pT}<div style="font-size:13px;">${body}</div></div>`;
  }).join("") : `<div class="muted" style="text-align:center;padding:8px 0;">No workouts logged for ${sel===-1?"this filter":FULL_DAYS[sel]} yet.</div>`;
  $("meHistoryList").innerHTML = dayBar + cards;
}
export const ME_READY = true;
