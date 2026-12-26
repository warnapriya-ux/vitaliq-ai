import { cn } from "@/lib/utils";

/** Section heading used above a group of cards or a list. */
export default function SectionTitle({ children, action, className }) {
  return (
    <div className={cn("mb-3 flex items-center justify-between gap-3", className)}>
      <h2 className="font-heading text-[17px] font-bold tracking-tight text-slate-900">{children}</h2>
      {action}
    </div>
  );
}