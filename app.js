import {
  INVITE_CODE, auth, db, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged,
  doc, setDoc, getDoc, updateDoc, addDoc, deleteDoc, collection, query, where, orderBy, limit, onSnapshot, arrayUnion, arrayRemove, serverTimestamp,
  $, getTodayKey, getYesterdayKey, getWeekKey, getLevelInfo, getRankTier, compressImage, showCelebration, showToast, getTodayFuel
} from "./helpers.js";
import {
  renderHUD, renderFeed, renderTrainBuilder, renderFuel, renderRanks, renderRtFormRows, renderRoutines, renderMe, renderPlayerModal, renderStoryModal
} from "./views.js";

const st = {
  authMode: "login", trainMode: "gym", rankMode: "weekly", planScope: "global", meFilter: "all", meExFilter: "",
  currentUser: null, myProfile: null, allUsers: [], feedPosts: [], myWorkouts: [], routines: [],
  exerciseRows: [{ name: "", setsList: [{ reps: 12, weight: 20 }] }], rtExRows: [],
  openComments: new Set(), unsubs: [], pendingPostPhoto: "", pendingWkPhoto: ""
};

onAuthStateChanged(auth, async (user) => {
  st.unsubs.forEach(u => u()); st.unsubs = [];
  if (!user) {
    st.currentUser = null; st.myProfile = null;
    $("authScreen").classList.remove("hidden"); $("mainApp").classList.add("hidden"); return;
  }
  st.currentUser = user;
  const snap = await getDoc(doc(db, "users", user.uid));
  if (!snap.exists()) { $("authErr").textContent = "Account missing squad profile."; await signOut(auth); return; }
  $("authScreen").classList.add("hidden"); $("mainApp").classList.remove("hidden");
  st.unsubs.push(onSnapshot(collection(db, "users"), (s) => {
    st.allUsers = s.docs.map(d => ({ uid: d.id, ...d.data() }));
    st.myProfile = st.allUsers.find(u => u.uid === st.currentUser.uid) || null;
    renderHUD(st); renderFuel(st); renderRanks(st); renderFeed(st); renderMe(st);
  }));
  st.unsubs.push(onSnapshot(query(collection(db, "workouts"), orderBy("createdAt", "desc"), limit(60)), (s) => {
    st.feedPosts = s.docs.map(d => ({ id: d.id, ...d.data() })); renderFeed(st);
  }));
  st.unsubs.push(onSnapshot(query(collection(db, "workouts"), where("uid", "==", user.uid), limit(150)), (s) => {
    st.myWorkouts = s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    renderMe(st);
  }));
  st.unsubs.push(onSnapshot(query(collection(db, "routines"), orderBy("createdAt", "desc"), limit(100)), (s) => {
    st.routines = s.docs.map(d => ({ id: d.id, ...d.data() })); renderRoutines(st);
  }));
});

async function applyWorkoutRewards(baseXp, extra = {}, newPrs = []) {
  const today = getTodayKey(), yest = getYesterdayKey(), wk = getWeekKey(), p = st.myProfile;
  let streak = p.streak || 0;
  if (p.lastWorkoutDate !== today) streak = p.lastWorkoutDate === yest ? streak + 1 : 1;
  const earned = Math.round(baseXp * (1 + Math.min(streak * 0.05, 0.5)));
  const oldLv = getLevelInfo(p.xp || 0).level, newXp = (p.xp || 0) + earned, newLv = getLevelInfo(newXp).level, tier = getRankTier(newLv);
  await updateDoc(doc(db, "users", st.currentUser.uid), {
    xp: newXp, weeklyXp: (p.weekKey === wk ? (p.weeklyXp || 0) : 0) + earned, weekKey: wk,
    streak, bestStreak: Math.max(p.bestStreak || 0, streak), lastWorkoutDate: today, ...extra
  });
  if (newLv > oldLv && newPrs.length) showCelebration("🎉🏆", "LEVEL UP + NEW PR!", `You reached <b>Level ${newLv} (${tier.icon} ${tier.name})</b> and hit: <b>${newPrs.join(", ")}</b>!<br>+${earned} XP`);
  else if (newLv > oldLv) showCelebration("⚡🎉", `LEVEL ${newLv} UNLOCKED!`, `Rank Tier: <b>${tier.icon} ${tier.name}</b><br>+${earned} XP Earned!`);
  else if (newPrs.length) showCelebration("🏆🔥", "NEW PERSONAL RECORD!", `<b>${newPrs.join(", ")}</b><br>+${earned} XP Earned!`);
  else showToast(`⚡ +${earned} XP! (🔥 ${streak}d streak)`);
  return earned;
}

