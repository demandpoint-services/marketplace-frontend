export default function DashboardSidebar({ tabs, activeTab, onChange }) {
  return (
    <aside className="hidden lg:block">
      <nav className="sticky top-28 flex flex-col gap-2 rounded-3xl border border-white/10 bg-white/[0.035] p-3 backdrop-blur-xl">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm transition ${
                selected
                  ? "bg-[#7C3BFF]/15 text-white"
                  : "text-white/45 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={18} className={selected ? "text-[#A98CFF]" : ""} />
              {tab.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
