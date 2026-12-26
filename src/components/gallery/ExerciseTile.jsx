import { Clock, Heart, Play } from "lucide-react";
import { Image } from "@/components/ui/image";
import { durationFor, equipmentFor } from "@/lib/gallery";

export default function ExerciseTile({ exercise, image, videoUrl, favorite, onToggleFavorite, onOpen }) {
  return (
    <article className="relative overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5">
      <button type="button" onClick={onOpen} className="block w-full text-left">
        <span className="relative block h-[112px] w-full overflow-hidden">
          <Image src={image} alt="" className="h-full w-full" fittingType="fill" />
          {videoUrl ? (
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white/85 text-slate-900 shadow">
                <Play className="ml-0.5 h-3.5 w-3.5 fill-slate-900" />
              </span>
            </span>
          ) : null}
          <span className="absolute bottom-2 left-2 rounded-full bg-slate-900/70 px-2 py-0.5 text-[10px] font-semibold capitalize text-white">
            {exercise.level}
          </span>
        </span>
        <span className="block p-2.5">
          <span className="line-clamp-2 block font-heading text-[12px] font-semibold leading-snug text-slate-900">
            {exercise.name}
          </span>
          <span className="mt-1 flex items-center gap-1 text-[10px] text-slate-500">
            <Clock className="h-3 w-3" /> {durationFor(exercise)} · {equipmentFor(exercise)}
          </span>
        </span>
      </button>
      <button
        type="button"
        onClick={onToggleFavorite}
        aria-pressed={Boolean(favorite)}
        aria-label={favorite ? `Remove ${exercise.name} from favourites` : `Save ${exercise.name} to favourites`}
        className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-white/90 shadow ring-1 ring-slate-900/5 transition active:scale-95"
      >
        <Heart className={favorite ? "h-4 w-4 fill-rose-500 text-rose-500" : "h-4 w-4 text-slate-400"} />
      </button>
    </article>
  );
}