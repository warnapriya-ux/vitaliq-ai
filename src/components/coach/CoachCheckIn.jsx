import { Loader2, RefreshCw, Sparkles } from "lucide-react";

export default function CoachCheckIn({ review, loading, onRefresh }) {
  return (
    <section className="overflow-hidden rounded-[26px] bg-gradient-to-br from-emerald-500 to-teal-600 p-4 text-white shadow-[0_18px_36px_-26px_rgba(13,148,136,0.9)]">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/85">
          <Sparkles className="h-3.5 w-3.5" /> Today's check-in
        </span>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          aria-label="Refresh check-in"
          className="grid h-8 w-8 place-items-center rounded-full bg-white/20 transition active:scale-95 disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
        </button>
      </div>

      {!review ? (
        loading ? (
          <div className="mt-3 space-y-2">
            <div className="h-4 w-2/3 animate-pulse rounded-full bg-white/25" />
            <div className="h-3 w-full animate-pulse rounded-full bg-white/20" />
            <div className="h-3 w-5/6 animate-pulse rounded-full bg-white/20" />
          </div>
        ) : (
          <p className="mt-2 text-[12.5px] leading-relaxed text-white/90">
            Log your day and your coach will read it back to you here.
          </p>
        )
      ) : (
        <>
          <p className="mt-2 font-heading text-[17px] font-bold leading-tight">{review.headline}</p>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/90">{review.message}</p>

          {review.focus && (
            <p className="mt-2 rounded-xl bg-white/15 px-3 py-2 text-[12px] leading-relaxed">{review.focus}</p>
          )}

          {review.actions?.length > 0 && (
            <ul className="mt-2.5 space-y-1.5">
              {review.actions.map((action) => (
                <li key={action.label} className="flex gap-2 text-[11.5px] leading-snug text-white/90">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-white/70" />
                  <span>
                    <span className="font-semibold text-white">{action.label}</span> · {action.detail}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}