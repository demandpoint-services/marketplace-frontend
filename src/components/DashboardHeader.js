import { Plus } from "lucide-react";

export default function DashboardHeader({
  user,
  onAddPortfolio,
  uploadDisabled,
}) {
  return (
    <header className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p className="mb-3 text-sm font-medium text-[#A98CFF]">
          Artisan workspace
        </p>

        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-6 text-white/45 sm:text-base">
          Manage your professional profile, showcase your work, and respond to
          client requests.
        </p>
      </div>

      <button
        type="button"
        onClick={onAddPortfolio}
        disabled={uploadDisabled}
        className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] px-5 text-sm font-semibold transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-white/50"
      >
        <Plus size={18} />
        Add portfolio work
      </button>
    </header>
  );
}
