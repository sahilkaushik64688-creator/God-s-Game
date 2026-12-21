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
export function getRankTier(level = 1) {
  if (level >= 15) return { name: "God Rank", icon: "👑", cls: "tier-god" };
  if (level >= 10) return { name: "Diamond", icon: "💎", cls: "tier-diamond" };
  if (level >= 6) return { name: "Gold", icon: "🥇", cls: "tier-gold" };
  if (level >= 3) return { name: "Silver", icon: "🥈", cls: "tier-silver" };
  return { name: "Bronze", icon: "🥉", cls: "tier-bronze" };
}
export function getBadges(u) {
  const tot = (u?.gymCount || 0) + (u?.homeCount || 0) + (u?.cardioCount || 0);
  const vol = u?.totalVolumeKg || 0, km = u?.totalCardioKm || 0;
  const st = u?.bestStreak || 0, prs = u?.prsHit || 0, wat = u?.waterGoalsHit || 0;
  return [
    { ico: "⚔️", name: "First Blood", desc: "1+ Workout", ok: tot >= 1 },
    { ico: "💯", name: "Iron Habit", desc: "25+ Workouts", ok: tot >= 25 },
    { ico: "🦾", name: "10-Ton Lifter", desc: "10,000+ kg", ok: vol >= 10000 },
    { ico: "🏆", name: "PR Hunter", desc: "5+ PRs", ok: prs >= 5 },
    { ico: "🔥", name: "7-Day Demon", desc: "7d Streak", ok: st >= 7 },
    { ico: "👑", name: "Unstoppable", desc: "30d Streak", ok: st >= 30 },
    { ico: "🏃", name: "Road Warrior", desc: "25+ km Run", ok: km >= 25 },
    { ico: "💧", name: "Hydro Master", desc: "5+ Water Goals", ok: wat >= 5 }
  ];
}
export function avatarHtml(u, size = 36) {
  const tier = getRankTier(getLevelInfo(u?.xp || 0).level).cls;
  const inner = u?.dp ? `<img src="${u.dp}" alt="" />` : esc((u?.name || "?")[0].toUpperCase());
  return `<div class="avatar ${tier}" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.42)}px;">${inner}</div>`;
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
export function compressImage(file, maxPx = 720, quality = 0.65) {
  return new Promise((resolve, reject) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let w = img.width, h = img.height;
      if (w > h && w > maxPx) { h = Math.round(h * maxPx / w); w = maxPx; }
      else if (h >= w && h > maxPx) { w = Math.round(w * maxPx / h); h = maxPx; }
      const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
      cv.getContext("2d").drawImage(img, 0, 0, w, h);
      resolve(cv.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => reject(new Error("Image error"));
    img.src = url;
  });
}
export function playFanfare() {
  try {
    navigator.vibrate?.([80, 40, 140]);
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.14, ctx.currentTime + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.09 + 0.35);
      o.connect(g); g.connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.09); o.stop(ctx.currentTime + i * 0.09 + 0.36);
    });
  } catch {}
}
export function showCelebration(icon, title, sub) {
  playFanfare();
  $("celebModalBody").innerHTML = `<div class="celeb-ico">${icon}</div><h2 style="margin:4px 0;color:#38bdf8;">${esc(title)}</h2><p style="color:#dbe2f0;font-size:14px;margin:8px 0 16px;">${sub}</p><button class="btn btn-primary" onclick="app.closeCeleb()">Claim Glory ⚡</button>`;
  $("celebModal").classList.remove("hidden");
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
export function formatEx(e, isGym) {
  if (Array.isArray(e.setsList) && e.setsList.length) {
    return e.setsList.map((s, i) => `S${i + 1}: ${s.reps}${isGym && s.weight > 0 ? `×${s.weight}kg` : " reps"}`).join(" | ");
  }
  return `${e.sets} × ${e.reps}${isGym && e.weight > 0 ? ` @ ${e.weight}kg` : ""}`;
}
export function formatTime(ts) {
  return ts?.toDate ? ts.toDate().toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "Just now";
}
export const READY = true;
