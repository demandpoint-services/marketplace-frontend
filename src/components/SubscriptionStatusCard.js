"use client";

import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Clock3,
  CreditCard,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";

const statusConfig = {
  trialing: {
    label: "Free trial",
    icon: Clock3,
    badge: "border-amber-500/25 bg-amber-500/10 text-amber-300",
    iconStyle: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    accent: "from-amber-500/10",
    description:
      "Your 30-day free trial is active. Subscribe before it ends to keep uninterrupted access.",
  },

  active: {
    label: "Subscribed",
    icon: CheckCircle2,
    badge: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
    iconStyle: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
    accent: "from-emerald-500/10",
    description: "Your DemandPoint Professional subscription is active.",
  },

  past_due: {
    label: "Payment due",
    icon: CircleAlert,
    badge: "border-amber-500/25 bg-amber-500/10 text-amber-300",
    iconStyle: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    accent: "from-amber-500/10",
    description:
      "Your latest subscription payment was unsuccessful. Update your billing to restore full access.",
  },

  expired: {
    label: "Expired",
    icon: XCircle,
    badge: "border-red-500/25 bg-red-500/10 text-red-300",
    iconStyle: "border-red-500/20 bg-red-500/10 text-red-300",
    accent: "from-red-500/10",
    description:
      "Your subscription has expired. Renew to continue using professional artisan features.",
  },

  cancelled: {
    label: "Cancelled",
    icon: XCircle,
    badge: "border-white/10 bg-white/5 text-white/50",
    iconStyle: "border-white/10 bg-white/5 text-white/45",
    accent: "from-white/[0.04]",
    description:
      "Automatic renewal is disabled. Access remains available until the current paid period ends.",
  },

  inactive: {
    label: "Inactive",
    icon: ShieldCheck,
    badge: "border-white/10 bg-white/5 text-white/50",
    iconStyle: "border-white/10 bg-white/5 text-white/45",
    accent: "from-white/[0.04]",
    description:
      "Activate DemandPoint Professional to access artisan subscription features.",
  },
};

export default function SubscriptionStatusCard({
  subscription,
  loading = false,
  onRefresh,
  refreshing = false,
}) {
  if (loading) {
    return <SubscriptionStatusCardSkeleton />;
  }

  const status = normalizeStatus(subscription?.status);
  const config = statusConfig[status] || statusConfig.inactive;
  const StatusIcon = config.icon;

  const price = Number(subscription?.price || 500);
  const daysRemaining = Number(subscription?.daysRemaining || 0);

  const relevantDate =
    status === "trialing"
      ? subscription?.trialEndsAt
      : subscription?.nextPaymentAt || subscription?.currentPeriodEnd;

  const dateLabel =
    status === "trialing"
      ? "Trial expires"
      : status === "active"
        ? "Next billing"
        : status === "cancelled"
          ? "Access ends"
          : "Billing date";

  return (
    <section
      className={`relative mb-7 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035]`}
    >
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-r ${config.accent} via-transparent to-transparent`}
      />

      <div className="relative flex flex-col gap-6 p-5 sm:p-6 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${config.iconStyle}`}
          >
            <StatusIcon size={21} />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-lg font-semibold">
                DemandPoint Professional
              </h2>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${config.badge}`}
              >
                <StatusIcon size={13} />
                {config.label}
              </span>
            </div>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/45">
              {config.description}
            </p>

            {status === "trialing" && daysRemaining > 0 && (
              <p className="mt-2 text-sm font-medium text-amber-300">
                {daysRemaining} day{daysRemaining === 1 ? "" : "s"} remaining in
                your trial
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center xl:justify-end">
          <div className="grid min-w-0 grid-cols-2 gap-3 sm:flex sm:items-center">
            <InformationItem
              icon={CreditCard}
              label="Monthly fee"
              value={`₦${price.toLocaleString("en-NG")}`}
            />

            <InformationItem
              icon={CalendarDays}
              label={dateLabel}
              value={formatDate(relevantDate)}
            />

            <InformationItem
              icon={RefreshCw}
              label="Auto-renew"
              value={subscription?.autoRenew ? "Enabled" : "Disabled"}
            />
          </div>

          <div className="flex shrink-0 gap-2">
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                aria-label="Refresh subscription status"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/45 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? "animate-spin" : ""}
                />
              </button>
            )}

            <Link
              href="/settings?section=subscription"
              className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition ${
                status === "expired" || status === "past_due"
                  ? "bg-red-500 text-white hover:bg-red-600"
                  : status === "trialing"
                    ? "bg-[#7C3BFF] text-white hover:bg-[#6A2EE6]"
                    : "border border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
              }`}
            >
              {getActionLabel(status)}
              <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function InformationItem({ icon: Icon, label, value }) {
  return (
    <div className="min-w-28 rounded-2xl border border-white/[0.07] bg-black/20 px-4 py-3">
      <div className="flex items-center gap-2 text-white/35">
        <Icon size={14} />
        <span className="text-[11px]">{label}</span>
      </div>

      <p className="mt-1.5 truncate text-sm font-medium text-white/75">
        {value}
      </p>
    </div>
  );
}

function SubscriptionStatusCardSkeleton() {
  return (
    <section className="mb-7 animate-pulse rounded-3xl border border-white/10 bg-white/[0.025] p-5 sm:p-6">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 shrink-0 rounded-2xl bg-white/10" />

          <div className="flex-1">
            <div className="h-5 w-52 rounded bg-white/10" />
            <div className="mt-3 h-4 w-full max-w-lg rounded bg-white/5" />
            <div className="mt-2 h-4 w-64 rounded bg-white/5" />
          </div>
        </div>

        <div className="flex gap-3">
          <div className="h-14 w-28 rounded-2xl bg-white/5" />
          <div className="h-14 w-28 rounded-2xl bg-white/5" />
          <div className="h-11 w-36 rounded-xl bg-white/10" />
        </div>
      </div>
    </section>
  );
}

function normalizeStatus(value) {
  if (!value) return "inactive";

  return String(value).trim().toLowerCase();
}

function getActionLabel(status) {
  switch (status) {
    case "trialing":
      return "Subscribe now";

    case "active":
      return "Manage plan";

    case "past_due":
      return "Retry payment";

    case "expired":
      return "Renew now";

    case "cancelled":
      return "View subscription";

    default:
      return "Activate plan";
  }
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
