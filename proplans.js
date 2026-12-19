import { $, esc, db, collection, addDoc, serverTimestamp, showToast } from "./helpers.js";

const PRO_PLANS = [
  {
    id: "fullbody3", name: "Full Body Foundation", diff: "easy", diffLbl: "🟢 Easy",
    level: "Beginner", days: 3, type: "gym", desc: "Classic coaching split to learn form & build full-body strength.",
    week: [
      { day: "Monday", focus: "Full Body A", ex: [["Barbell Squat",3,10],["Barbell Bench Press",3,10],["Wide-Grip Lat Pulldown",3,12],["Dumbbell Shoulder Press",3,10],["Barbell Curl",3,12],["Plank",3,45]] },
      { day: "Tuesday", focus: "REST" },
      { day: "Wednesday", focus: "Full Body B", ex: [["Leg Press",3,12],["Incline Dumbbell Press",3,10],["Seated Cable Rows",3,12],["Side Lateral Raise",3,12],["Triceps Pushdown",3,12],["Crunches",3,15]] },
      { day: "Thursday", focus: "REST" },
      { day: "Friday", focus: "Full Body C", ex: [["Romanian Deadlift",3,10],["Dumbbell Bench Press",3,10],["Bent Over Barbell Row",3,10],["Overhead Press",3,10],["Hammer Curls",3,12],["Standing Calf Raises",3,15]] },
      { day: "Saturday", focus: "REST" }, { day: "Sunday", focus: "REST" }
    ]
  },
  {
    id: "home4", name: "Home Starter Circuit", diff: "easy", diffLbl: "🟢 Easy",
    level: "Beginner", days: 4, type: "home", desc: "Zero-equipment home split for stamina, tone & fat burn.",
    week: [
      { day: "Monday", focus: "Upper Push", ex: [["Pushups",3,10],["Incline Pushups",3,12],["Pike Pushups",3,8],["Bench Dips",3,10],["Plank",3,40]] },
      { day: "Tuesday", focus: "Legs & Core", ex: [["Bodyweight Squat",3,15],["Walking Lunges",3,12],["Glute Bridge",3,15],["Calf Raises",3,20],["Bicycle Crunches",3,16]] },
      { day: "Wednesday", focus: "REST" },
      { day: "Thursday", focus: "Back & Burn", ex: [["Superman",3,15],["Reverse Snow Angels",3,12],["Mountain Climbers",3,20],["Jumping Jacks",3,30],["Plank",3,45]] },
      { day: "Friday", focus: "Full Body", ex: [["Bodyweight Squat",3,15],["Pushups",3,10],["Walking Lunges",3,12],["Burpees",3,8],["Leg Raises",3,12]] },
      { day: "Saturday", focus: "REST" }, { day: "Sunday", focus: "REST" }
    ]
  },
  {
    id: "ul4", name: "Upper / Lower Power", diff: "medium", diffLbl: "🟡 Medium",
    level: "Intermediate", days: 4, type: "gym", desc: "Hits every muscle 2x/week — great balance of strength & size.",
    week: [
      { day: "Monday", focus: "Upper A", ex: [["Barbell Bench Press",4,8],["Bent Over Barbell Row",4,8],["Overhead Press",3,10],["Wide-Grip Lat Pulldown",3,12],["Barbell Curl",3,12],["Triceps Pushdown",3,12]] },
      { day: "Tuesday", focus: "Lower A", ex: [["Barbell Squat",4,8],["Romanian Deadlift",3,10],["Leg Press",3,12],["Leg Extensions",3,12],["Seated Leg Curl",3,12],["Standing Calf Raises",4,15]] },
      { day: "Wednesday", focus: "REST" },
      { day: "Thursday", focus: "Upper B", ex: [["Incline Dumbbell Press",4,10],["Seated Cable Rows",4,10],["Dumbbell Shoulder Press",3,10],["Side Lateral Raise",3,15],["Hammer Curls",3,12],["Overhead Triceps Extension",3,12]] },
      { day: "Friday", focus: "Lower B", ex: [["Leg Press",4,10],["Barbell Squat",3,10],["Walking Lunges",3,12],["Seated Leg Curl",3,12],["Standing Calf Raises",4,15],["Plank",3,60]] },
      { day: "Saturday", focus: "REST" }, { day: "Sunday", focus: "REST" }
    ]
  },
  {
    id: "bro5", name: "5-Day Classic Split", diff: "medium", diffLbl: "🟡 Medium",
    level: "Intermediate", days: 5, type: "gym", desc: "Iconic 1-muscle-per-day bodybuilding routine with high focus.",
    week: [
      { day: "Monday", focus: "Chest", ex: [["Barbell Bench Press",4,8],["Incline Dumbbell Press",4,10],["Dumbbell Flyes",3,12],["Cable Crossover",3,15],["Decline Dumbbell Press",3,10],["Pushups",3,15]] },
      { day: "Tuesday", focus: "Back", ex: [["Pullups",3,10],["Wide-Grip Lat Pulldown",4,10],["Bent Over Barbell Row",4,8],["Seated Cable Rows",3,12],["Straight-Arm Pulldown",3,12],["Back Extension",3,15]] },
      { day: "Wednesday", focus: "Legs", ex: [["Barbell Squat",4,8],["Leg Press",4,12],["Romanian Deadlift",3,10],["Leg Extensions",3,12],["Seated Leg Curl",3,12],["Standing Calf Raises",4,15]] },
      { day: "Thursday", focus: "Shoulders & Abs", ex: [["Overhead Press",4,8],["Dumbbell Shoulder Press",3,10],["Side Lateral Raise",4,15],["Rear Delt Flyes",3,15],["Barbell Shrug",3,12],["Hanging Leg Raise",3,15]] },
      { day: "Friday", focus: "Arms (Bi & Tri)", ex: [["Barbell Curl",4,10],["Hammer Curls",3,12],["Concentration Curls",3,12],["Triceps Pushdown",4,12],["Skull Crushers",3,10],["Overhead Triceps Extension",3,12]] },
      { day: "Saturday", focus: "REST" }, { day: "Sunday", focus: "REST" }
    ]
  },
  {
    id: "ppl6", name: "Push / Pull / Legs (PPL)", diff: "hard", diffLbl: "🔴 Hard",
    level: "Pro", days: 6, type: "gym", desc: "Gold-standard 6-day high-volume hypertrophy split.",
    week: [
      { day: "Monday", focus: "Push A", ex: [["Barbell Bench Press",4,8],["Incline Dumbbell Press",4,10],["Overhead Press",3,8],["Side Lateral Raise",4,15],["Cable Crossover",3,12],["Triceps Pushdown",4,12]] },
      { day: "Tuesday", focus: "Pull A", ex: [["Pullups",4,10],["Bent Over Barbell Row",4,8],["Wide-Grip Lat Pulldown",3,12],["Face Pull",3,15],["Barbell Curl",4,10],["Hammer Curls",3,12]] },
      { day: "Wednesday", focus: "Legs A", ex: [["Barbell Squat",4,8],["Romanian Deadlift",4,10],["Leg Press",3,12],["Leg Extensions",3,12],["Seated Leg Curl",3,12],["Standing Calf Raises",4,15]] },
      { day: "Thursday", focus: "Push B", ex: [["Incline Dumbbell Press",4,10],["Dumbbell Bench Press",4,10],["Dumbbell Shoulder Press",3,10],["Side Lateral Raise",4,15],["Skull Crushers",3,10],["Overhead Triceps Extension",3,12]] },
      { day: "Friday", focus: "Pull B", ex: [["Seated Cable Rows",4,10],["Wide-Grip Lat Pulldown",4,10],["Straight-Arm Pulldown",3,12],["Rear Delt Flyes",3,15],["Incline Dumbbell Curl",4,12],["Barbell Curl",3,10]] },
      { day: "Saturday", focus: "Legs B & Abs", ex: [["Leg Press",4,12],["Barbell Squat",3,10],["Walking Lunges",3,12],["Seated Leg Curl",3,12],["Standing Calf Raises",4,15],["Hanging Leg Raise",3,15]] },
      { day: "Sunday", focus: "REST" }
    ]
  },
  {
    id: "arnold6", name: "Arnold Classic Split", diff: "hard", diffLbl: "🔴 Hard",
    level: "Pro", days: 6, type: "gym", desc: "Golden-era split: Chest/Back, Shoulders/Arms, Legs — 2x/week.",
    week: [
      { day: "Monday", focus: "Chest & Back", ex: [["Barbell Bench Press",4,8],["Pullups",4,10],["Incline Dumbbell Press",4,10],["Bent Over Barbell Row",4,8],["Dumbbell Flyes",3,12],["Seated Cable Rows",3,12]] },
      { day: "Tuesday", focus: "Shoulders & Arms", ex: [["Overhead Press",4,8],["Side Lateral Raise",4,15],["Barbell Curl",4,10],["Skull Crushers",4,10],["Hammer Curls",3,12],["Triceps Pushdown",3,12]] },
      { day: "Wednesday", focus: "Legs & Abs", ex: [["Barbell Squat",4,8],["Romanian Deadlift",4,10],["Leg Press",3,12],["Leg Extensions",3,12],["Seated Leg Curl",3,12],["Crunches",4,20]] },
      { day: "Thursday", focus: "Chest & Back", ex: [["Incline Dumbbell Press",4,10],["Wide-Grip Lat Pulldown",4,10],["Dumbbell Bench Press",4,10],["Bent Over Barbell Row",4,10],["Cable Crossover",3,15],["Straight-Arm Pulldown",3,12]] },
      { day: "Friday", focus: "Shoulders & Arms", ex: [["Dumbbell Shoulder Press",4,10],["Rear Delt Flyes",4,15],["Incline Dumbbell Curl",4,12],["Overhead Triceps Extension",4,12],["Concentration Curls",3,12],["Bench Dips",3,15]] },
      { day: "Saturday", focus: "Legs & Calves", ex: [["Barbell Squat",4,10],["Leg Press",4,12],["Walking Lunges",3,12],["Seated Leg Curl",3,12],["Standing Calf Raises",5,15],["Plank",3,60]] },
      { day: "Sunday", focus: "REST" }
    ]
  }
];

