import {
  BriefcaseBusiness,
  CheckCircle2,
  ChevronRight,
  Clock3,
  ImageIcon,
  MapPin,
  Pencil,
  UserRound,
} from "lucide-react";
import BookingList from "./BookingList";
import PortfolioCard from "./PortfolioCard";
import StatCard from "./StatCard";

export default function OverviewTab({
  user,
  bookings,
  portfolio,
  pendingCount,
  completedCount,
  onChangeTab,
  onSelectBooking,
  onSelectPortfolio,
  onUpload,
}) {
  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035]">
        <div className="relative h-28 bg-[linear-gradient(120deg,rgba(97,0,255,0.7),rgba(124,59,255,0.15),transparent)]" />

        <div className="relative px-5 pb-6 sm:px-7">
          <div className="-mt-12 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="h-24 w-24 overflow-hidden rounded-3xl border-4 border-[#090909] bg-zinc-900">
                {user?.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt={user.name || "Artisan profile"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-white/30">
                    <UserRound size={34} />
                  </div>
                )}
              </div>

              <div className="pb-1">
                <h2 className="text-2xl font-semibold">
                  {user?.name || "Artisan"}
                </h2>
                <p className="mt-1 text-sm text-white/45">
                  {user?.category || "Professional artisan"}
                </p>
                {user?.location && (
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-white/40">
                    <MapPin size={14} />
                    {user.location}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onChangeTab("profile")}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 text-sm"
            >
              <Pencil size={16} />
              Edit profile
            </button>
          </div>

          <p className="mt-6 max-w-2xl text-sm leading-6 text-white/50">
            {user?.bio ||
              "Add a professional bio to tell clients about your experience, skills, and services."}
          </p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total requests"
          value={bookings.length}
          icon={BriefcaseBusiness}
        />
        <StatCard
          label="Pending"
          value={pendingCount}
          icon={Clock3}
          accent="amber"
        />
        <StatCard
          label="Completed"
          value={completedCount}
          icon={CheckCircle2}
          accent="green"
        />
        <StatCard
          label="Portfolio items"
          value={portfolio.length}
          icon={ImageIcon}
          accent="purple"
        />
      </section>

      <div className="grid gap-8 xl:grid-cols-[1.15fr_0.85fr]">
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent requests</h2>
            <button
              type="button"
              onClick={() => onChangeTab("bookings")}
              className="cursor-pointer flex items-center gap-1 text-sm text-[#A98CFF]"
            >
              View all <ChevronRight size={16} />
            </button>
          </div>
          <BookingList
            bookings={bookings.slice(0, 5)}
            onSelect={onSelectBooking}
          />
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Portfolio</h2>
            <button
              type="button"
              onClick={() => onChangeTab("portfolio")}
              className="cursor-pointer flex items-center gap-1 text-sm text-[#A98CFF]"
            >
              View all <ChevronRight size={16} />
            </button>
          </div>

          {portfolio.length === 0 ? (
            <button
              type="button"
              onClick={onUpload}
              className="w-full rounded-3xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center text-white/45"
            >
              Add your first portfolio item
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {portfolio.slice(0, 4).map((item) => (
                <PortfolioCard
                  key={item._id}
                  item={item}
                  onOpen={() => onSelectPortfolio(item)}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
