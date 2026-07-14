export default function SettingsMobileNav({
  sections,
  activeSection,
  onChange,
}) {
  return (
    <div className="mb-7 flex gap-2 overflow-x-auto pb-2 lg:hidden">
      {sections.map((section) => {
        const Icon = section.icon;
        const selected = activeSection === section.id;

        return (
          <button
            key={section.id}
            type="button"
            onClick={() => onChange(section.id)}
            className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm transition ${
              selected
                ? section.danger
                  ? "border-red-500/30 bg-red-500/10 text-red-300"
                  : "border-[#7C3BFF]/40 bg-[#7C3BFF]/15 text-white"
                : "border-white/10 bg-white/[0.03] text-white/45"
            }`}
          >
            <Icon size={16} />
            {section.label}
          </button>
        );
      })}
    </div>
  );
}
