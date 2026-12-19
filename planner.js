import { $, esc, db, collection, addDoc, serverTimestamp, showToast } from "./helpers.js";

let lastPlan = null, lastType = "gym";

const GYM_DAY = {
  "Chest & Triceps": ["Barbell Bench Press", "Incline Dumbbell Press", "Dumbbell Flyes", "Cable Crossover", "Triceps Pushdown", "Overhead Triceps Extension"],
  "Back & Biceps": ["Wide-Grip Lat Pulldown", "Seated Cable Rows", "Bent Over Barbell Row", "Straight-Arm Pulldown", "Barbell Curl", "Hammer Curls"],
  "Legs": ["Barbell Squat", "Leg Press", "Romanian Deadlift", "Leg Extensions", "Seated Leg Curl", "Standing Calf Raises"],
  "Shoulders & Abs": ["Dumbbell Shoulder Press", "Side Lateral Raise", "Front Dumbbell Raise", "Reverse Flyes", "Plank", "Crunches"],
  "Push": ["Barbell Bench Press", "Incline Dumbbell Press", "Overhead Press", "Side Lateral Raise", "Cable Crossover", "Triceps Pushdown"],
  "Pull": ["Wide-Grip Lat Pulldown", "Bent Over Barbell Row", "Seated Cable Rows", "Face Pull", "Barbell Curl", "Hammer Curls"],
  "Upper Body": ["Barbell Bench Press", "Bent Over Barbell Row", "Dumbbell Shoulder Press", "Wide-Grip Lat Pulldown", "Barbell Curl", "Triceps Pushdown"],
  "Lower Body": ["Barbell Squat", "Romanian Deadlift", "Leg Press", "Leg Extensions", "Seated Leg Curl", "Standing Calf Raises"],
  "Full Body A": ["Barbell Squat", "Barbell Bench Press", "Wide-Grip Lat Pulldown", "Dumbbell Shoulder Press", "Barbell Curl", "Plank"],
  "Full Body B": ["Leg Press", "Incline Dumbbell Press", "Seated Cable Rows", "Side Lateral Raise", "Triceps Pushdown", "Crunches"],
  "Full Body C": ["Romanian Deadlift", "Dumbbell Bench Press", "Bent Over Barbell Row", "Overhead Press", "Hammer Curls", "Standing Calf Raises"],
  "Weak Points & Core": ["Incline Dumbbell Press", "Pullups", "Side Lateral Raise", "Barbell Curl", "Triceps Pushdown", "Hanging Leg Raise"]
};

const HOME_DAY = {
  "Chest & Triceps": ["Pushups", "Incline Pushups", "Decline Push-Ups", "Wide-Grip Pushups", "Diamond Pushups", "Bench Dips"],
  "Back & Biceps": ["Pullups", "Superman", "Inverted Row", "Reverse Snow Angels", "Plank", "Bicycle Crunches"],
  "Legs": ["Bodyweight Squat", "Walking Lunges", "Glute Bridge", "Jump Squats", "Wall Sit", "Calf Raises"],
  "Shoulders & Abs": ["Pike Pushups", "Arm Circles", "Plank", "Mountain Climbers", "Russian Twist", "Leg Raises"],
  "Push": ["Pushups", "Decline Push-Ups", "Pike Pushups", "Diamond Pushups", "Bench Dips", "Plank"],
  "Pull": ["Pullups", "Superman", "Reverse Snow Angels", "Plank", "Mountain Climbers", "Bicycle Crunches"],
  "Upper Body": ["Pushups", "Pullups", "Pike Pushups", "Diamond Pushups", "Bench Dips", "Superman"],
  "Lower Body": ["Bodyweight Squat", "Walking Lunges", "Glute Bridge", "Step-Up", "Wall Sit", "Calf Raises"],
  "Full Body A": ["Bodyweight Squat", "Pushups", "Superman", "Mountain Climbers", "Plank", "Jumping Jacks"],
  "Full Body B": ["Walking Lunges", "Incline Pushups", "Glute Bridge", "High Knees", "Bicycle Crunches", "Burpees"],
  "Full Body C": ["Jump Squats", "Decline Push-Ups", "Pike Pushups", "Calf Raises", "Russian Twist", "Plank"],
  "Weak Points & Core": ["Burpees", "Pushups", "Mountain Climbers", "Bicycle Crunches", "Leg Raises", "Plank"]
};

const SCHED = {
  3: [["Monday","Full Body A"],["Tuesday","REST"],["Wednesday","Full Body B"],["Thursday","REST"],["Friday","Full Body C"],["Saturday","REST"],["Sunday","REST"]],
  4: [["Monday","Upper Body"],["Tuesday","Lower Body"],["Wednesday","REST"],["Thursday","Upper Body"],["Friday","Lower Body"],["Saturday","REST"],["Sunday","REST"]],
  5: [["Monday","Chest & Triceps"],["Tuesday","Back & Biceps"],["Wednesday","REST"],["Thursday","Legs"],["Friday","Shoulders & Abs"],["Saturday","Weak Points & Core"],["Sunday","REST"]],
  6: [["Monday","Push"],["Tuesday","Pull"],["Wednesday","Legs"],["Thursday","Push"],["Friday","Pull"],["Saturday","Legs"],["Sunday","REST"]]
};

