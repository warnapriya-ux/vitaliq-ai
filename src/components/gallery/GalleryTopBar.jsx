import { Link } from "@tanstack/react-router";
import { ChevronLeft, Search } from "lucide-react";

export default function GalleryTopBar({ title, backTo = "/", onSearch }) {
  return (
    <header className="flex items-center gap-1">
      <Link
        to={backTo}
        aria-label="Go back"
        className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-900 transition active:scale-95"
      >
        <ChevronLeft className="h-6 w-6" />
      </Link>
      <h1 className="flex-1 truncate text-center font-heading text-[20px] font-bold tracking-tight text-slate-900">
        {title}
      </h1>
      {onSearch ? (
        <button
          type="button"
          onClick={onSearch}
          aria-label="Search exercises"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-900 transition active:scale-95"
        >
          <Search className="h-5 w-5" />
        </button>
      ) : (
        <span className="h-10 w-10 shrink-0" />
      )}
    </header>
  );
}