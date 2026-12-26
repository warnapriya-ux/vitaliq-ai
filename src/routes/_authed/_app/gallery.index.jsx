import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Play, Sparkles } from "lucide-react";
import { Image } from "@/components/ui/image";
import { EXERCISES } from "@/lib/exerciseCatalog";
import { GALLERY_CATEGORIES, categoryForExercise, searchExercises } from "@/lib/gallery";
import { GALLERY_IMAGES } from "@/lib/galleryImages";
import CategoryCard from "@/components/gallery/CategoryCard";
import ExerciseTile from "@/components/gallery/ExerciseTile";
import ExerciseSheet from "@/components/gallery/ExerciseSheet";
import GalleryTopBar from "@/components/gallery/GalleryTopBar";
import GalleryTabs from "@/components/gallery/GalleryTabs";
import { useFavorites, useRecentlyViewed } from "@/components/gallery/useFavorites";
import useExerciseMedia from "@/components/gallery/useExerciseMedia";

export const Route = createFileRoute("/_authed/_app/gallery/")({
  head: () => ({
    meta: [
      { title: "Exercise Gallery — VITALIQ AI" },
      { name: "description", content: "Browse every VITALIQ workout category with demonstration videos, levels and coaching steps." },
    ],
  }),
  component: GalleryScreen,
});

function GalleryScreen() {
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [active, setActive] = useState(null);
  const { favorites, toggleFavorite } = useFavorites();
  const { recent, remember } = useRecentlyViewed();
  const videoFor = useExerciseMedia();

  const results = searchExercises(query);
  const favouriteExercises = EXERCISES.filter((exercise) => favorites.includes(exercise.id));
  const recentExercises = recent.map((id) => EXERCISES.find((exercise) => exercise.id === id)).filter(Boolean);

  function open(exercise) {
    remember(exercise.id);
    setActive(exercise);
  }

  function tile(exercise) {
    return (
      <ExerciseTile
        key={exercise.id}
        exercise={exercise}
        image={categoryForExercise(exercise).image}
        videoUrl={videoFor(exercise)}
        favorite={favorites.includes(exercise.id)}
        onToggleFavorite={() => toggleFavorite(exercise.id)}
        onOpen={() => open(exercise)}
      />
    );
  }

  return (
    <div className="space-y-5">
      <GalleryTopBar title="Exercise Gallery" backTo="/" onSearch={() => setSearching((value) => !value)} />
      <GalleryTabs />

      {searching && (
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search exercises or a muscle group"
          className="h-11 w-full rounded-2xl border-0 bg-white px-4 text-[13px] text-slate-900 shadow-sm ring-1 ring-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      )}

      <section className="relative flex overflow-hidden rounded-[24px] bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-400 shadow-[0_18px_36px_-26px_rgba(13,148,136,0.9)]">
        <Image
          src={GALLERY_IMAGES.galleryHero}
          alt=""
          className="pointer-events-none absolute inset-y-0 right-0 h-full w-[52%] [mask-image:linear-gradient(to_left,black_60%,transparent)]"
          fittingType="fill"
        />
        <div className="relative z-10 flex-1 p-4">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-white/25 text-white">
            <Play className="ml-0.5 h-4 w-4 fill-white" />
          </span>
          <p className="mt-2 max-w-[7.5rem] font-heading text-[20px] font-bold leading-[1.1] text-white">Exercise Gallery</p>
          <p className="mt-1 max-w-[9.5rem] text-[11px] leading-snug text-white/85">
            A complete library of workouts for your fitness goals
          </p>
        </div>
      </section>

      {query.trim() ? (
        <section>
          <h2 className="font-heading text-[16px] font-bold text-slate-900">
            {results.length} result{results.length === 1 ? "" : "s"}
          </h2>
          {results.length === 0 ? (
            <p className="mt-3 rounded-2xl bg-white p-4 text-[12px] text-slate-500 ring-1 ring-slate-100">
              No exercise matches that search. Try a muscle group like chest, glutes or core.
            </p>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-3">{results.map(tile)}</div>
          )}
        </section>
      ) : (
        <>
          <section>
            <h2 className="mb-3 font-heading text-[17px] font-bold text-slate-900">Choose a Category</h2>
            <div className="grid grid-cols-2 gap-3">
              {GALLERY_CATEGORIES.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          </section>

          {favouriteExercises.length > 0 && (
            <section>
              <h2 className="mb-3 font-heading text-[16px] font-bold text-slate-900">Your favourites</h2>
              <div className="grid grid-cols-2 gap-3">{favouriteExercises.slice(0, 4).map(tile)}</div>
            </section>
          )}

          {recentExercises.length > 0 && (
            <section>
              <h2 className="mb-3 font-heading text-[16px] font-bold text-slate-900">Recently viewed</h2>
              <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                {recentExercises.map((exercise) => (
                  <button
                    key={exercise.id}
                    type="button"
                    onClick={() => open(exercise)}
                    className="w-[120px] shrink-0 overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 ring-slate-900/5"
                  >
                    <Image src={categoryForExercise(exercise).image} alt="" className="h-16 w-full" fittingType="fill" />
                    <span className="line-clamp-2 block p-2 text-[11px] font-semibold leading-snug text-slate-800">
                      {exercise.name}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          <Link
            to="/workout"
            className="flex items-center gap-3 rounded-[24px] bg-emerald-50 p-4 ring-1 ring-emerald-100 transition active:scale-[0.99]"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-600">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-heading text-[13px] font-bold text-slate-900">Get a Personalized Workout Plan</span>
              <span className="block text-[11px] text-slate-500">Based on your goal, fitness level and time</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-emerald-600" />
          </Link>
        </>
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