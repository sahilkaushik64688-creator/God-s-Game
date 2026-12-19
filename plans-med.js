export const MED_PLANS = [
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
    id: "pplul5", name: "PPL + Upper / Lower", diff: "medium", diffLbl: "🟡 Medium",
    level: "Intermediate", days: 5, type: "gym", desc: "Combines Push/Pull/Legs with Upper/Lower for 2x frequency.",
    week: [
      { day: "Monday", focus: "Push", ex: [["Barbell Bench Press",4,8],["Incline Dumbbell Press",3,10],["Overhead Press",3,10],["Side Lateral Raise",3,15],["Triceps Pushdown",3,12],["Cable Crossover",3,12]] },
      { day: "Tuesday", focus: "Pull", ex: [["Pullups",3,10],["Bent Over Barbell Row",4,8],["Wide-Grip Lat Pulldown",3,12],["Face Pull",3,15],["Barbell Curl",3,12],["Hammer Curls",3,12]] },
      { day: "Wednesday", focus: "Legs", ex: [["Barbell Squat",4,8],["Romanian Deadlift",3,10],["Leg Press",3,12],["Seated Leg Curl",3,12],["Standing Calf Raises",4,15]] },
      { day: "Thursday", focus: "REST" },
      { day: "Friday", focus: "Upper Body", ex: [["Incline Dumbbell Press",4,10],["Seated Cable Rows",4,10],["Dumbbell Shoulder Press",3,10],["Wide-Grip Lat Pulldown",3,12],["Barbell Curl",3,12],["Overhead Triceps Extension",3,12]] },
      { day: "Saturday", focus: "Lower Body", ex: [["Leg Press",4,10],["Goblet Squat",3,12],["Walking Lunges",3,12],["Leg Extensions",3,12],["Standing Calf Raises",4,15],["Plank",3,60]] },
      { day: "Sunday", focus: "REST" }
    ]
  },
  {
    id: "shred5", name: "Home Shred HIIT", diff: "medium", diffLbl: "🟡 Medium",
    level: "Intermediate", days: 5, type: "home", desc: "High-energy bodyweight & HIIT routine for lean conditioning.",
    week: [
      { day: "Monday", focus: "Push & Burn", ex: [["Pushups",4,15],["Decline Push-Ups",3,12],["Pike Pushups",3,10],["Diamond Pushups",3,12],["Burpees",3,12]] },
      { day: "Tuesday", focus: "Legs HIIT", ex: [["Bodyweight Squat",4,20],["Walking Lunges",3,15],["Jump Squats",3,15],["Glute Bridge",3,15],["Wall Sit",3,45]] },
      { day: "Wednesday", focus: "Core & Back", ex: [["Pullups",3,8],["Superman",4,15],["Mountain Climbers",4,30],["Bicycle Crunches",3,20],["Plank",3,60]] },
      { day: "Thursday", focus: "REST" },
      { day: "Friday", focus: "Full Body Circuit", ex: [["Burpees",4,12],["Pushups",3,15],["Bodyweight Squat",3,20],["High Knees",4,30],["Russian Twist",3,20]] },
      { day: "Saturday", focus: "Shoulders & Abs", ex: [["Pike Pushups",4,10],["Bench Dips",3,15],["Leg Raises",3,15],["Mountain Climbers",3,30],["Plank",3,60]] },
      { day: "Sunday", focus: "REST" }
    ]
  },
  {
    id: "athletic4", name: "Athletic Strength & Speed", diff: "medium", diffLbl: "🟡 Medium",
    level: "Intermediate", days: 4, type: "gym", desc: "Builds functional power, core stability & explosive legs.",
    week: [
      { day: "Monday", focus: "Power Upper", ex: [["Barbell Bench Press",4,6],["Pullups",4,8],["Overhead Press",3,8],["Bent Over Barbell Row",3,8],["Hanging Leg Raise",3,12]] },
      { day: "Tuesday", focus: "Power Lower", ex: [["Barbell Squat",4,6],["Romanian Deadlift",3,8],["Walking Lunges",3,12],["Standing Calf Raises",4,15],["Plank",3,60]] },
      { day: "Wednesday", focus: "REST" },
      { day: "Thursday", focus: "Hypertrophy Upper", ex: [["Incline Dumbbell Press",3,12],["Seated Cable Rows",3,12],["Side Lateral Raise",3,15],["Hammer Curls",3,12],["Triceps Pushdown",3,12]] },
      { day: "Friday", focus: "Speed & Legs", ex: [["Leg Press",4,10],["Jump Squats",3,12],["Seated Leg Curl",3,12],["Mountain Climbers",3,30],["Russian Twist",3,20]] },
      { day: "Saturday", focus: "REST" }, { day: "Sunday", focus: "REST" }
    ]
  },
  {
    id: "vtaper5", name: "V-Taper Builder", diff: "medium", diffLbl: "🟡 Medium",
    level: "Intermediate", days: 5, type: "gym", desc: "Extra width on Lats, Side Delts & Upper Chest for a V-shape.",
    week: [
      { day: "Monday", focus: "Upper Chest & Delts", ex: [["Incline Dumbbell Press",4,10],["Barbell Bench Press",3,10],["Cable Crossover",3,15],["Side Lateral Raise",5,15],["Front Dumbbell Raise",3,12],["Plank",3,60]] },
      { day: "Tuesday", focus: "Wide Back", ex: [["Pullups",4,10],["Wide-Grip Lat Pulldown",4,12],["Straight-Arm Pulldown",3,15],["Seated Cable Rows",3,12],["Bent Over Barbell Row",3,10],["Face Pull",3,15]] },
      { day: "Wednesday", focus: "Legs & Calves", ex: [["Barbell Squat",4,8],["Leg Press",3,12],["Romanian Deadlift",3,10],["Seated Leg Curl",3,12],["Standing Calf Raises",4,15]] },
      { day: "Thursday", focus: "REST" },
      { day: "Friday", focus: "Shoulders & Chest", ex: [["Overhead Press",4,8],["Side Lateral Raise",4,15],["Rear Delt Flyes",4,15],["Incline Dumbbell Press",3,12],["Dumbbell Flyes",3,12],["Hanging Leg Raise",3,15]] },
      { day: "Saturday", focus: "Arms & Back Width", ex: [["Wide-Grip Lat Pulldown",3,12],["Barbell Curl",4,10],["Hammer Curls",3,12],["Triceps Pushdown",4,12],["Overhead Triceps Extension",3,12],["Crunches",3,20]] },
      { day: "Sunday", focus: "REST" }
    ]
  }
];
export const MED_READY = true;
