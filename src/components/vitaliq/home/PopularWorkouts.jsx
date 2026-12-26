import { Link } from "@tanstack/react-router";
import { ArrowRight, Play } from "lucide-react";
import { Image } from "@/components/ui/image";
import { GALLERY_IMAGES } from "@/lib/galleryImages";

const WORKOUTS = [
  { categoryId: "cardio", title: "Fat Burn Cardio", minutes: "20 min", image: GALLERY_IMAGES.cardio },
  { categoryId: "arms", title: "Upper Body", minutes: "25 min", image: GALLERY_IMAGES.arms },
  { categoryId: "yoga", title: "Yoga & Flexibility", minutes: "15 min", image: GALLERY_IMAGES.yoga },
];

export default function PopularWorkouts() {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-heading text-[17px] font-bold text-slate-900">Popular Workouts</h2>
        <Link to="/gallery" className="flex items-center gap-1 text-[12px] font-semibold text-emerald-600">
          See All <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        {WORKOUTS.map(({ categoryId, title, minutes, image }) => (
          <Link
            key={title}
            to="/gallery/$categoryId"
            params={{ categoryId }}
            className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-900/5 transition active:scale-[0.98]"
          >
            <span className="relative block h-[104px] w-full">
              <Image src={image} alt="" className="h-full w-full" fittingType="fill" />
              <span className="absolute bottom-1.5 left-1.5 grid h-6 w-6 place-items-center rounded-full bg-white/85 text-slate-900 shadow">
                <Play className="ml-0.5 h-2.5 w-2.5 fill-slate-900" />
              </span>
            </span>
            <span className="block p-2">
              <span className="line-clamp-2 block font-heading text-[12px] font-semibold leading-tight text-slate-900">{title}</span>
              <span className="mt-0.5 block text-[10px] text-slate-500">{minutes}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}