"use client";

import {
  Bell,
  CalendarDays,
  Mail,
  Megaphone,
  MessageSquareText,
  Smartphone,
} from "lucide-react";

const notificationOptions = [
  {
    id: "booking",
    title: "Booking updates",
    description:
      "Receive updates when a booking is accepted, declined, or completed.",
    icon: CalendarDays,
    enabled: true,
  },
  {
    id: "messages",
    title: "New messages",
    description:
      "Receive alerts when clients or professionals send you a message.",
    icon: MessageSquareText,
    enabled: true,
  },
  {
    id: "email",
    title: "Email notifications",
    description:
      "Receive important account and marketplace notifications by email.",
    icon: Mail,
    enabled: true,
  },
  {
    id: "sms",
    title: "SMS notifications",
    description: "Receive urgent booking updates through text messages.",
    icon: Smartphone,
    enabled: false,
  },
  {
    id: "marketing",
    title: "Offers and announcements",
    description:
      "Receive product updates, recommendations, and promotional offers.",
    icon: Megaphone,
    enabled: false,
  },
];

export default function NotificationSettings() {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
      <div className="mb-7 flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#7C3BFF]/10 text-[#A98CFF]">
          <Bell size={21} />
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl font-semibold">Notifications</h2>

            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] uppercase tracking-wide text-white/35">
              Coming soon
            </span>
          </div>

          <p className="mt-2 text-sm leading-6 text-white/45">
            Choose how DemandPoint should notify you about bookings, messages,
            activity, and marketplace updates.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {notificationOptions.map((option) => (
          <NotificationOption key={option.id} option={option} />
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-[#7C3BFF]/15 bg-[#7C3BFF]/[0.06] px-4 py-3 text-sm leading-6 text-[#B59AFF]">
        These preferences are currently displayed as a preview. They will become
        editable after notification preferences are added to the backend.
      </div>
    </section>
  );
}

function NotificationOption({ option }) {
  const Icon = option.icon;

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-black/30 p-4 opacity-70">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/5 text-white/40">
        <Icon size={19} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-medium">{option.title}</p>

        <p className="mt-1 text-sm leading-6 text-white/40">
          {option.description}
        </p>
      </div>

      <button
        type="button"
        disabled
        role="switch"
        aria-checked={option.enabled}
        className={`relative h-7 w-12 shrink-0 cursor-not-allowed rounded-full ${
          option.enabled ? "bg-[#7C3BFF]/60" : "bg-white/15"
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white/70 ${
            option.enabled ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}
