import { Accessibility, BicepsFlexed, CircleDot, Dumbbell, Flower2, Footprints, Grid2x2, Home, PersonStanding, Repeat } from "lucide-react";
import { CATEGORY_LABEL, EQUIPMENT_SHORT, EXERCISES } from "@/lib/exerciseCatalog";
import { GALLERY_IMAGES } from "@/lib/galleryImages";

// Image-led categories for the member gallery. Every card maps onto the
// exercise catalog taxonomy, so the gallery never invents movements.
export const GALLERY_CATEGORIES = [
  {
    id: "cardio",
    label: "Weight Loss & Cardio",
    muscles: "Full body · Heart & lungs",
    image: GALLERY_IMAGES.cardio,
    gradient: "from-violet-500 to-fuchsia-500",
    icon: PersonStanding,
    match: (exercise) => exercise.cat === "cardio",
  },
  {
    id: "chest",
    label: "Chest",
    muscles: "Chest · Triceps · Front shoulders",
    image: GALLERY_IMAGES.chest,
    gradient: "from-blue-600 to-sky-500",
    icon: Dumbbell,
    match: (exercise) => exercise.cat === "chest",
  },
  {
    id: "back",
    label: "Back",
    muscles: "Lats · Mid back · Biceps",
    image: GALLERY_IMAGES.back,
    gradient: "from-teal-600 to-emerald-500",
    icon: Accessibility,
    match: (exercise) => exercise.cat === "back",
  },
  {
    id: "arms",
    label: "Arms & Shoulders",
    muscles: "Shoulders · Biceps · Triceps",
    image: GALLERY_IMAGES.arms,
    gradient: "from-orange-500 to-orange-400",
    icon: BicepsFlexed,
    match: (exercise) => exercise.cat === "arms",
  },
  {
    id: "legs",
    label: "Legs & Thighs",
    muscles: "Quads · Hamstrings · Calves",
    image: GALLERY_IMAGES.legs,
    gradient: "from-green-600 to-green-400",
    icon: Footprints,
    match: (exercise) => exercise.cat === "legs",
  },
  {
    id: "glutes",
    label: "Glutes",
    muscles: "Glutes · Hamstrings · Core",
    image: GALLERY_IMAGES.glutes,
    gradient: "from-pink-500 to-pink-400",
    icon: CircleDot,
    match: (exercise) => exercise.cat === "glutes",
  },
  {
    id: "core",
    label: "Abs & Core",
    muscles: "Abs · Obliques · Lower back",
    image: GALLERY_IMAGES.core,
    gradient: "from-purple-700 to-violet-500",
    icon: Grid2x2,
    match: (exercise) => exercise.cat === "core",
  },
  {
    id: "yoga",
    label: "Yoga & Flexibility",
    muscles: "Mobility · Balance · Breathing",
    image: GALLERY_IMAGES.yoga,
    gradient: "from-blue-600 to-blue-400",
    icon: Flower2,
    match: (exercise) => exercise.cat === "yoga",
  },
  {
    id: "full-body",
    label: "Full Body",
    muscles: "Whole body · Conditioning",
    image: GALLERY_IMAGES.banner,
    gradient: "from-amber-600 to-orange-400",
    icon: Repeat,
    match: (exercise) => exercise.cat === "functional",
  },
  {
    id: "home",
    label: "Home Workouts",
    muscles: "No equipment needed",
    image: GALLERY_IMAGES.core,
    gradient: "from-cyan-700 to-teal-500",
    icon: Home,
    match: (exercise) => exercise.equip === "bodyweight",
  },
];

export const categoryById = (id) => GALLERY_CATEGORIES.find((category) => category.id === id) ?? null;

// The card artwork for one exercise: its own category, or full body as a fallback.
export const categoryForExercise = (exercise) =>
  GALLERY_CATEGORIES.find((category) => category.id === exercise.cat) ?? GALLERY_CATEGORIES[8];

export const exercisesIn = (category) => (category ? EXERCISES.filter(category.match) : EXERCISES);

const MINUTES = { beginner: "10 min", intermediate: "15 min", advanced: "20 min" };
export const durationFor = (exercise) => MINUTES[exercise.level] ?? "12 min";

export const musclesFor = (exercise) => categoryForExercise(exercise).muscles;

export const equipmentFor = (exercise) => EQUIPMENT_SHORT[exercise.equip] ?? "No equipment";

const SETS = { beginner: "2–3 sets of 8–10 reps", intermediate: "3 sets of 10–12 reps", advanced: "4 sets of 8–12 reps" };

// Step-by-step instructions built from the movement's own cue and level.
export const stepsFor = (exercise) => [
  `Get set up with ${equipmentFor(exercise).toLowerCase()} and find a stable starting position.`,
  exercise.desc,
  `Move slowly through the full range and breathe out on the effort. Aim for ${SETS[exercise.level] ?? SETS.beginner}.`,
  "Rest 45–60 seconds between sets, and stop if you feel sharp pain.",
];

// Search by movement name, cue, style or muscle group.
export const searchExercises = (query) => {
  const term = query.trim().toLowerCase();
  if (!term) return [];
  return EXERCISES.filter((exercise) =>
    `${exercise.name} ${exercise.desc} ${exercise.style} ${CATEGORY_LABEL[exercise.cat] ?? ""} ${musclesFor(exercise)}`
      .toLowerCase()
      .includes(term),
  ).slice(0, 40);
};