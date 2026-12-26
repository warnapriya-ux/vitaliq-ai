import { cn } from "@/lib/utils";

/**
 * The member app's standard surface: a white card with the same soft ring and
 * shadow as the home and gallery screens.
 */
export default function GlassCard({ className, children, ...rest }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl bg-white p-4 ring-1 ring-slate-900/5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_24px_-18px_rgba(15,23,42,0.30)]",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}