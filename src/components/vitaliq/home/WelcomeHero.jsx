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
    <section className="relative overflow-hidden rounded-[24px] bg-slate-900">
      <Image src={GALLERY_IMAGES.hero} alt="" className="h-[178px] w-full" fittingType="fill" />
      <div className="absolute inset-0 bg-gradient-to-r from-teal-600/90 via-teal-600/45 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-center p-5">
        <h1 className="max-w-[70%] font-heading text-[24px] font-bold leading-[1.12] text-white">
          {greetingFor(new Date().getHours())},
          <br />
          {firstName}!
        </h1>
        <p className="mt-2 text-[12px] font-medium text-white/90">Stay active • Eat well • Feel better</p>
      </div>
    </section>
  );
}