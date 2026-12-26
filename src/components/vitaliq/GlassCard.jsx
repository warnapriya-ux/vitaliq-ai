import { cn } from "@/lib/utils";

export default function GlassCard({ className, children, ...rest }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[26px] border border-slate-200/70 bg-white p-4 shadow-[0_18px_44px_-34px_rgba(15,23,42,0.45)]",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}