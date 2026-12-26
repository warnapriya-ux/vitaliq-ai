import { Link } from "@tanstack/react-router";
import { Play } from "lucide-react";
import { Image } from "@/components/ui/image";
import { EXERCISES } from "@/lib/exerciseCatalog";
import { GALLERY_IMAGES } from "@/lib/galleryImages";

export default function GalleryBanner() {
  return (
    <Link
      to="/gallery"
      className="relative flex overflow-hidden rounded-[24px] bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-400 shadow-[0_18px_36px_-26px_rgba(13,148,136,0.9)] transition active:scale-[0.99]"
    >
      <Image
        src={GALLERY_IMAGES.banner}
        alt=""
        className="pointer-events-none absolute inset-y-0 right-0 h-full w-[52%] [mask-image:linear-gradient(to_left,black_60%,transparent)]"
        fittingType="fill"
      />
      <div className="relative z-10 flex-1 p-4">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-white/25 text-white">
          <Play className="ml-0.5 h-4 w-4 fill-white" />
        </span>
        <p className="mt-2 font-heading text-[20px] font-bold leading-tight text-white">Exercise Gallery</p>
        <p className="mt-1 max-w-[9.5rem] text-[11px] leading-snug text-white/85">
          Explore {EXERCISES.length} guided workouts for every goal
        </p>
      </div>
    </Link>
  );
}