"use client";

export default function SegmentedControl({
  value,
  onChange,
  options,
  className = "",
  compact = false,
}) {
  return (
    <div
      className={`grid w-full grid-cols-3 rounded-2xl border border-white/10 bg-black/40 p-1.5 ${className}`}
    >
      {options.map((option) => {
        const active = value === option.value;
        const Icon = option.icon;

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={`flex min-w-0 cursor-pointer items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 ${
              compact ? "h-11 px-3 text-xs xl:text-sm" : "h-12 px-4 text-sm"
            } ${
              active
                ? "bg-[#7C3BFF] text-white shadow-[0_6px_24px_rgba(124,59,255,0.28)]"
                : "text-white/45 hover:bg-white/5 hover:text-white/80"
            }`}
          >
            {Icon && <Icon size={15} className="shrink-0" />}

            <span className="truncate">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
