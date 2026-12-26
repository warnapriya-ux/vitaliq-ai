import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Bot, Send, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import PageTitle from "@/components/vitaliq/PageTitle";
import PullToRefresh from "@/components/vitaliq/PullToRefresh";
import CoachCheckIn from "@/components/coach/CoachCheckIn";
import { useVitaliq } from "@/hooks/useVitaliq";
import { askCoach as askCoachFn, coachReview as coachReviewFn } from "@/lib/server-fns";
import { profileSummary, recentSummary } from "@/lib/health";

export const Route = createFileRoute("/_authed/_app/coach")({
  head: () => ({ meta: [{ title: "VITALIQ Coach" }] }),
  component: CoachPage,
});

const PROMPTS = [
  "What should I eat after today's workout?",
  "How do I stay consistent on busy days?",
  "Is my progress on track for my target?",
];

function CoachPage() {
  const { loading, profile, measurements, logs, today, user, reload } = useVitaliq();
  const askCoach = useServerFn(askCoachFn);
  const coachReview = useServerFn(coachReviewFn);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [review, setReview] = useState(null);
  const [reviewing, setReviewing] = useState(true);
  const endRef = useRef(null);

  // The check-in is rebuilt whenever the member's latest log changes, so the
  // feedback always reflects what they just recorded today.
  const loadReview = useCallback(async () => {
    setReviewing(true);
    try {
      setReview(await coachReview());
    } catch (error) {
      console.error(error);
    } finally {
      setReviewing(false);
    }
  }, [coachReview]);

  useEffect(() => {
    if (loading) return;
    loadReview();
  }, [loading, today?.updated_date, loadReview]);

  useEffect(() => {
    base44.entities.CoachMessage.list({ sort: "created_date", limit: 40 })
      .then((page) => setMessages(page.items ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, sending]);

  async function send(text) {
    const question = (text ?? input).trim();
    if (!question || sending) return;
    setInput("");
    setSending(true);
    try {
      const saved = await base44.entities.CoachMessage.create({ role: "user", content: question, module: "coach" });
      setMessages((m) => [...m, saved]);
      const res = await askCoach({
        data: {
          question,
          profileSummary: profileSummary(profile, measurements[measurements.length - 1]),
          recentSummary: recentSummary(logs),
        },
      });
      const reply = await base44.entities.CoachMessage.create({ role: "assistant", content: res.reply, module: "coach" });
      setMessages((m) => [...m, reply]);
    } catch (error) {
      console.error(error);
      toast.error("VITALIQ Coach could not reply just now. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <PullToRefresh onRefresh={reload} light>
      <div className="space-y-4 pb-24">
        <PageTitle eyebrow="Your coach" title="VITALIQ Coach" subtitle="Always on, always reading your latest logs." />

        <CoachCheckIn review={review} loading={reviewing} onRefresh={loadReview} />

        <div className="flex items-start gap-2.5 rounded-3xl bg-emerald-50 p-4 ring-1 ring-emerald-100">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-emerald-600">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="font-heading text-[12.5px] font-bold text-slate-900">Guidance, not diagnosis</p>
            <p className="mt-0.5 text-[12px] leading-relaxed text-slate-600">
              Your coach reads your profile, measurements and recent activity. For medical concerns it will always send
              you to a professional.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {messages.length === 0 && (
            <div className="flex items-start gap-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                <Bot className="h-4 w-4" />
              </span>
              <div className="max-w-[80%] rounded-2xl rounded-tl-md bg-white px-3.5 py-2.5 text-[13px] leading-relaxed text-slate-700 ring-1 ring-slate-900/5 shadow-sm">
                Hi {profile?.display_name || "there"}. I'm VITALIQ Coach. Ask me about training, recovery or how to hit
                your target weight.
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div key={message.id} className={`flex items-start gap-2.5 ${message.role === "user" ? "flex-row-reverse" : ""}`}>
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-bold ${
                  message.role === "user"
                    ? "bg-slate-200 text-slate-600"
                    : "bg-gradient-to-br from-emerald-500 to-teal-600 text-white"
                }`}
              >
                {message.role === "user" ? (user?.full_name || "Y").charAt(0) : <Bot className="h-4 w-4" />}
              </span>
              <div
                className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                  message.role === "user"
                    ? "rounded-tr-md bg-emerald-500 text-white"
                    : "rounded-tl-md bg-white text-slate-700 ring-1 ring-slate-900/5 shadow-sm"
                }`}
              >
                {message.content}
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex items-center gap-2.5 pl-1 text-[12px] text-slate-400">
              <Bot className="h-4 w-4 animate-pulse text-emerald-500" /> Coach is thinking…
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => send(prompt)}
              disabled={sending}
              className="rounded-full bg-white px-3 py-2 text-[11.5px] leading-snug text-slate-600 ring-1 ring-slate-200 transition hover:ring-emerald-300 disabled:opacity-40"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
          className="fixed bottom-[calc(92px+env(safe-area-inset-bottom))] left-1/2 z-30 flex w-[calc(100%-2.5rem)] max-w-[390px] -translate-x-1/2 items-center gap-2 rounded-full bg-white p-1.5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.55)] ring-1 ring-slate-900/5 backdrop-blur-xl"
        >
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask your coach anything…"
            className="flex-1 bg-transparent px-3 text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="grid h-11 w-11 place-items-center rounded-full bg-emerald-500 text-white transition active:scale-95 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </PullToRefresh>
  );
}