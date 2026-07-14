export default function SettingsSidebar({ sections, activeSection, onChange }) {
  return (
    <aside className="hidden lg:block">
      <nav className="sticky top-28 space-y-2 rounded-3xl border border-white/10 bg-white/[0.035] p-3 backdrop-blur-xl">
        {sections.map((section) => {
          const Icon = section.icon;
          const selected = activeSection === section.id;

          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onChange(section.id)}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${
                selected
                  ? section.danger
                    ? "bg-red-500/10 text-red-300"
                    : "bg-[#7C3BFF]/15 text-white"
                  : section.danger
                    ? "text-red-300/60 hover:bg-red-500/10 hover:text-red-300"
                    : "text-white/45 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon
                size={18}
                className={selected && !section.danger ? "text-[#A98CFF]" : ""}
              />

              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{section.label}</p>

                <p className="mt-0.5 truncate text-xs opacity-50">
                  {section.description}
                </p>
              </div>

              {section.comingSoon && (
                <span className="ml-auto rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[9px] uppercase text-white/35">
                  Soon
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
