"use client";

import Link from "next/link";
import {
  Bell,
  BriefcaseBusiness,
  ChevronRight,
  CreditCard,
  LockKeyhole,
  Settings,
  Shield,
  Store,
  UserRound,
} from "lucide-react";

const settingsItems = [
  {
    id: "personal",
    title: "Personal Information",
    description: "Update your name, email, phone number and profile image.",
    icon: UserRound,
    href: "/settings?section=personal",
  },
  {
    id: "professional",
    title: "Professional Information",
    description:
      "Manage your artisan category, experience and business details.",
    icon: BriefcaseBusiness,
    href: "/settings?section=professional",
  },
  {
    id: "vendor",
    title: "Become a Vendor",
    description:
      "Create your store, sell products and manage marketplace earnings.",
    icon: Store,
    href: "/vendor/onboarding",
  },
  {
    id: "subscription",
    title: "Subscription & Billing",
    description: "Manage your DemandPoint Professional subscription.",
    icon: CreditCard,
    href: "/settings?section=subscription",
  },
  {
    id: "security",
    title: "Security",
    description: "Update your password and manage account access.",
    icon: LockKeyhole,
    href: "/settings?section=security",
  },
  {
    id: "notifications",
    title: "Notifications",
    description: "Choose which account and booking notifications you receive.",
    icon: Bell,
    href: "/settings?section=notifications",
  },
  {
    id: "privacy",
    title: "Privacy",
    description: "Control your profile visibility and privacy preferences.",
    icon: Shield,
    href: "/settings?section=privacy",
  },
];

export default function DashboardSettingsTab() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#8B5CF6]/25 bg-[#8B5CF6]/10 text-[#B79CFF]">
            <Settings size={22} />
          </div>

          <div>
            <p className="text-sm font-medium text-[#A98CFF]">
              Account management
            </p>

            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-white">
              Settings
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/45">
              Manage your personal information, professional profile,
              subscription, security and privacy preferences.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {settingsItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.id}
              href={item.href}
              className="group flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.025] p-5 transition hover:border-[#8B5CF6]/30 hover:bg-[#8B5CF6]/[0.07]"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/[0.05] text-white/55 transition group-hover:bg-[#8B5CF6]/15 group-hover:text-[#B79CFF]">
                <Icon size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-white">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-white/40">
                  {item.description}
                </p>
              </div>

              <ChevronRight
                size={18}
                className="mt-1 shrink-0 text-white/25 transition group-hover:translate-x-1 group-hover:text-[#B79CFF]"
              />
            </Link>
          );
        })}
      </section>
    </div>
  );
}
