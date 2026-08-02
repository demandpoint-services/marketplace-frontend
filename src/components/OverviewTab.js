import {
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  CreditCard,
  ImageIcon,
  MapPin,
  Pencil,
  RefreshCw,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import BookingList from "./BookingList";
import PortfolioCard from "./PortfolioCard";
import StatCard from "./StatCard";

export default function OverviewTab({
  user,
  bookings,
  portfolio,
  subscription,
  pendingCount,
  completedCount,
  onChangeTab,
  onSelectBooking,
  onSelectPortfolio,
  onUpload,
}) {
  const status = normalizeStatus(subscription?.status);
  const hasAccess =
    subscription?.access?.hasAccess ?? ["trialing", "active"].includes(status);

  const planLabel =
    status === "trialing"
      ? "30-day free trial"
      : status === "active"
        ? "DemandPoint Professional"
        : "Professional access inactive";

  const dateLabel =
    status === "trialing"
      ? "Trial ends"
      : subscription?.autoRenew
        ? "Next billing"
        : "Access ends";

  const relevantDate =
    status === "trialing"
      ? subscription?.trialEndsAt
      : subscription?.autoRenew
        ? subscription?.nextPaymentAt
        : subscription?.currentPeriodEnd;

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
          </div>

          <p className="mt-6 max-w-2xl text-sm leading-6 text-white/50">
            {user?.bio ||
              "Add a professional bio to tell clients about your experience, skills, and services."}
          </p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <PlanSummary
          icon={ShieldCheck}
          label="Current plan"
          value={planLabel}
          accent={
            status === "trialing"
              ? "amber"
              : status === "active"
                ? "green"
                : "red"
          }
        />

        <PlanSummary
          icon={CalendarDays}
          label={dateLabel}
          value={formatDate(relevantDate)}
        />

        <PlanSummary
          icon={RefreshCw}
          label="Automatic renewal"
          value={subscription?.autoRenew ? "Enabled" : "Not enabled"}
        />
      </section>

      {status === "trialing" && (
        <section className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.07] p-4">
          <div className="flex items-start gap-3">
            <Clock3 size={19} className="mt-0.5 shrink-0 text-amber-300" />

            <div>
              <p className="text-sm font-medium text-amber-300">
                Your free trial is active
              </p>

              <p className="mt-1 text-sm leading-6 text-white/45">
                You remain visible in professional listings and can receive
                bookings throughout your 30-day trial.
                {subscription?.daysRemaining > 0
                  ? ` ${subscription.daysRemaining} day${
                      subscription.daysRemaining === 1 ? "" : "s"
                    } remaining.`
                  : ""}
              </p>
            </div>
          </div>
        </section>
      )}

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
              className="flex cursor-pointer items-center gap-1 text-sm text-[#A98CFF]"
            >
              View all
              <ChevronRight size={16} />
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
              className="flex cursor-pointer items-center gap-1 text-sm text-[#A98CFF]"
            >
              View all
              <ChevronRight size={16} />
            </button>
          </div>

          {portfolio.length === 0 ? (
            <button
              type="button"
              onClick={onUpload}
              disabled={!hasAccess}
              className="w-full cursor-pointer rounded-3xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center text-white/45 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {hasAccess
                ? "Add your first portfolio item"
                : "Renew your subscription to upload portfolio work"}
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

function PlanSummary({ icon: Icon, label, value, accent = "neutral" }) {
  const styles = {
    neutral: "border-white/10 bg-white/[0.035] text-white/45",
    amber: "border-amber-500/20 bg-amber-500/[0.07] text-amber-300",
    green: "border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-300",
    red: "border-red-500/20 bg-red-500/[0.07] text-red-300",
  };

  return (
    <div className={`rounded-2xl border p-5 ${styles[accent]}`}>
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5">
        <Icon size={17} />
      </div>

      <p className="mt-4 text-xs text-white/35">{label}</p>

      <p className="mt-1 text-sm font-semibold text-white/80">{value}</p>
    </div>
  );
}

function normalizeStatus(value) {
  if (!value) return "inactive";

  return String(value).trim().toLowerCase();
}

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
