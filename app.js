import {
  INVITE_CODE, auth, db, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged,
  doc, setDoc, getDoc, updateDoc, addDoc, deleteDoc, collection, query, orderBy, limit, onSnapshot, arrayUnion, arrayRemove, serverTimestamp,
  $, getTodayKey, getYesterdayKey, getWeekKey, getLevelInfo, showToast, getTodayFuel,
  renderHUD, renderFeed, renderTrainBuilder, renderFuel, renderRanks, renderRtFormRows, renderRoutines
} from "./helpers.js";

const st = {
  authMode: "login", trainMode: "gym", rankMode: "weekly",
  currentUser: null, myProfile: null, allUsers: [], feedPosts: [], routines: [],
  exerciseRows: [{ name: "", sets: 3, reps: 10, weight: 0 }], rtExRows: [],
  openComments: new Set(), unsubs: []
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
    renderHUD(st); renderFuel(st); renderRanks(st); renderFeed(st);
  }));
  st.unsubs.push(onSnapshot(query(collection(db, "workouts"), orderBy("createdAt", "desc"), limit(40)), (s) => {
    st.feedPosts = s.docs.map(d => ({ id: d.id, ...d.data() })); renderFeed(st);
  }));
  st.unsubs.push(onSnapshot(query(collection(db, "routines"), orderBy("createdAt", "desc"), limit(30)), (s) => {
    st.routines = s.docs.map(d => ({ id: d.id, ...d.data() })); renderRoutines(st);
  }));
});