window.app = {
  switchAuth(m) {
    st.authMode = m; $("authTabLogin").classList.toggle("active", m === "login"); $("authTabSignup").classList.toggle("active", m === "signup");
    $("signupFields").classList.toggle("hidden", m === "login"); $("authBtn").textContent = m === "login" ? "Enter Arena" : "Create Warrior"; $("authErr").textContent = "";
  },
  async submitAuth() {
    const email = $("authEmail").value.trim(), pass = $("authPass").value; $("authErr").textContent = "";
    try {
      if (st.authMode === "login") await signInWithEmailAndPassword(auth, email, pass);
      else {
        const name = $("authName").value.trim(), code = $("authCode").value.trim();
        if (!name) throw new Error("Enter your Warrior Name.");
        if (code !== INVITE_CODE) throw new Error("Wrong Squad Invite Code!");
        const cred = await createUserWithEmailAndPassword(auth, email, pass);
        await setDoc(doc(db, "users", cred.user.uid), {
          name, email, inviteCode: code, xp: 0, weeklyXp: 0, weekKey: getWeekKey(), streak: 0, bestStreak: 0,
          lastWorkoutDate: "", gymCount: 0, homeCount: 0, cardioCount: 0, totalVolumeKg: 0, totalCardioKm: 0,
          prsHit: 0, waterGoalsHit: 0, cheersGiven: 0, waterGoal: 3000, calGoal: 2200, prs: {}, prDetails: {}, dp: ""
        });
      }
    } catch (e) {
      $("authErr").textContent = e.code === "auth/invalid-credential" ? "Wrong email or password." : e.code === "auth/email-already-in-use" ? "Email already exists! Tap Login." : e.message;
    }
  },
  async logout() { await signOut(auth); },
  switchTab(tab) {
    ["Feed","Train","Fuel","Ranks","Routines","Me"].forEach(t => { $("tab"+t).classList.toggle("hidden", t !== tab); $("nav"+t).classList.toggle("active", t === tab); });
  },
  setTrainMode(m) {
    st.trainMode = m; $("modeGym").classList.toggle("active", m==="gym"); $("modeHome").classList.toggle("active", m==="home"); $("modeCardio").classList.toggle("active", m==="cardio");
    $("strengthBox").classList.toggle("hidden", m==="cardio"); $("cardioBox").classList.toggle("hidden", m!=="cardio");
    if (m !== "cardio") renderTrainBuilder(st);
  },
  addExerciseRow(name = "") { st.exerciseRows.push({ name, setsList: [{ reps: 12, weight: st.trainMode === "gym" ? 20 : 0 }] }); renderTrainBuilder(st); },
  quickAddEx(name) { st.exerciseRows.push({ name, setsList: [{ reps: 12, weight: st.trainMode === "gym" ? 20 : 0 }] }); renderTrainBuilder(st); },
  updateExName(i, v) { st.exerciseRows[i].name = v; },
  removeExerciseRow(i) { st.exerciseRows.splice(i, 1); renderTrainBuilder(st); },
  addSet(i) { const sl = st.exerciseRows[i].setsList, last = sl[sl.length - 1] || { reps: 10, weight: 0 }; sl.push({ reps: last.reps, weight: last.weight }); renderTrainBuilder(st); },
  removeSet(i, si) { st.exerciseRows[i].setsList.splice(si, 1); renderTrainBuilder(st); },
  updateSet(i, si, k, v) { st.exerciseRows[i].setsList[si][k] = v; },
  async onWkPhotoPicked(inp) {
    if (!inp.files?.[0]) return;
    st.pendingWkPhoto = await compressImage(inp.files[0], 720, 0.62);
    $("wkPhotoPreview").src = st.pendingWkPhoto; $("wkPhotoPreview").classList.remove("hidden");
  },
  async logWorkout() {
    const isGym = st.trainMode === "gym";
    const valid = st.exerciseRows.map(e => ({ name: (e.name || "").trim(), setsList: (e.setsList || []).map(s => ({ reps: Number(s.reps) || 0, weight: isGym ? (Number(s.weight) || 0) : 0 })).filter(s => s.reps > 0) })).filter(e => e.name && e.setsList.length > 0);
    if (!valid.length) return showToast("⚠️ Add at least 1 exercise & reps!");
    let sets = 0, vol = 0; const newPrs = [], prs = { ...(st.myProfile.prs || {}) }, prDetails = { ...(st.myProfile.prDetails || {}) };
    valid.forEach(e => {
      let bestSet = e.setsList[0];
      e.setsList.forEach(s => { sets += 1; vol += s.reps * s.weight; if (s.weight > bestSet.weight || (s.weight === bestSet.weight && s.reps > bestSet.reps)) bestSet = s; });
      e.sets = e.setsList.length; e.reps = bestSet.reps; e.weight = bestSet.weight;
      if (isGym && bestSet.weight > 0) {
        const k = e.name.toLowerCase();
        if (!prs[k] || bestSet.weight > prs[k]) { if (prs[k]) newPrs.push(`${e.name} ${bestSet.weight}kg`); prs[k] = bestSet.weight; }
        const prev = prDetails[k];
        if (!prev || bestSet.weight > prev.weight || (bestSet.weight === prev.weight && bestSet.reps > prev.reps)) prDetails[k] = { name: e.name, weight: bestSet.weight, reps: bestSet.reps };
      }
    });
    const extra = { prs, prDetails, prsHit: (st.myProfile.prsHit || 0) + newPrs.length, totalVolumeKg: (st.myProfile.totalVolumeKg || 0) + Math.round(vol) };
    extra[isGym ? "gymCount" : "homeCount"] = (st.myProfile[isGym ? "gymCount" : "homeCount"] || 0) + 1;
    const xp = await applyWorkoutRewards(40 + sets * 10 + Math.min(60, Math.floor(vol / 150)) + newPrs.length * 35, extra, newPrs);
    await addDoc(collection(db, "workouts"), { uid: st.currentUser.uid, userName: st.myProfile.name, type: st.trainMode, exercises: valid, prs: newPrs, photo: st.pendingWkPhoto || "", note: $("workoutNote").value.trim(), xpEarned: xp, cheers: [], comments: [], createdAt: serverTimestamp() });
    st.exerciseRows = [{ name: "", setsList: [{ reps: 12, weight: isGym ? 20 : 0 }] }]; st.pendingWkPhoto = ""; $("wkPhotoPreview").classList.add("hidden"); $("wkPhotoInput").value = ""; $("workoutNote").value = ""; renderTrainBuilder(st); app.switchTab("Feed");
  },
  async logCardio() {
    const activity = $("cardioType").value, dist = Number($("cardioDist").value) || 0, mins = Number($("cardioMins").value) || 0;
    if (dist <= 0 && mins <= 0) return showToast("⚠️ Enter distance or time!");
    const xp = await applyWorkoutRewards(Math.round(35 + dist * 25 + mins * 1.5), { cardioCount: (st.myProfile.cardioCount || 0) + 1, totalCardioKm: Number(((st.myProfile.totalCardioKm || 0) + dist).toFixed(2)) });
    await addDoc(collection(db, "workouts"), { uid: st.currentUser.uid, userName: st.myProfile.name, type: "cardio", activity, distance: dist, duration: mins, note: $("cardioNote").value.trim(), xpEarned: xp, cheers: [], comments: [], createdAt: serverTimestamp() });
    $("cardioDist").value = ""; $("cardioMins").value = ""; $("cardioNote").value = ""; app.switchTab("Feed");
  },
  async deleteWorkout(id) {
    const w = st.myWorkouts.find(x => x.id === id) || st.feedPosts.find(x => x.id === id);
    if (!w || w.uid !== st.currentUser.uid) return;
    if (!confirm("Delete this post?")) return;
    await deleteDoc(doc(db, "workouts", id));
    if (w.xpEarned > 0) {
      const p = st.myProfile, wk = getWeekKey(), up = { xp: Math.max(0, (p.xp || 0) - w.xpEarned) };
      if (p.weekKey === wk) up.weeklyXp = Math.max(0, (p.weeklyXp || 0) - w.xpEarned);
      if (w.type === "gym") up.gymCount = Math.max(0, (p.gymCount || 0) - 1);
      else if (w.type === "home") up.homeCount = Math.max(0, (p.homeCount || 0) - 1);
      else if (w.type === "cardio") up.cardioCount = Math.max(0, (p.cardioCount || 0) - 1);
      await updateDoc(doc(db, "users", st.currentUser.uid), up);
    }
    showToast("🗑️ Post deleted");
  },
  async editName() {
    const n = (prompt("Enter your new Warrior Name:", st.myProfile?.name || "") || "").trim().slice(0, 20);
    if (!n) return;
    await updateDoc(doc(db, "users", st.currentUser.uid), { name: n });
    showToast("✅ Name updated!");
  },
  pickDp() { $("dpInput").click(); },
  async onDpPicked(inp) {
    if (!inp.files?.[0]) return;
    showToast("⏳ Updating DP...");
    const dp = await compressImage(inp.files[0], 180, 0.72);
    await updateDoc(doc(db, "users", st.currentUser.uid), { dp });
    inp.value = ""; showToast("✅ DP Updated!");
  },
  pickStory() { $("storyInput").click(); },
  async onStoryPicked(inp) {
    if (!inp.files?.[0]) return;
    const photo = await compressImage(inp.files[0], 720, 0.6);
    const note = prompt("Add a caption to your 24h Story (optional):") || "";
    await addDoc(collection(db, "workouts"), { uid: st.currentUser.uid, userName: st.myProfile.name, type: "story", photo, note: note.trim(), expiresAt: Date.now() + 86400000, xpEarned: 0, cheers: [], comments: [], createdAt: serverTimestamp() });
    inp.value = ""; showToast("⚡ Story live for 24 hours!");
  },
  openStory(uid) { renderStoryModal(st, uid); },
  closeStory() { $("storyModal").classList.add("hidden"); },
  async deleteStory(id) { await deleteDoc(doc(db, "workouts", id)); $("storyModal").classList.add("hidden"); showToast("🗑️ Story deleted"); },
  openPhotoModal() { st.pendingPostPhoto = ""; $("postPhotoPreview").classList.add("hidden"); $("postPhotoCaption").value = ""; $("postPhotoInput").value = ""; $("photoModal").classList.remove("hidden"); },
  closePhotoModal() { $("photoModal").classList.add("hidden"); },
  async onPostPhotoPicked(inp) {
    if (!inp.files?.[0]) return;
    st.pendingPostPhoto = await compressImage(inp.files[0], 760, 0.65);
    $("postPhotoPreview").src = st.pendingPostPhoto; $("postPhotoPreview").classList.remove("hidden");
  },
  async publishPhotoPost() {
    if (!st.pendingPostPhoto) return showToast("⚠️ Pick a photo first!");
    await addDoc(collection(db, "workouts"), { uid: st.currentUser.uid, userName: st.myProfile.name, type: "photo", photo: st.pendingPostPhoto, note: $("postPhotoCaption").value.trim(), xpEarned: 0, cheers: [], comments: [], createdAt: serverTimestamp() });
    $("photoModal").classList.add("hidden"); showToast("📸 Photo posted!");
  },
  async addWater(ml) {
    const today = getTodayKey(), wk = getWeekKey(), fuel = getTodayFuel(st), next = Math.max(0, fuel.water + ml), goal = st.myProfile.waterGoal || 3000;
    const up = { fuelDate: today, waterToday: next, caloriesToday: fuel.calories, waterBonusClaimed: fuel.waterBonusClaimed };
    if (next >= goal && !fuel.waterBonusClaimed) {
      up.waterBonusClaimed = true; up.waterGoalsHit = (st.myProfile.waterGoalsHit || 0) + 1;
      up.xp = (st.myProfile.xp || 0) + 25; up.weeklyXp = (st.myProfile.weekKey === wk ? (st.myProfile.weeklyXp || 0) : 0) + 25; up.weekKey = wk;
      showToast("💧 Hydration Goal Hit! +25 Bonus XP!");
    }
    await updateDoc(doc(db, "users", st.currentUser.uid), up);
  },
  async addCalories() { const v = Number($("calInput").value) || 0; if (v > 0) { $("calInput").value = ""; await app.quickCal(v); } },
  async quickCal(v) { const fuel = getTodayFuel(st); await updateDoc(doc(db, "users", st.currentUser.uid), { fuelDate: getTodayKey(), waterToday: fuel.water, caloriesToday: fuel.calories + v, waterBonusClaimed: fuel.waterBonusClaimed }); showToast(`🔥 +${v} kcal logged`); },
  async saveFuelGoals() { await updateDoc(doc(db, "users", st.currentUser.uid), { waterGoal: Number($("goalWater").value) || 3000, calGoal: Number($("goalCal").value) || 2200 }); showToast("✅ Targets saved!"); },
  async toggleCheer(id) {
    const p = st.feedPosts.find(x => x.id === id); if (!p) return;
    const has = (p.cheers || []).includes(st.currentUser.uid);
    await updateDoc(doc(db, "workouts", id), { cheers: has ? arrayRemove(st.currentUser.uid) : arrayUnion(st.currentUser.uid) });
    if (!has) await updateDoc(doc(db, "users", st.currentUser.uid), { cheersGiven: (st.myProfile.cheersGiven || 0) + 1 });
  },
  toggleComments(id) { st.openComments.has(id) ? st.openComments.delete(id) : st.openComments.add(id); renderFeed(st); },
  async addComment(id) {
    const inp = $("cmt_" + id), txt = inp.value.trim(); if (!txt) return; inp.value = "";
    await updateDoc(doc(db, "workouts", id), { comments: arrayUnion({ uid: st.currentUser.uid, name: st.myProfile.name, text: txt, at: Date.now() }) });
  },
  setRankMode(m) { st.rankMode = m; $("rankWeekly").classList.toggle("active", m === "weekly"); $("rankAll").classList.toggle("active", m === "alltime"); renderRanks(st); },
  setPlanScope(s) {
    st.planScope = s; $("planGlobal").classList.toggle("active", s === "global"); $("planPersonal").classList.toggle("active", s === "personal"); renderRoutines(st);
  },
  toggleRoutineForm() {
    $("routineForm").classList.toggle("hidden"); $("rtScope").value = st.planScope;
    if (!st.rtExRows.length) { st.rtExRows = [{ name: "", sets: 3, reps: 10 }]; renderRtFormRows(st); }
  },
  addRoutineExRow() { st.rtExRows.push({ name: "", sets: 3, reps: 10 }); renderRtFormRows(st); },
  updateRtEx(i, k, v) { st.rtExRows[i][k] = v; },
  removeRtEx(i) { st.rtExRows.splice(i, 1); renderRtFormRows(st); },
  async saveRoutine() {
    const name = $("rtName").value.trim(), type = $("rtType").value, scope = $("rtScope").value;
    const valid = st.rtExRows.filter(e => e.name.trim()).map(e => ({ name: e.name.trim(), sets: Number(e.sets) || 3, reps: Number(e.reps) || 10 }));
    if (!name || !valid.length) return showToast("⚠️ Add plan name & exercise!");
    await addDoc(collection(db, "routines"), { uid: st.currentUser.uid, creatorName: st.myProfile.name, name, type, scope, exercises: valid, createdAt: serverTimestamp() });
    $("rtName").value = ""; st.rtExRows = []; $("routineForm").classList.add("hidden"); app.setPlanScope(scope);
    showToast(scope === "personal" ? "🔒 Saved to Personal Plans!" : "🌍 Shared to Global Plans!");
  },
  async sharePlanGlobal(id) {
    const r = st.routines.find(x => x.id === id); if (!r) return;
    await addDoc(collection(db, "routines"), { uid: st.currentUser.uid, creatorName: st.myProfile.name, name: r.name, type: r.type, scope: "global", exercises: r.exercises || [], createdAt: serverTimestamp() });
    app.setPlanScope("global"); showToast("🌍 Plan sent to Global!");
  },
  async copyPlanPersonal(id) {
    const r = st.routines.find(x => x.id === id); if (!r) return;
    await addDoc(collection(db, "routines"), { uid: st.currentUser.uid, creatorName: st.myProfile.name, name: r.name, type: r.type, scope: "personal", exercises: r.exercises || [], createdAt: serverTimestamp() });
    app.setPlanScope("personal"); showToast("📥 Copied to Personal Plans!");
  },
  startRoutine(id) {
    const r = st.routines.find(x => x.id === id); if (!r) return;
    st.exerciseRows = r.exercises.map(e => ({ name: e.name, setsList: Array.from({ length: Math.max(1, e.sets || 3) }, () => ({ reps: e.reps || 10, weight: 0 })) }));
    app.setTrainMode(r.type || "gym"); app.switchTab("Train"); showToast(`⚡ Loaded "${r.name}"!`);
  },
  async deleteRoutine(id) { await deleteDoc(doc(db, "routines", id)); showToast("🗑️ Removed"); },
  setMeFilter(f) { st.meFilter = f; ["all","gym","home","cardio","photo"].forEach(k => $("meF_" + k)?.classList.toggle("active", k === f)); renderMe(st); },
  setMeExercise(k) { st.meExFilter = k; renderMe(st); },
  openPlayer(uid) { renderPlayerModal(st, uid); },
  closePlayer() { $("playerModal").classList.add("hidden"); },
  closeCeleb() { $("celebModal").classList.add("hidden"); }
};
renderTrainBuilder(st);
