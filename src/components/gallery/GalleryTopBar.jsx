import { Link } from "@tanstack/react-router";
import { ChevronLeft, Search } from "lucide-react";

export default function GalleryTopBar({ title, backTo = "/", onSearch }) {
  return (
    <header className="flex items-center gap-2">
      <Link
        to={backTo}
        aria-label="Go back"
        className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-slate-700 shadow-sm ring-1 ring-slate-200 transition active:scale-95"
      >
        <ChevronLeft className="h-5 w-5" />
      </Link>
      <h1 className="flex-1 truncate text-center font-heading text-[17px] font-bold tracking-tight text-slate-900">{title}</h1>
      {onSearch ? (
        <button
          type="button"
          onClick={onSearch}
          aria-label="Search exercises"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-slate-700 shadow-sm ring-1 ring-slate-200 transition active:scale-95"
        >
          <Search className="h-4 w-4" />
        </button>
      ) : (
        <span className="h-10 w-10 shrink-0" />
      )}
    </header>
  );
}