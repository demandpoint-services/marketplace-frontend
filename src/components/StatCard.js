export default function StatCard({ label, value, icon: Icon, accent = "neutral" }) {
  const styles = {
    neutral: "border-white/10 bg-white/[0.035] text-white",
    amber: "border-amber-500/20 bg-amber-500/[0.07] text-amber-300",
    green: "border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-300",
    purple: "border-[#7C3BFF]/20 bg-[#7C3BFF]/10 text-[#B59AFF]",
  };

  return (
    <div className={`rounded-2xl border p-5 ${styles[accent]}`}>
      <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-white/5">
        <Icon size={19} />
      </div>
      <p className="text-sm opacity-65">{label}</p>
      <p className="mt-1 text-3xl font-semibold text-white">{value}</p>
    </div>
  );
}