export function openCoachModal() {
  $("coachModalBody").innerHTML = `
    <div class="card-title"><span>🧠 Smart Weekly Plan Coach</span><button class="btn btn-ghost btn-sm" onclick="app.closeCoach()">✕</button></div>
    <div class="muted" style="margin-bottom:10px;">Answer 4 quick questions to build your full Monday–Sunday workout chart!</div>
    <label class="muted">1. Your Experience Level</label>
    <select id="qLevel"><option value="beginner">Beginner (New / < 6 months)</option><option value="intermediate">Intermediate (6–18 months)</option><option value="pro">Pro (1.5+ years)</option></select>
    <label class="muted">2. Your Main Goal</label>
    <select id="qGoal"><option value="muscle">💪 Build Muscle</option><option value="fatloss">🔥 Fat Loss & Lean</option><option value="strength">🏋️ Max Strength</option><option value="fitness">⚡ General Fitness</option></select>
    <label class="muted">3. Where Do You Train?</label>
    <select id="qEquip"><option value="gym">🏋️ Gym (Weights & Machines)</option><option value="home">🏠 Home (No Equipment)</option></select>
    <label class="muted">4. Workout Days Per Week</label>
    <select id="qDays"><option value="3">3 Days / week (4 Rest Days)</option><option value="4">4 Days / week (3 Rest Days)</option><option value="5" selected>5 Days / week (2 Rest Days)</option><option value="6">6 Days / week (1 Rest Day)</option></select>
    <button class="btn btn-primary" onclick="app.generateCoachPlan()">✨ Build My Full Week Chart</button>`;
  $("coachModal").classList.remove("hidden");
}

export function closeCoachModal() { $("coachModal").classList.add("hidden"); }

export function generateCoachPlan() {
  const level = $("qLevel").value, goal = $("qGoal").value, equip = $("qEquip").value, days = Number($("qDays").value) || 5;
  lastType = equip;
  const bank = equip === "home" ? HOME_DAY : GYM_DAY;
  const exCount = level === "beginner" ? 5 : 6;
  const sets = level === "pro" ? 4 : 3;
  const reps = equip === "home"
    ? (goal === "fatloss" ? 15 : level === "pro" ? 15 : 12)
    : (goal === "strength" ? 6 : goal === "fatloss" ? 15 : goal === "fitness" ? 12 : 10);

  const week = SCHED[days].map(([day, focus]) => {
    if (focus === "REST") return { day, focus: "REST", exercises: [] };
    const list = (bank[focus] || bank["Full Body A"]).slice(0, exCount).map((name, i) => ({
      name,
      sets: (level === "intermediate" && i < 2) ? 4 : sets,
      reps: /plank|wall sit/i.test(name) ? 45 : (goal === "strength" && i > 2 ? 10 : reps)
    }));
    return { day, focus, exercises: list };
  });
  lastPlan = { level, goal, equip, days, week };

  const cards = week.map(d => d.focus === "REST"
    ? `<div class="card" style="background:rgba(250,204,21,0.1);border-color:#facc15;padding:10px;margin-bottom:8px;"><b>🟡 ${d.day} — Rest & Recovery</b><div class="muted">Drink 3L water, stretch 10 min, sleep 7–8h.</div></div>`
    : `<div class="card" style="background:var(--card2);padding:10px;margin-bottom:8px;"><div style="font-weight:800;color:#38bdf8;margin-bottom:4px;">📅 ${d.day} — ${esc(d.focus)}</div>${d.exercises.map(e => `<div class="ex-line" style="display:flex;justify-content:space-between;align-items:center;"><span>• <b>${esc(e.name)}</b>: ${e.sets}×${e.reps}${/plank|wall sit/i.test(e.name)?"s":""}</span><button class="btn btn-ghost btn-sm" style="padding:3px 7px;font-size:10px;" onclick="app.quickExGuide('${esc(e.name)}')">▶</button></div>`).join("")}</div>`
  ).join("");

  $("coachModalBody").innerHTML = `
    <div class="card-title"><span>📋 Your ${days}-Day ${esc(equip.toUpperCase())} Plan</span><button class="btn btn-ghost btn-sm" onclick="app.closeCoach()">✕</button></div>
    <div class="chip-wrap"><span class="tag tag-gym">${esc(level)}</span><span class="tag tag-home">${esc(goal)}</span><span class="tag tag-cardio">${sets} sets • ${exCount} ex/day</span></div>
    <div style="margin:8px 0;">${cards}</div>
    <button class="btn btn-primary" style="margin-bottom:8px;" onclick="app.saveCoachWeek()">💾 Save Full Week to Personal Plans</button>
    <button class="btn btn-ghost" onclick="app.openCoach()">↩ Retake Questions</button>`;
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
  showToast("🎉 Full week saved to Personal Plans!");
}
export const PLANNER_READY = true;
