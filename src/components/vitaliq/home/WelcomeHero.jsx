import { Image } from "@/components/ui/image";
import { GALLERY_IMAGES } from "@/lib/galleryImages";

function greetingFor(hour) {
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

export default function WelcomeHero({ name = "there" }) {
  const firstName = String(name).split(" ")[0];

  return (
    <section className="relative -mx-4 overflow-hidden bg-slate-900">
      <Image src={GALLERY_IMAGES.hero} alt="" className="h-[200px] w-full" fittingType="fill" />
      <div className="absolute inset-0 bg-gradient-to-r from-teal-700/90 via-teal-600/45 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-center px-5">
        <h1 className="max-w-[70%] font-heading text-[26px] font-bold leading-[1.12] text-white">
          {greetingFor(new Date().getHours())},
          <br />
          {firstName}!
        </h1>
        <p className="mt-2 text-[12px] font-medium text-white">Stay active • Eat well • Feel better</p>
      </div>
    </section>
  );
}