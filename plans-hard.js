export const HARD_PLANS = [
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
    level: "Pro", days: 6, type: "gym", desc: "Golden-era split: Chest/Back, Shoulders/Arms, Legs — 2x/wk.",
    week: [
      { day: "Monday", focus: "Chest & Back", ex: [["Barbell Bench Press",4,8],["Pullups",4,10],["Incline Dumbbell Press",4,10],["Bent Over Barbell Row",4,8],["Dumbbell Flyes",3,12],["Seated Cable Rows",3,12]] },
      { day: "Tuesday", focus: "Shoulders & Arms", ex: [["Overhead Press",4,8],["Side Lateral Raise",4,15],["Barbell Curl",4,10],["Skull Crushers",4,10],["Hammer Curls",3,12],["Triceps Pushdown",3,12]] },
      { day: "Wednesday", focus: "Legs & Abs", ex: [["Barbell Squat",4,8],["Romanian Deadlift",4,10],["Leg Press",3,12],["Leg Extensions",3,12],["Seated Leg Curl",3,12],["Crunches",4,20]] },
      { day: "Thursday", focus: "Chest & Back", ex: [["Incline Dumbbell Press",4,10],["Wide-Grip Lat Pulldown",4,10],["Dumbbell Bench Press",4,10],["Bent Over Barbell Row",4,10],["Cable Crossover",3,15],["Straight-Arm Pulldown",3,12]] },
      { day: "Friday", focus: "Shoulders & Arms", ex: [["Dumbbell Shoulder Press",4,10],["Rear Delt Flyes",4,15],["Incline Dumbbell Curl",4,12],["Overhead Triceps Extension",4,12],["Concentration Curls",3,12],["Bench Dips",3,15]] },
      { day: "Saturday", focus: "Legs & Calves", ex: [["Barbell Squat",4,10],["Leg Press",4,12],["Walking Lunges",3,12],["Seated Leg Curl",3,12],["Standing Calf Raises",5,15],["Plank",3,60]] },
      { day: "Sunday", focus: "REST" }
    ]
  },
  {
    id: "phat5", name: "Power + Hypertrophy (PHAT)", diff: "hard", diffLbl: "🔴 Hard",
    level: "Pro", days: 5, type: "gym", desc: "Heavy strength power days + high-rep muscle pump days.",
    week: [
      { day: "Monday", focus: "Upper Power", ex: [["Barbell Bench Press",5,5],["Bent Over Barbell Row",5,5],["Overhead Press",4,6],["Pullups",4,8],["Barbell Curl",3,8],["Skull Crushers",3,8]] },
      { day: "Tuesday", focus: "Lower Power", ex: [["Barbell Squat",5,5],["Romanian Deadlift",4,6],["Leg Press",4,8],["Seated Leg Curl",3,10],["Standing Calf Raises",4,12]] },
      { day: "Wednesday", focus: "REST" },
      { day: "Thursday", focus: "Back & Shoulders Pump", ex: [["Wide-Grip Lat Pulldown",4,12],["Seated Cable Rows",4,12],["Straight-Arm Pulldown",3,15],["Dumbbell Shoulder Press",4,12],["Side Lateral Raise",4,15],["Rear Delt Flyes",3,15]] },
      { day: "Friday", focus: "Legs Pump", ex: [["Leg Press",4,15],["Walking Lunges",3,12],["Leg Extensions",4,15],["Seated Leg Curl",4,15],["Standing Calf Raises",5,15],["Hanging Leg Raise",3,15]] },
      { day: "Saturday", focus: "Chest & Arms Pump", ex: [["Incline Dumbbell Press",4,12],["Dumbbell Flyes",3,15],["Cable Crossover",3,15],["Incline Dumbbell Curl",4,12],["Hammer Curls",3,12],["Triceps Pushdown",4,15]] },
      { day: "Sunday", focus: "REST" }
    ]
  },
  {
    id: "calis6", name: "Pro Calisthenics Beast", diff: "hard", diffLbl: "🔴 Hard",
    level: "Pro", days: 6, type: "home", desc: "Intense 6-day bodyweight strength, control & conditioning.",
    week: [
      { day: "Monday", focus: "Push Strength", ex: [["Archer Pushups",4,10],["Decline Push-Ups",4,15],["Diamond Pushups",4,15],["Pike Pushups",4,12],["Bench Dips",4,20],["Plank",3,60]] },
      { day: "Tuesday", focus: "Pull & Back", ex: [["Pullups",5,10],["Chin-Ups",4,10],["Inverted Row",4,12],["Superman",4,15],["Hollow Body Hold",4,40]] },
      { day: "Wednesday", focus: "Legs Power", ex: [["Bulgarian Split Squat",4,12],["Jump Squats",4,15],["Walking Lunges",4,15],["Glute Bridge",4,20],["Wall Sit",3,60],["Calf Raises",4,25]] },
      { day: "Thursday", focus: "Push Endurance", ex: [["Pushups",5,20],["Wide-Grip Pushups",4,15],["Plank Up-Down",4,12],["Pike Pushups",4,10],["Burpees",4,15]] },
      { day: "Friday", focus: "Pull & Core", ex: [["Pullups",4,12],["Inverted Row",4,15],["Leg Raises",4,15],["Bicycle Crunches",4,25],["Mountain Climbers",4,30]] },
      { day: "Saturday", focus: "Full Body Burn", ex: [["Burpees",5,15],["Bodyweight Squat",4,25],["Pushups",4,20],["Walking Lunges",3,15],["Russian Twist",4,25],["Plank",3,75]] },
      { day: "Sunday", focus: "REST" }
    ]
  },
  {
    id: "mass6", name: "6-Day High-Volume Mass", diff: "hard", diffLbl: "🔴 Hard",
    level: "Pro", days: 6, type: "gym", desc: "High-set bodybuilding plan built for maximum muscle growth.",
    week: [
      { day: "Monday", focus: "Chest Volume", ex: [["Barbell Bench Press",5,8],["Incline Dumbbell Press",4,10],["Decline Dumbbell Press",4,10],["Dumbbell Flyes",4,12],["Cable Crossover",4,15],["Pushups",3,20]] },
      { day: "Tuesday", focus: "Back Volume", ex: [["Pullups",4,10],["Bent Over Barbell Row",5,8],["Wide-Grip Lat Pulldown",4,12],["Seated Cable Rows",4,12],["Straight-Arm Pulldown",3,15],["Barbell Shrug",4,12]] },
      { day: "Wednesday", focus: "Legs Volume", ex: [["Barbell Squat",5,8],["Leg Press",4,12],["Romanian Deadlift",4,10],["Leg Extensions",4,15],["Seated Leg Curl",4,15],["Standing Calf Raises",5,15]] },
      { day: "Thursday", focus: "Shoulders Volume", ex: [["Overhead Press",5,8],["Dumbbell Shoulder Press",4,10],["Side Lateral Raise",5,15],["Front Dumbbell Raise",3,12],["Rear Delt Flyes",4,15],["Barbell Shrug",4,12]] },
      { day: "Friday", focus: "Arms Volume", ex: [["Barbell Curl",5,10],["Incline Dumbbell Curl",4,12],["Hammer Curls",4,12],["Skull Crushers",4,10],["Triceps Pushdown",4,12],["Overhead Triceps Extension",4,12]] },
      { day: "Saturday", focus: "Weak Point & Abs", ex: [["Incline Dumbbell Press",4,12],["Wide-Grip Lat Pulldown",4,12],["Side Lateral Raise",4,15],["Hanging Leg Raise",4,15],["Crunches",4,20],["Plank",3,75]] },
      { day: "Sunday", focus: "REST" }
    ]
  },
  {
    id: "cut6", name: "Extreme Shred 6-Day", diff: "hard", diffLbl: "🔴 Hard",
    level: "Pro", days: 6, type: "gym", desc: "High-rep lifting + core + finishers to get razor lean.",
    week: [
      { day: "Monday", focus: "Push Shred", ex: [["Incline Dumbbell Press",4,12],["Dumbbell Bench Press",4,15],["Cable Crossover",4,15],["Side Lateral Raise",4,15],["Triceps Pushdown",4,15],["Mountain Climbers",3,30]] },
      { day: "Tuesday", focus: "Pull Shred", ex: [["Wide-Grip Lat Pulldown",4,15],["Seated Cable Rows",4,15],["Face Pull",4,15],["Hammer Curls",4,15],["Barbell Curl",3,15],["Hanging Leg Raise",4,15]] },
      { day: "Wednesday", focus: "Legs Shred", ex: [["Barbell Squat",4,12],["Leg Press",4,15],["Walking Lunges",4,15],["Leg Extensions",4,15],["Seated Leg Curl",4,15],["Standing Calf Raises",4,20]] },
      { day: "Thursday", focus: "Upper Circuit", ex: [["Dumbbell Bench Press",4,15],["Bent Over Barbell Row",4,12],["Dumbbell Shoulder Press",4,12],["Burpees",3,12],["Plank",3,60]] },
      { day: "Friday", focus: "Lower & Abs", ex: [["Romanian Deadlift",4,12],["Goblet Squat",4,15],["Glute Bridge",4,15],["Bicycle Crunches",4,20],["Russian Twist",4,20],["Crunches",3,25]] },
      { day: "Saturday", focus: "Conditioning Burn", ex: [["Pullups",4,10],["Pushups",4,20],["Jump Squats",4,15],["Burpees",4,15],["Mountain Climbers",4,30],["Plank",3,60]] },
      { day: "Sunday", focus: "REST" }
    ]
  }
];
export const HARD_READY = true;
