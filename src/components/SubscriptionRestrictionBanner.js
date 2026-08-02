"use client";

import Link from "next/link";
import {
  AlertTriangle,
  BriefcaseBusiness,
  ChevronRight,
  EyeOff,
  ImageOff,
} from "lucide-react";

export default function SubscriptionRestrictionBanner({ subscription }) {
  const access = subscription?.access;

  if (!subscription || access?.hasAccess) {
    return null;
  }

  const status = String(subscription.status || "").toLowerCase();

  const title =
    status === "past_due"
      ? "Your subscription payment is overdue"
      : status === "cancelled"
        ? "Your professional access has ended"
        : "Your professional subscription has expired";

  const description =
    status === "past_due"
      ? "Your latest renewal payment was unsuccessful. Your profile is currently hidden from clients until payment is completed."
      : "Your profile is currently hidden from clients. Renew DemandPoint Professional to restore your marketplace visibility and professional tools.";

  return (
    <section className="relative mb-7 overflow-hidden rounded-3xl border border-red-500/20 bg-red-500/[0.07]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(239,68,68,0.13),transparent_48%)]" />

      <div className="relative p-5 sm:p-6">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-red-500/25 bg-red-500/10 text-red-300">
              <AlertTriangle size={22} />
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-red-300/60">
                Professional access restricted
              </p>

              <h2 className="mt-2 text-xl font-semibold text-white">{title}</h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-white/50">
                {description}
              </p>
            </div>
          </div>

          <Link
            href="/settings?section=subscription"
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-red-500 px-5 text-sm font-semibold text-white transition hover:bg-red-600"
          >
            Renew subscription
            <ChevronRight size={17} />
          </Link>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <RestrictionItem
            icon={EyeOff}
            title="Profile hidden"
            description="Clients cannot discover your profile."
          />

          <RestrictionItem
            icon={BriefcaseBusiness}
            title="Bookings paused"
            description="You cannot receive or manage new jobs."
          />

          <RestrictionItem
            icon={ImageOff}
            title="Portfolio restricted"
            description="Portfolio changes are disabled until renewal."
          />
        </div>
      </div>
    </section>
  );
}

function RestrictionItem({ icon: Icon, title, description }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-red-500/15 bg-black/20 p-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-300">
        <Icon size={16} />
      </div>

      <div>
        <p className="text-sm font-medium text-white/80">{title}</p>

        <p className="mt-1 text-xs leading-5 text-white/35">{description}</p>
      </div>
    </div>
  );
}
