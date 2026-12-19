import { $, esc, db, collection, addDoc, serverTimestamp, showToast } from "./helpers.js";

let lastPlan = null, lastType = "gym";

const BANK_GYM = {
  Chest: ["Barbell Bench Press", "Incline Dumbbell Press", "Dumbbell Flyes", "Cable Crossover", "Decline Dumbbell Press", "Chest Dip"],
  Back: ["Pullups", "Wide-Grip Lat Pulldown", "Seated Cable Rows", "Bent Over Barbell Row", "Straight-Arm Pulldown", "Back Extension"],
  Legs: ["Barbell Squat", "Leg Press", "Romanian Deadlift", "Leg Extensions", "Seated Leg Curl", "Standing Calf Raises"],
  Shoulders: ["Overhead Press", "Dumbbell Shoulder Press", "Side Lateral Raise", "Front Dumbbell Raise", "Rear Delt Flyes", "Barbell Shrug"],
  Arms: ["Barbell Curl", "Incline Dumbbell Curl", "Hammer Curls", "Triceps Pushdown", "Skull Crushers", "Overhead Triceps Extension"],
  Abs: ["Plank", "Hanging Leg Raise", "Crunches", "Russian Twist", "Bicycle Crunches", "Mountain Climbers"]
};

const BANK_DB = {
  Chest: ["Dumbbell Bench Press", "Incline Dumbbell Press", "Dumbbell Flyes", "Pushups", "Dumbbell Pullover", "Decline Push-Ups"],
  Back: ["One-Arm Dumbbell Row", "Bent Over Dumbbell Row", "Dumbbell Shrug", "Superman", "Inverted Row", "Reverse Flyes"],
  Legs: ["Goblet Squat", "Dumbbell Romanian Deadlift", "Walking Lunges", "Bulgarian Split Squat", "Glute Bridge", "Dumbbell Calf Raise"],
  Shoulders: ["Dumbbell Shoulder Press", "Side Lateral Raise", "Front Dumbbell Raise", "Rear Delt Flyes", "Arnold Dumbbell Press", "Dumbbell Shrug"],
  Arms: ["Dumbbell Bicep Curl", "Hammer Curls", "Concentration Curls", "Overhead Triceps Extension", "Tricep Dumbbell Kickback", "Bench Dips"],
  Abs: ["Plank", "Russian Twist", "Crunches", "Bicycle Crunches", "Leg Raises", "Mountain Climbers"]
};

const BANK_HOME = {
  Chest: ["Pushups", "Incline Pushups", "Decline Push-Ups", "Wide-Grip Pushups", "Diamond Pushups", "Archer Pushups"],
  Back: ["Pullups", "Superman", "Inverted Row", "Reverse Snow Angels", "Bird Dog", "Prone Cobra"],
  Legs: ["Bodyweight Squat", "Walking Lunges", "Bulgarian Split Squat", "Glute Bridge", "Wall Sit", "Calf Raises"],
  Shoulders: ["Pike Pushups", "Arm Circles", "Handstand Hold", "Wall Walk", "Plank to Down Dog", "Pseudo Planche Pushup"],
  Arms: ["Diamond Pushups", "Bench Dips", "Chin-Ups", "Close-Grip Pushups", "Isometric Curl Hold", "Plank Up-Down"],
  Abs: ["Plank", "Bicycle Crunches", "Leg Raises", "Russian Twist", "Mountain Climbers", "Hollow Body Hold"]
};

const BONUS = {
  Chest: "Cable Crossover", Back: "Wide-Grip Lat Pulldown", Legs: "Standing Calf Raises",
  Shoulders: "Side Lateral Raise", Arms: "Hammer Curls", Abs: "Plank"
};

