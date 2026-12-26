import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";

export default function CategoryCard({ category }) {
  const Icon = category.icon;

  return (
    <Link
      to="/gallery/$categoryId"
      params={{ categoryId: category.id }}
      className={`relative flex h-[96px] overflow-hidden rounded-[18px] bg-gradient-to-br ${category.gradient} p-3 shadow-[0_12px_26px_-20px_rgba(15,23,42,0.9)] transition active:scale-[0.98]`}
    >
      <Image
        src={category.image}
        alt=""
        className="pointer-events-none absolute inset-y-0 right-0 h-full w-[56%] [mask-image:linear-gradient(to_left,black_62%,transparent)]"
        fittingType="fill"
      />
      <span className="relative z-10 flex w-[62%] flex-col justify-between">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-white/25 text-white">
          <Icon className="h-4 w-4" />
        </span>
        <span className="mt-1 block text-[13px] font-semibold leading-[1.15] text-white">{category.label}</span>
      </span>
    </Link>
  );
}