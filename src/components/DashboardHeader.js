import { Plus, CreditCard } from "lucide-react";
import Link from "next/link";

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

      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/settings?section=subscription"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-5 text-sm font-medium text-[#B79CFF] transition hover:bg-[#8B5CF6]/20"
        >
          <CreditCard size={17} />
          Subscription
        </Link>

        <button
          type="button"
          onClick={onAddPortfolio}
          disabled={uploadDisabled}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#7C3BFF] px-5 text-sm font-medium text-white transition hover:bg-[#8B52FF] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={17} />
          Add portfolio work
        </button>
      </div>
    </header>
  );
}