const SAFE_SWAP = {
  knee: { "Barbell Squat": "Glute Bridge", "Goblet Squat": "Glute Bridge", "Bodyweight Squat": "Glute Bridge", "Walking Lunges": "Romanian Deadlift", "Bulgarian Split Squat": "Glute Bridge", "Leg Press": "Seated Leg Curl", "Leg Extensions": "Standing Calf Raises", "Jump Squats": "Glute Bridge" },
  back: { "Romanian Deadlift": "Seated Leg Curl", "Dumbbell Romanian Deadlift": "Glute Bridge", "Bent Over Barbell Row": "Seated Cable Rows", "Bent Over Dumbbell Row": "One-Arm Dumbbell Row", "Barbell Squat": "Leg Press", "Back Extension": "Plank" },
  shoulder: { "Overhead Press": "Side Lateral Raise", "Dumbbell Shoulder Press": "Rear Delt Flyes", "Arnold Dumbbell Press": "Side Lateral Raise", "Decline Push-Ups": "Incline Pushups", "Bench Dips": "Triceps Pushdown", "Chest Dip": "Cable Crossover", "Barbell Bench Press": "Dumbbell Bench Press", "Handstand Hold": "Plank" }
};

function buildTemplates(days, parts) {
  const names = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
  let seq = [];
  if (parts === 1) {
    if (days === 3) seq = [["Chest"],["REST"],["Back"],["REST"],["Legs"],["REST"],["REST"]];
    else if (days === 4) seq = [["Chest"],["Back"],["REST"],["Legs"],["Shoulders"],["REST"],["REST"]];
    else if (days === 5) seq = [["Chest"],["Back"],["Legs"],["Shoulders"],["Arms"],["REST"],["REST"]];
    else seq = [["Chest"],["Back"],["Legs"],["Shoulders"],["Arms"],["Abs"],["REST"]];
  } else if (parts === 2) {
    if (days === 3) seq = [["Chest","Arms"],["REST"],["Back","Shoulders"],["REST"],["Legs","Abs"],["REST"],["REST"]];
    else if (days === 4) seq = [["Chest","Arms"],["Back","Abs"],["REST"],["Legs","Shoulders"],["Chest","Back"],["REST"],["REST"]];
    else if (days === 5) seq = [["Chest","Arms"],["Back","Abs"],["REST"],["Legs","Shoulders"],["Chest","Back"],["Shoulders","Arms"],["REST"]];
    else seq = [["Chest","Arms"],["Back","Shoulders"],["Legs","Abs"],["Chest","Back"],["Shoulders","Arms"],["Legs","Abs"],["REST"]];
  } else {
    if (days === 3) seq = [["Chest","Back","Legs"],["REST"],["Shoulders","Arms","Abs"],["REST"],["Chest","Back","Legs"],["REST"],["REST"]];
    else if (days === 4) seq = [["Chest","Shoulders","Arms"],["Legs","Back","Abs"],["REST"],["Chest","Back","Shoulders"],["Legs","Arms","Abs"],["REST"],["REST"]];
    else if (days === 5) seq = [["Chest","Shoulders","Arms"],["Back","Legs","Abs"],["REST"],["Chest","Back","Legs"],["Shoulders","Arms","Abs"],["Chest","Back","Legs"],["REST"]];
    else seq = [["Chest","Shoulders","Arms"],["Back","Arms","Abs"],["Legs","Shoulders","Abs"],["Chest","Shoulders","Arms"],["Back","Arms","Abs"],["Legs","Shoulders","Abs"],["REST"]];
  }
  return names.map((day, i) => ({ day, muscles: seq[i] }));
}

