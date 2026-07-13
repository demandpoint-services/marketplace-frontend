export default function DashboardNav({ tabs, activeTab, onChange }) {
  return (
    <div className="mb-7 flex gap-2 overflow-x-auto pb-2 lg:hidden">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const selected = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm transition ${
              selected
                ? "border-[#7C3BFF]/40 bg-[#7C3BFF]/15 text-white"
                : "border-white/10 bg-white/[0.03] text-white/45"
            }`}
          >
            <Icon size={16} />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
