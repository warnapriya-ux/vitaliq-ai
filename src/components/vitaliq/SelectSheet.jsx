import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";

export default function SelectSheet({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 text-left text-[13.5px] text-slate-900 transition focus:border-emerald-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
      >
        <span className="truncate">{selected?.label ?? "Select"}</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
      </button>

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="border-slate-200 bg-white">
          <DrawerHeader className="pb-1 text-left">
            <DrawerTitle className="font-heading text-[15px] font-bold text-slate-900">{label}</DrawerTitle>
          </DrawerHeader>
          <div className="max-h-[55vh] overflow-y-auto px-2 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-1">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3 py-3 text-left text-[14px] text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
              >
                <span className="truncate">{option.label}</span>
                {option.value === value && <Check className="h-4 w-4 shrink-0 text-emerald-600" />}
              </button>
            ))}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}