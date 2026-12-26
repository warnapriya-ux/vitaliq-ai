import { cn } from "@/lib/utils";

/** Skeleton card used while a member screen loads. */
export default function LoadingBlock({ className }) {
  return <div className={cn("h-40 animate-pulse rounded-3xl bg-white ring-1 ring-slate-900/5", className)} />;
}