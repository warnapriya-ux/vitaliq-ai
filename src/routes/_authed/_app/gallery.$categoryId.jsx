import { useState } from "react";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { categoryById, categoryForExercise, exercisesIn } from "@/lib/gallery";
import ExerciseTile from "@/components/gallery/ExerciseTile";
import ExerciseSheet from "@/components/gallery/ExerciseSheet";
import GalleryTopBar from "@/components/gallery/GalleryTopBar";
import { useFavorites, useRecentlyViewed } from "@/components/gallery/useFavorites";
import useExerciseMedia from "@/components/gallery/useExerciseMedia";

const LEVELS = [
  { id: "all", label: "All" },
  { id: "beginner", label: "Beginner" },
  { id: "intermediate", label: "Intermediate" },
  { id: "advanced", label: "Advanced" },
];

export const Route = createFileRoute("/_authed/_app/gallery/$categoryId")({
  loader: ({ params }) => {
    if (!categoryById(params.categoryId)) throw notFound();
    return null;
  },
  head: ({ params }) => ({
    meta: [{ title: `${categoryById(params.categoryId)?.label ?? "Exercises"} — VITALIQ AI` }],
  }),
  component: CategoryScreen,
});

function CategoryScreen() {
  const { categoryId } = Route.useParams();
  const [level, setLevel] = useState("all");
  const [active, setActive] = useState(null);
  const { favorites, toggleFavorite } = useFavorites();
  const { remember } = useRecentlyViewed();
  const videoFor = useExerciseMedia();

  const category = categoryById(categoryId);
  if (!category) return null;

  const all = exercisesIn(category);
  const list = level === "all" ? all : all.filter((exercise) => exercise.level === level);
  const Icon = category.icon;

  function open(exercise) {
    remember(exercise.id);
    setActive(exercise);
  }

  return (
    <div className="light-native space-y-4">
      <GalleryTopBar title={category.label} backTo="/gallery" />

      <section className={`relative flex h-[92px] overflow-hidden rounded-[22px] bg-gradient-to-br ${category.gradient} p-3.5`}>
        <Image
          src={category.image}
          alt=""
          className="pointer-events-none absolute inset-y-0 right-0 h-full w-[52%] [mask-image:linear-gradient(to_left,black_60%,transparent)]"
          fittingType="fill"
        />
        <div className="relative z-10 flex flex-col justify-center">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-white/25 text-white">
            <Icon className="h-4 w-4" />
          </span>
          <p className="mt-1.5 text-[12px] font-semibold text-white">
            {all.length} exercises · {category.muscles}
          </p>
        </div>
      </section>

      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {LEVELS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setLevel(option.id)}
            aria-pressed={level === option.id}
            className={`h-9 shrink-0 rounded-full px-4 text-[12px] font-semibold transition ${
              level === option.id
                ? "bg-emerald-500 text-white shadow-[0_10px_22px_-14px_rgba(16,185,129,0.9)]"
                : "bg-white text-slate-600 ring-1 ring-slate-200"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="rounded-2xl bg-white p-4 text-[12px] text-slate-500 ring-1 ring-slate-100">
          No exercises at this level yet. Try another level.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {list.map((exercise) => (
            <ExerciseTile
              key={exercise.id}
              exercise={exercise}
              image={categoryForExercise(exercise).image}
              videoUrl={videoFor(exercise)}
              favorite={favorites.includes(exercise.id)}
              onToggleFavorite={() => toggleFavorite(exercise.id)}
              onOpen={() => open(exercise)}
            />
          ))}
        </div>
      )}

      <ExerciseSheet
        key={active?.id ?? "none"}
        exercise={active}
        videoUrl={active ? videoFor(active) : null}
        open={Boolean(active)}
        onOpenChange={(next) => !next && setActive(null)}
        onGenerated={() => {}}
      />
    </div>
  );
}