export function openCoachModal() {
  $("coachModalBody").innerHTML = `
    <div class="card-title"><span>🧠 Advanced Plan Quiz</span><button class="btn btn-ghost btn-sm" onclick="app.closeCoach()">✕</button></div>
    <div class="muted" style="margin-bottom:8px;">Answer these questions so we can build a specialized weekly plan just for you!</div>
    <div class="row">
      <div><label class="muted">1. Level</label><select id="qLevel"><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="pro">Pro</option></select></div>
      <div><label class="muted">2. Goal</label><select id="qGoal"><option value="muscle">💪 Muscle</option><option value="fatloss">🔥 Fat Loss</option><option value="strength">🏋️ Strength</option><option value="fitness">⚡ Fitness</option></select></div>
    </div>
    <div class="row">
      <div><label class="muted">3. Equipment</label><select id="qEquip"><option value="gym">🏋️ Full Gym</option><option value="dumbbells">🏋️ Dumbbells</option><option value="home">🏠 No Equip</option></select></div>
      <div><label class="muted">4. Days / Week</label><select id="qDays"><option value="3">3 Days</option><option value="4">4 Days</option><option value="5" selected>5 Days</option><option value="6">6 Days</option></select></div>
    </div>
    <div class="row">
      <div><label class="muted">5. Parts / Day</label><select id="qParts"><option value="1">1 Part (Focus)</option><option value="2" selected>2 Parts (Combo)</option><option value="3">3+ / Full Body</option></select></div>
      <div><label class="muted">6. Session Time</label><select id="qTime"><option value="4">30–40 min</option><option value="5" selected>45–60 min</option><option value="7">60–90 min</option></select></div>
    </div>
    <div class="row">
      <div><label class="muted">7. Focus Muscle</label><select id="qFocus"><option value="none">Balanced</option><option value="Chest">Chest</option><option value="Back">Back</option><option value="Legs">Legs</option><option value="Shoulders">Shoulders</option><option value="Arms">Arms</option><option value="Abs">Abs</option></select></div>
      <div><label class="muted">8. Pain / Injury</label><select id="qInjury"><option value="none">None</option><option value="knee">Knee</option><option value="back">Lower Back</option><option value="shoulder">Shoulder</option></select></div>
    </div>
    <label class="muted">9. Cardio Finisher</label>
    <select id="qCardio"><option value="none">No Cardio</option><option value="light">🚶 Light (10m Walk / Cycle)</option><option value="hiit">🔥 HIIT (10m Fast Burn)</option></select>
    <button class="btn btn-primary" onclick="app.generateCoachPlan()">✨ Build My Specialized Plan</button>`;
  $("coachModal").classList.remove("hidden");
}

export function closeCoachModal() { $("coachModal").classList.add("hidden"); }