async function applyWorkoutRewards(baseXp, extra = {}) {
  const today = getTodayKey(), yest = getYesterdayKey(), wk = getWeekKey(), p = st.myProfile;
  let streak = p.streak || 0;
  if (p.lastWorkoutDate !== today) streak = p.lastWorkoutDate === yest ? streak + 1 : 1;
  const earned = Math.round(baseXp * (1 + Math.min(streak * 0.05, 0.5)));
  const oldLv = getLevelInfo(p.xp || 0).level, newXp = (p.xp || 0) + earned, newLv = getLevelInfo(newXp).level;
  await updateDoc(doc(db, "users", st.currentUser.uid), {
    xp: newXp, weeklyXp: (p.weekKey === wk ? (p.weeklyXp || 0) : 0) + earned, weekKey: wk,
    streak, bestStreak: Math.max(p.bestStreak || 0, streak), lastWorkoutDate: today, ...extra
  });
  showToast(newLv > oldLv ? `🎉 LEVEL UP! Level ${newLv}! (+${earned} XP)` : `⚡ +${earned} XP! (🔥 ${streak}d streak)`);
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
          prsHit: 0, waterGoalsHit: 0, cheersGiven: 0, waterGoal: 3000, calGoal: 2200, prs: {}
        });
      }
    } catch (e) {
      $("authErr").textContent = e.code === "auth/invalid-credential" ? "Wrong email or password." : e.code === "auth/email-already-in-use" ? "Email already exists! Tap Login." : e.message;
    }
  },
  async logout() { await signOut(auth); },
  switchTab(tab) {
    ["Feed","Train","Fuel","Ranks","Routines"].forEach(t => { $("tab"+t).classList.toggle("hidden", t !== tab); $("nav"+t).classList.toggle("active", t === tab); });
  },
  setTrainMode(m) {
    st.trainMode = m; $("modeGym").classList.toggle("active", m==="gym"); $("modeHome").classList.toggle("active", m==="home"); $("modeCardio").classList.toggle("active", m==="cardio");
    $("strengthBox").classList.toggle("hidden", m==="cardio"); $("cardioBox").classList.toggle("hidden", m!=="cardio");
    if (m !== "cardio") renderTrainBuilder(st);
  },
  addExerciseRow(name="",sets=3,reps=10,weight=0) { st.exerciseRows.push({name,sets,reps,weight}); renderTrainBuilder(st); },
  quickAddEx(name) { st.exerciseRows.push({name,sets:3,reps:10,weight:0}); renderTrainBuilder(st); },
  updateEx(i,k,v) { st.exerciseRows[i][k] = v; },
  removeExerciseRow(i) { st.exerciseRows.splice(i,1); renderTrainBuilder(st); },
  async logWorkout() {
    const valid = st.exerciseRows.map(e => ({ name:(e.name||"").trim(), sets:Number(e.sets)||0, reps:Number(e.reps)||0, weight:st.trainMode==="gym"?(Number(e.weight)||0):0 })).filter(e => e.name && e.sets>0 && e.reps>0);
    if (!valid.length) return showToast("⚠️ Add at least 1 exercise!");
    let sets = 0, vol = 0; const newPrs = [], prs = { ...(st.myProfile.prs || {}) };
    valid.forEach(e => {
      sets += e.sets; vol += e.sets * e.reps * e.weight;
      if (st.trainMode === "gym" && e.weight > 0) {
        const k = e.name.toLowerCase();
        if (!prs[k] || e.weight > prs[k]) { if (prs[k]) newPrs.push(`${e.name} ${e.weight}kg`); prs[k] = e.weight; }
      }
    });
    const extra = { prs, prsHit: (st.myProfile.prsHit||0)+newPrs.length, totalVolumeKg: (st.myProfile.totalVolumeKg||0)+Math.round(vol) };
    extra[st.trainMode === "gym" ? "gymCount" : "homeCount"] = (st.myProfile[st.trainMode==="gym"?"gymCount":"homeCount"] || 0) + 1;
    const xp = await applyWorkoutRewards(40 + sets*10 + Math.min(60, Math.floor(vol/150)) + newPrs.length*35, extra);
    await addDoc(collection(db, "workouts"), { uid:st.currentUser.uid, userName:st.myProfile.name, type:st.trainMode, exercises:valid, prs:newPrs, note:$("workoutNote").value.trim(), xpEarned:xp, cheers:[], comments:[], createdAt:serverTimestamp() });
    st.exerciseRows = [{name:"",sets:3,reps:10,weight:0}]; $("workoutNote").value = ""; renderTrainBuilder(st); app.switchTab("Feed");
  },
  async logCardio() {
    const activity = $("cardioType").value, dist = Number($("cardioDist").value)||0, mins = Number($("cardioMins").value)||0;
    if (dist <= 0 && mins <= 0) return showToast("⚠️ Enter distance or time!");
    const xp = await applyWorkoutRewards(Math.round(35 + dist*25 + mins*1.5), { cardioCount:(st.myProfile.cardioCount||0)+1, totalCardioKm:Number(((st.myProfile.totalCardioKm||0)+dist).toFixed(2)) });
    await addDoc(collection(db, "workouts"), { uid:st.currentUser.uid, userName:st.myProfile.name, type:"cardio", activity, distance:dist, duration:mins, note:$("cardioNote").value.trim(), xpEarned:xp, cheers:[], comments:[], createdAt:serverTimestamp() });
    $("cardioDist").value = ""; $("cardioMins").value = ""; $("cardioNote").value = ""; app.switchTab("Feed");
  },
  async addWater(ml) {
    const today = getTodayKey(), wk = getWeekKey(), fuel = getTodayFuel(st), next = Math.max(0, fuel.water + ml), goal = st.myProfile.waterGoal || 3000;
    const up = { fuelDate: today, waterToday: next, caloriesToday: fuel.calories, waterBonusClaimed: fuel.waterBonusClaimed };
    if (next >= goal && !fuel.waterBonusClaimed) {
      up.waterBonusClaimed = true; up.waterGoalsHit = (st.myProfile.waterGoalsHit||0)+1;
      up.xp = (st.myProfile.xp||0)+25; up.weeklyXp = (st.myProfile.weekKey===wk?(st.myProfile.weeklyXp||0):0)+25; up.weekKey = wk;
      showToast("💧 Hydration Goal Hit! +25 Bonus XP!");
    }
    await updateDoc(doc(db, "users", st.currentUser.uid), up);
  },
  async addCalories() { const v = Number($("calInput").value)||0; if (v>0) { $("calInput").value=""; await app.quickCal(v); } },
  async quickCal(v) {
    const fuel = getTodayFuel(st);
    await updateDoc(doc(db, "users", st.currentUser.uid), { fuelDate: getTodayKey(), waterToday: fuel.water, caloriesToday: fuel.calories + v, waterBonusClaimed: fuel.waterBonusClaimed });
    showToast(`🔥 +${v} kcal logged`);
  },
  async saveFuelGoals() {
    await updateDoc(doc(db, "users", st.currentUser.uid), { waterGoal: Number($("goalWater").value)||3000, calGoal: Number($("goalCal").value)||2200 });
    showToast("✅ Targets saved!");
  },
  async toggleCheer(id) {
    const p = st.feedPosts.find(x => x.id === id); if (!p) return;
    const has = (p.cheers || []).includes(st.currentUser.uid);
    await updateDoc(doc(db, "workouts", id), { cheers: has ? arrayRemove(st.currentUser.uid) : arrayUnion(st.currentUser.uid) });
    if (!has) await updateDoc(doc(db, "users", st.currentUser.uid), { cheersGiven: (st.myProfile.cheersGiven||0)+1 });
  },
  toggleComments(id) { st.openComments.has(id) ? st.openComments.delete(id) : st.openComments.add(id); renderFeed(st); },
  async addComment(id) {
    const inp = $("cmt_"+id), txt = inp.value.trim(); if (!txt) return; inp.value = "";
    await updateDoc(doc(db, "workouts", id), { comments: arrayUnion({ uid:st.currentUser.uid, name:st.myProfile.name, text:txt, at:Date.now() }) });
  },
  setRankMode(m) { st.rankMode = m; $("rankWeekly").classList.toggle("active", m==="weekly"); $("rankAll").classList.toggle("active", m==="alltime"); renderRanks(st); },
  toggleRoutineForm() { $("routineForm").classList.toggle("hidden"); if (!st.rtExRows.length) { st.rtExRows = [{name:"",sets:3,reps:10}]; renderRtFormRows(st); } },
  addRoutineExRow() { st.rtExRows.push({name:"",sets:3,reps:10}); renderRtFormRows(st); },
  updateRtEx(i,k,v) { st.rtExRows[i][k] = v; },
  removeRtEx(i) { st.rtExRows.splice(i,1); renderRtFormRows(st); },
  async saveRoutine() {
    const name = $("rtName").value.trim(), type = $("rtType").value, valid = st.rtExRows.filter(e=>e.name.trim()).map(e=>({name:e.name.trim(),sets:Number(e.sets)||3,reps:Number(e.reps)||10}));
    if (!name || !valid.length) return showToast("⚠️ Add routine name & exercise!");
    await addDoc(collection(db, "routines"), { uid:st.currentUser.uid, creatorName:st.myProfile.name, name, type, exercises:valid, createdAt:serverTimestamp() });
    $("rtName").value = ""; st.rtExRows = []; $("routineForm").classList.add("hidden"); showToast("📋 Routine shared!");
  },
  startRoutine(id) {
    const r = st.routines.find(x => x.id === id); if (!r) return;
    st.exerciseRows = r.exercises.map(e => ({name:e.name,sets:e.sets,reps:e.reps,weight:0}));
    app.setTrainMode(r.type || "gym"); app.switchTab("Train"); showToast(`⚡ Loaded "${r.name}"!`);
  },
  async deleteRoutine(id) { await deleteDoc(doc(db, "routines", id)); showToast("🗑️ Removed"); }
};
renderTrainBuilder(st);
