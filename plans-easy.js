export const EASY_PLANS = [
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
    id: "db3", name: "Dumbbell Only Starter", diff: "easy", diffLbl: "🟢 Easy",
    level: "Beginner", days: 3, type: "gym", desc: "Simple full-body plan using just a pair of dumbbells.",
    week: [
      { day: "Monday", focus: "DB Full Body A", ex: [["Goblet Squat",3,12],["Dumbbell Bench Press",3,10],["One-Arm Dumbbell Row",3,10],["Dumbbell Shoulder Press",3,10],["Dumbbell Bicep Curl",3,12],["Plank",3,40]] },
      { day: "Tuesday", focus: "REST" },
      { day: "Wednesday", focus: "DB Full Body B", ex: [["Dumbbell Romanian Deadlift",3,10],["Incline Dumbbell Press",3,10],["Side Lateral Raise",3,12],["Hammer Curls",3,12],["Overhead Triceps Extension",3,12],["Crunches",3,15]] },
      { day: "Thursday", focus: "REST" },
      { day: "Friday", focus: "DB Full Body C", ex: [["Walking Lunges",3,10],["Dumbbell Flyes",3,12],["Bent Over Dumbbell Row",3,10],["Dumbbell Shrug",3,12],["Dumbbell Calf Raise",3,15],["Russian Twist",3,16]] },
      { day: "Saturday", focus: "REST" }, { day: "Sunday", focus: "REST" }
    ]
  },
  {
    id: "ul_easy4", name: "Light Upper / Lower", diff: "easy", diffLbl: "🟢 Easy",
    level: "Beginner", days: 4, type: "gym", desc: "Gentle 4-day split with plenty of rest between workouts.",
    week: [
      { day: "Monday", focus: "Light Upper", ex: [["Dumbbell Bench Press",3,10],["Wide-Grip Lat Pulldown",3,12],["Dumbbell Shoulder Press",3,10],["Barbell Curl",3,10],["Triceps Pushdown",3,12]] },
      { day: "Tuesday", focus: "Light Lower", ex: [["Leg Press",3,12],["Leg Extensions",3,12],["Seated Leg Curl",3,12],["Glute Bridge",3,12],["Standing Calf Raises",3,15]] },
      { day: "Wednesday", focus: "REST" },
      { day: "Thursday", focus: "Upper Focus", ex: [["Incline Dumbbell Press",3,10],["Seated Cable Rows",3,12],["Side Lateral Raise",3,12],["Hammer Curls",3,12],["Plank",3,45]] },
      { day: "Friday", focus: "Lower Focus", ex: [["Goblet Squat",3,12],["Romanian Deadlift",3,10],["Walking Lunges",3,10],["Standing Calf Raises",3,15],["Crunches",3,15]] },
      { day: "Saturday", focus: "REST" }, { day: "Sunday", focus: "REST" }
    ]
  },
  {
    id: "fatloss3", name: "Beginner Fat-Loss Mix", diff: "easy", diffLbl: "🟢 Easy",
    level: "Beginner", days: 3, type: "home", desc: "Easy 3-day home burn to build consistency and drop fat.",
    week: [
      { day: "Monday", focus: "Cardio & Legs", ex: [["Jumping Jacks",3,30],["Bodyweight Squat",3,15],["Glute Bridge",3,15],["Mountain Climbers",3,20],["Plank",3,30]] },
      { day: "Tuesday", focus: "REST" },
      { day: "Wednesday", focus: "Upper & Core", ex: [["Incline Pushups",3,12],["Superman",3,12],["Bench Dips",3,10],["Bicycle Crunches",3,16],["High Knees",3,30]] },
      { day: "Thursday", focus: "REST" },
      { day: "Friday", focus: "Full Burn", ex: [["Bodyweight Squat",3,15],["Pushups",3,10],["Walking Lunges",3,10],["Russian Twist",3,16],["Jumping Jacks",3,30]] },
      { day: "Saturday", focus: "REST" }, { day: "Sunday", focus: "REST" }
    ]
  },
  {
    id: "core_tone4", name: "Core, Posture & Tone", diff: "easy", diffLbl: "🟢 Easy",
    level: "Beginner", days: 4, type: "home", desc: "Fix posture, strengthen abs & lower back with gentle moves.",
    week: [
      { day: "Monday", focus: "Core Basics", ex: [["Plank",3,40],["Crunches",3,15],["Glute Bridge",3,15],["Bird Dog",3,12],["Superman",3,12]] },
      { day: "Tuesday", focus: "Lower Tone", ex: [["Bodyweight Squat",3,15],["Walking Lunges",3,10],["Wall Sit",3,30],["Calf Raises",3,20],["Leg Raises",3,12]] },
      { day: "Wednesday", focus: "REST" },
      { day: "Thursday", focus: "Posture & Upper", ex: [["Reverse Snow Angels",3,12],["Incline Pushups",3,12],["Prone Cobra",3,12],["Arm Circles",3,20],["Plank",3,45]] },
      { day: "Friday", focus: "Core Finish", ex: [["Bicycle Crunches",3,16],["Russian Twist",3,16],["Mountain Climbers",3,20],["Glute Bridge",3,15],["Hollow Body Hold",3,25]] },
      { day: "Saturday", focus: "REST" }, { day: "Sunday", focus: "REST" }
    ]
  }
];
export const EASY_READY = true;