export function openProPlans(diff = "all") {
  const chipSt = (on) => on ? "border-color:#38bdf8;color:#38bdf8;background:rgba(56,189,248,0.16);font-weight:800;" : "";
  const list = diff === "all" ? PRO_PLANS : PRO_PLANS.filter(p => p.diff === diff);
  $("coachModalBody").innerHTML = `
    <div class="card-title"><span>🏆 Top Trainer Splits</span><button class="btn btn-ghost btn-sm" onclick="app.closeCoach()">✕</button></div>
    <div class="seg" style="margin-bottom:8px;"><button onclick="app.openCoach()">🧠 Plan Quiz</button><button class="active">🏆 Top Plans</button></div>
    <div class="chip-wrap">
      <span class="chip" style="${chipSt(diff==='all')}" onclick="app.openProPlans('all')">All</span>
      <span class="chip" style="${chipSt(diff==='easy')}" onclick="app.openProPlans('easy')">🟢 Easy</span>
      <span class="chip" style="${chipSt(diff==='medium')}" onclick="app.openProPlans('medium')">🟡 Medium</span>
      <span class="chip" style="${chipSt(diff==='hard')}" onclick="app.openProPlans('hard')">🔴 Hard</span>
    </div>
    ${list.map(p => `<div class="card" style="background:var(--card2);padding:11px;margin-bottom:8px;"><div class="card-title" style="margin-bottom:4px;"><span>${esc(p.name)}</span><span class="muted">${p.diffLbl}</span></div><div class="muted" style="margin-bottom:6px;">${p.level} • ${p.days} Days/wk • ${p.type==="gym"?"🏋️ Gym":"🏠 Home"}</div><div style="font-size:12px;color:#dbe2f0;margin-bottom:8px;">${esc(p.desc)}</div><button class="btn btn-primary btn-sm" style="width:100%;" onclick="app.viewProPlan('${p.id}')">👁️ View Full Week Chart</button></div>`).join("")}`;
  $("coachModal").classList.remove("hidden");
}

