import { EXERCISES } from "@/lib/exercises";

export default function ExercisePicker({ value, onChange, disabled }) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
      {EXERCISES.map((exercise) => {
        const active = exercise.id === value;
        return (
          <button
            key={exercise.id}
            type="button"
            disabled={disabled}
            onClick={() => onChange(exercise.id)}
            className={`shrink-0 rounded-full px-3.5 py-2 text-[12px] font-semibold transition ${
              active
                ? "bg-emerald-500 text-white shadow-sm"
                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:text-slate-900"
            } disabled:opacity-40`}
          >
            {exercise.name}
          </button>
        );
      })}
    </div>
  );
}