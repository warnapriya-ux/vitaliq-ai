import Panel from "@/components/console/Panel";
import { formatDate } from "@/lib/health";

export default function CoachQuestions({ messages }) {
  return (
    <Panel title="Coach questions" subtitle="What members are asking right now">
      <div className="space-y-1.5">
        {messages.length === 0 && <p className="text-xs text-white/35">No coach messages yet.</p>}
        {messages.map((message) => (
          <div key={message.id} className="rounded-xl bg-white/[0.03] px-3 py-2">
            <p className="text-[12px] leading-relaxed text-white/75">{message.content}</p>
            <p className="mt-1 text-[10px] uppercase tracking-wider text-white/30">
              {message.module || "coach"} · {formatDate(message.created_date)}
            </p>
          </div>
        ))}
      </div>
    </Panel>
  );
}