export function generateCoachPlan() {
  const level = $("qLevel").value, goal = $("qGoal").value, equip = $("qEquip").value;
  const days = Number($("qDays").value) || 5, parts = Number($("qParts").value) || 2;
  const exCount = Number($("qTime").value) || 5, focus = $("qFocus").value, injury = $("qInjury").value, cardio = $("qCardio").value;
  lastType = equip === "home" ? "home" : "gym";
  const bank = equip === "home" ? BANK_HOME : equip === "dumbbells" ? BANK_DB : BANK_GYM;
  const sets = level === "pro" ? 4 : level === "intermediate" ? 3 : 3;
  const reps = equip === "home" ? (goal === "fatloss" ? 15 : level === "pro" ? 15 : 12) : (goal === "strength" ? 6 : goal === "fatloss" ? 15 : goal === "fitness" ? 12 : 10);
  const swaps = SAFE_SWAP[injury] || {};
  let swapCnt = 0;

  const week = buildTemplates(days, parts).map(({ day, muscles }) => {
    if (muscles[0] === "REST") return { day, focus: "REST", exercises: [] };
    let picked = [];
    const perM = Math.max(1, Math.ceil(exCount / muscles.length));
    muscles.forEach(m => picked.push(...(bank[m] || []).slice(0, perM)));
    picked = [...new Set(picked)].slice(0, exCount);
    if (focus !== "none" && !muscles.includes(focus)) {
      const b = equip === "home" ? (BANK_HOME[focus]?.[0]) : (BONUS[focus] || bank[focus]?.[0]);
      if (b && !picked.includes(b)) picked.push(b);
    }
    picked = picked.map(n => { if (swaps[n]) { swapCnt++; return swaps[n]; } return n; });
    picked = [...new Set(picked)];
    const ex = picked.map((name, i) => ({
      name,
      sets: (level === "intermediate" && i < 2) ? 4 : sets,
      reps: /plank|wall sit|hold/i.test(name) ? 45 : (goal === "strength" && i > 1 ? 10 : reps)
    }));
    if (cardio === "light") ex.push({ name: "Brisk Walk / Cycling (min)", sets: 1, reps: 10 });
    if (cardio === "hiit") ex.push({ name: "HIIT Burpees / Sprints (min)", sets: 1, reps: 10 });
    return { day, focus: muscles.join(" & "), exercises: ex };
  });

  lastPlan = { level, goal, equip, days, parts, week };
  const notes = [
    `${parts === 3 ? "3+" : parts} part/day`, `${days}d/wk`, focus !== "none" ? `Focus: ${focus}` : "Balanced",
    injury !== "none" ? `🛡️ ${injury}-safe (${swapCnt} swaps)` : "", cardio !== "none" ? `Cardio: ${cardio}` : ""
  ].filter(Boolean).join(" • ");

  const cards = week.map(d => d.focus === "REST"
    ? `<div class="card" style="background:rgba(250,204,21,0.1);border-color:#facc15;padding:9px;margin-bottom:7px;"><b>🟡 ${d.day} — Rest & Recovery</b><div class="muted">Hydrate 3L, stretch 10 min, sleep 7–8h.</div></div>`
    : `<div class="card" style="background:var(--card2);padding:9px;margin-bottom:7px;"><div style="font-weight:800;color:#38bdf8;margin-bottom:4px;">📅 ${d.day} — ${esc(d.focus)}</div>${d.exercises.map(e => `<div class="ex-line" style="display:flex;justify-content:space-between;align-items:center;"><span>• <b>${esc(e.name)}</b>: ${e.sets}×${e.reps}${/plank|wall sit|hold/i.test(e.name)?"s":""}</span><button class="btn btn-ghost btn-sm" style="padding:3px 7px;font-size:10px;" onclick="app.quickExGuide('${esc(e.name)}')">▶</button></div>`).join("")}</div>`
  ).join("");

  $("coachModalBody").innerHTML = `
    <div class="card-title"><span>📋 Your Custom ${days}-Day Plan</span><button class="btn btn-ghost btn-sm" onclick="app.closeCoach()">✕</button></div>
    <div style="font-size:11px;color:#67e8f9;background:rgba(56,189,248,0.12);border:1px solid rgba(56,189,248,0.35);border-radius:10px;padding:7px 10px;margin-bottom:8px;">✨ <b>Why this fits you:</b> ${esc(notes)}</div>
    <div style="margin:6px 0;">${cards}</div>
    <button class="btn btn-primary" style="margin-bottom:8px;" onclick="app.saveCoachWeek()">💾 Save Full Week to Personal Plans</button>
    <button class="btn btn-ghost" onclick="app.openCoach()">↩ Change Answers</button>`;
}

export async function saveCoachWeek(st) {
  if (!lastPlan || !st.currentUser) return;
  showToast("⏳ Saving your week...");
  for (const d of lastPlan.week) {
    if (d.focus === "REST") continue;
    await addDoc(collection(db, "routines"), {
      uid: st.currentUser.uid, creatorName: st.myProfile.name,
      name: `${d.day} — ${d.focus}`, type: lastType, scope: "personal",
      dayName: d.day, exercises: d.exercises, createdAt: serverTimestamp()
    });
  }
  closeCoachModal();
  window.app.setPlanScope("personal");
  window.app.switchTab("Routines");
  showToast("🎉 Custom week saved to Personal Plans!");
}
export const PLANNER_READY = true;
