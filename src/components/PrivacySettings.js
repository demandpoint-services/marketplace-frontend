"use client";

import {
  Eye,
  EyeOff,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Shield,
  UserRound,
} from "lucide-react";

const privacyOptions = [
  {
    id: "public-profile",
    title: "Public profile",
    description: "Allow other users to view your public DemandPoint profile.",
    icon: UserRound,
    enabled: true,
  },
  {
    id: "location",
    title: "Show location",
    description:
      "Display your state or service location on your public profile.",
    icon: MapPin,
    enabled: true,
  },
  {
    id: "phone",
    title: "Show phone number",
    description: "Allow verified users to see your phone number.",
    icon: Phone,
    enabled: false,
  },
  {
    id: "email",
    title: "Show email address",
    description: "Allow your email address to appear publicly on your profile.",
    icon: Mail,
    enabled: false,
  },
  {
    id: "messages",
    title: "Allow direct messages",
    description: "Allow verified users to contact you through DemandPoint.",
    icon: MessageSquareText,
    enabled: true,
  },
];

export default function PrivacySettings({ user }) {
  return (
    <div className="space-y-7">
      <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
        <div className="mb-7 flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#7C3BFF]/10 text-[#A98CFF]">
            <Shield size={21} />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-semibold">Privacy</h2>

              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] uppercase tracking-wide text-white/35">
                Coming soon
              </span>
            </div>

            <p className="mt-2 text-sm leading-6 text-white/45">
              Control which parts of your account are visible to other users on
              DemandPoint.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {privacyOptions.map((option) => (
            <PrivacyOption key={option.id} option={option} />
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
        <div className="flex gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/5 text-white/40">
            {user?.isSuspended ? <EyeOff size={21} /> : <Eye size={21} />}
          </div>

          <div>
            <h3 className="font-semibold">Current account visibility</h3>

            <p className="mt-2 text-sm leading-6 text-white/40">
              {user?.isSuspended
                ? "Your account is currently suspended and hidden from normal marketplace activity."
                : "Your account is active. Public details may be shown according to your role and profile configuration."}
            </p>
          </div>
        </div>
      </section>

      <div className="rounded-2xl border border-[#7C3BFF]/15 bg-[#7C3BFF]/[0.06] px-4 py-3 text-sm leading-6 text-[#B59AFF]">
        Privacy preferences will become editable after privacy fields and update
        routes are added to the backend.
      </div>
    </div>
  );
}

function PrivacyOption({ option }) {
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
