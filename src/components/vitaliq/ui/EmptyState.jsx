import { cn } from "@/lib/utils";

/** Quiet card shown when a list has nothing in it yet. */
export default function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div
      className={cn(
        "rounded-3xl bg-white px-5 py-7 text-center ring-1 ring-slate-900/5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]",
        className,
      )}
    >
      {Icon && (
        <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-slate-100 text-slate-400">
          <Icon className="h-5 w-5" />
        </span>
      )}
      <p className="mt-3 font-heading text-[14px] font-bold text-slate-900">{title}</p>
      {description && <p className="mx-auto mt-1 max-w-[16rem] text-[12.5px] leading-relaxed text-slate-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}