export function viewProPlan(id) {
  const p = PRO_PLANS.find(x => x.id === id); if (!p) return;
  const days = p.week.map(d => d.focus === "REST"
    ? `<div class="card" style="background:rgba(250,204,21,0.1);border-color:#facc15;padding:9px;margin-bottom:7px;"><b>🟡 ${d.day} — Rest & Recovery</b></div>`
    : `<div class="card" style="background:var(--card2);padding:9px;margin-bottom:7px;"><div style="font-weight:800;color:#38bdf8;margin-bottom:4px;">📅 ${d.day} — ${esc(d.focus)}</div>${d.ex.map(([n,s,r]) => `<div class="ex-line" style="display:flex;justify-content:space-between;align-items:center;"><span>• <b>${esc(n)}</b>: ${s}×${r}${/plank/i.test(n)?"s":""}</span><button class="btn btn-ghost btn-sm" style="padding:3px 7px;font-size:10px;" onclick="app.quickExGuide('${esc(n)}')">▶</button></div>`).join("")}</div>`
  ).join("");
  $("coachModalBody").innerHTML = `
    <div class="card-title"><span>${esc(p.name)}</span><button class="btn btn-ghost btn-sm" onclick="app.openProPlans('all')">◀ Back</button></div>
    <div class="chip-wrap"><span class="tag tag-gym">${p.diffLbl}</span><span class="tag tag-home">${esc(p.level)}</span><span class="tag tag-cardio">${p.days} Days/wk</span></div>
    <div style="margin:6px 0 10px;">${days}</div>
    <button class="btn btn-primary" onclick="app.saveProPlan('${p.id}')">💾 Save Full Week to Personal Plans</button>`;
}

export async function saveProPlan(st, id) {
  const p = PRO_PLANS.find(x => x.id === id); if (!p || !st.currentUser) return;
  showToast("⏳ Saving full week...");
  for (const d of p.week) {
    if (d.focus === "REST") continue;
    await addDoc(collection(db, "routines"), {
      uid: st.currentUser.uid, creatorName: st.myProfile.name,
      name: `${d.day} — ${d.focus}`, type: p.type, scope: "personal",
      dayName: d.day, exercises: d.ex.map(([name, sets, reps]) => ({ name, sets, reps })),
      createdAt: serverTimestamp()
    });
  }
  $("coachModal").classList.add("hidden");
  window.app.setPlanScope("personal");
  window.app.switchTab("Routines");
  showToast(`🎉 "${p.name}" saved to Personal Plans!`);
}
export const PRO_READY = true;
