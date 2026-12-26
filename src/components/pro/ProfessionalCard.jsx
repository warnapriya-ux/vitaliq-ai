import { useState } from "react";
import { Play, Star } from "lucide-react";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { signUri } from "@/lib/files";

export default function ProfessionalCard({ pro, track, onRequest, requestState }) {
  const [video, setVideo] = useState("");

  async function openIntro() {
    const url = await signUri(pro.intro_video_url);
    if (url) setVideo(url);
  }

  const isGym = track === "gym";

  return (
    <div className="rounded-3xl bg-white p-4 ring-1 ring-slate-900/5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_24px_-18px_rgba(15,23,42,0.30)]">
      <div className="flex items-start gap-3">
        <Image
          src={pro.photo_url}
          alt={pro.name}
          className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl ring-1 ring-slate-100"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate font-heading text-[15px] font-bold text-slate-900">{pro.name}</p>
              <p className="truncate text-[11.5px] text-slate-500">
                {isGym ? pro.gym_location || pro.city : pro.city || "Online consultations"}
              </p>
            </div>
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-700">
              <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
              {pro.rating ? pro.rating.toFixed(1) : "New"}
            </span>
          </div>
          <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-slate-500">
            {pro.bio || "Verified professional on VITALIQ AI."}
          </p>
          <div className="mt-2 flex flex-wrap gap-1">
            {(pro.specialisations || []).slice(0, 3).map((s) => (
              <span key={s} className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600">
                {s}
              </span>
            ))}
          </div>
          <p className="mt-2 text-[10.5px] text-slate-400">
            {pro.years_experience ? `${pro.years_experience} yrs experience` : "Experienced"} ·{" "}
            {(pro.languages || []).slice(0, 3).join(", ") || "English"}
          </p>
        </div>
      </div>

      {video && <video src={video} controls className="mt-3 w-full rounded-2xl ring-1 ring-slate-200" />}

      <div className="mt-3 flex gap-2">
        {pro.intro_video_url && (
          <Button
            variant="outline"
            className="h-11 flex-1 rounded-full border-slate-200 bg-white text-[12px] font-semibold text-slate-700"
            onClick={openIntro}
          >
            <Play className="mr-1.5 h-3.5 w-3.5" /> Introduction
          </Button>
        )}
        <Button
          className="h-11 flex-1 rounded-full bg-emerald-500 text-[12px] font-semibold text-white hover:bg-emerald-600"
          onClick={() => onRequest(pro)}
          disabled={requestState?.status === "requested" || requestState?.status === "active"}
        >
          {requestState?.status === "active"
            ? "Connected"
            : requestState?.status === "requested"
              ? "Request sent"
              : "Request service"}
        </Button>
      </div>
    </div>
  );
}