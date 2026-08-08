"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  CalendarCheck2,
  CheckCircle2,
  CircleAlert,
  KeyRound,
  Mail,
  MessageSquareText,
  Save,
  ShieldCheck,
  Sparkles,
  Star,
  WalletCards,
} from "lucide-react";

import {
  getNotificationPreferences,
  updateNotificationPreferences,
} from "@/lib/api";

const preferenceGroups = [
  {
    id: "bookings",
    title: "Bookings",
    description: "Choose which booking activities should create notifications.",
    icon: CalendarCheck2,
    items: [
      {
        key: "bookingCreated",
        title: "New booking requests",
        description: "Notify me when a client creates a new booking request.",
        artisanOnly: true,
      },
      {
        key: "bookingAccepted",
        title: "Booking accepted",
        description: "Notify me when an artisan accepts my booking.",
        clientOnly: true,
      },
      {
        key: "bookingDeclined",
        title: "Booking declined",
        description: "Notify me when an artisan declines my booking.",
        clientOnly: true,
      },
      {
        key: "bookingStarted",
        title: "Work started",
        description: "Notify me when an artisan starts work on my booking.",
        clientOnly: true,
      },
      {
        key: "bookingCompletionRequested",
        title: "Completion confirmation",
        description: "Notify me when an artisan asks me to confirm completed work.",
        clientOnly: true,
      },
      {
        key: "bookingCancelled",
        title: "Booking cancelled",
        description: "Notify me whenever a booking is cancelled.",
      },
      {
        key: "bookingCompleted",
        title: "Booking completed",
        description: "Notify me when a booking is marked as completed.",
      },
      {
        key: "bookingReminder",
        title: "Booking reminders",
        description: "Receive reminders before scheduled booking dates.",
      },
    ],
  },
  {
    id: "messages",
    title: "Messages",
    description: "Manage alerts for conversations and responses.",
    icon: MessageSquareText,
    items: [
      {
        key: "messageReceived",
        title: "New messages",
        description: "Notify me when another user sends me a message.",
      },
    ],
  },
  {
    id: "payments",
    title: "Payments",
    description: "Receive updates about transactions and refunds.",
    icon: WalletCards,
    items: [
      {
        key: "paymentSuccess",
        title: "Successful payments",
        description: "Notify me when a payment is completed successfully.",
      },
      {
        key: "paymentFailed",
        title: "Failed payments",
        description: "Notify me when a payment attempt fails.",
      },
      {
        key: "refundProcessed",
        title: "Refunds",
        description: "Notify me when a refund has been processed.",
      },
      {
        key: "subscriptionUpdates",
        title: "Subscription updates",
        description:
          "Notify me about activation, renewal, cancellation, and expiry changes.",
        artisanOnly: true,
      },
      {
        key: "trialReminders",
        title: "Free trial reminders",
        description:
          "Notify me before my 30-day professional trial expires.",
        artisanOnly: true,
      },
      {
        key: "renewalReminders",
        title: "Renewal reminders",
        description:
          "Notify me about upcoming subscription renewals and billing dates.",
        artisanOnly: true,
      },
    ],
  },
  {
    id: "security",
    title: "Account and security",
    description: "Receive alerts about important changes to your account.",
    icon: ShieldCheck,
    items: [
      {
        key: "passwordChanged",
        title: "Password changed",
        description: "Notify me whenever my password is updated.",
        locked: true,
      },
      {
        key: "emailChanged",
        title: "Email changed",
        description: "Notify me whenever my email address is updated.",
        locked: true,
      },
      {
        key: "profileUpdated",
        title: "Profile updates",
        description: "Notify me when my personal profile is updated.",
      },
      {
        key: "loginDetected",
        title: "New login detected",
        description: "Notify me about sign-ins from new devices.",
        locked: true,
      },
      {
        key: "emailVerified",
        title: "Verification updates",
        description: "Notify me when account verification is completed.",
      },
    ],
  },
  {
    id: "reputation",
    title: "Reviews and reputation",
    description: "Manage notifications relating to reviews and ratings.",
    icon: Star,
    artisanOnly: true,
    items: [
      {
        key: "newReview",
        title: "New reviews",
        description: "Notify me when a client leaves a review.",
      },
      {
        key: "newRating",
        title: "New ratings",
        description: "Notify me when my professional rating changes.",
      },
    ],
  },
  {
    id: "updates",
    title: "DemandPoint updates",
    description: "Control product announcements and promotional alerts.",
    icon: Sparkles,
    items: [
      {
        key: "systemUpdates",
        title: "System updates",
        description: "Receive important service and feature announcements.",
      },
      {
        key: "promotions",
        title: "Promotions",
        description:
          "Receive recommendations, discounts, and promotional offers.",
      },
    ],
  },
];

export default function NotificationSettings({ user }) {
  const [preferences, setPreferences] = useState(null);
  const [originalPreferences, setOriginalPreferences] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadPreferences() {
      setLoading(true);
      setError("");

      try {
        const data = await getNotificationPreferences();

        setPreferences(data);
        setOriginalPreferences(data);
      } catch (err) {
        console.error("Load notification preferences error:", err);

        setError(err.message || "Unable to load notification preferences.");
      } finally {
        setLoading(false);
      }
    }

    loadPreferences();
  }, []);

  const visibleGroups = useMemo(
    () =>
      preferenceGroups
        .filter((group) => !group.artisanOnly || user?.role === "artisan")
        .map((group) => ({
          ...group,
          items: group.items.filter((item) => {
            if (item.artisanOnly && user?.role !== "artisan") {
              return false;
            }

            if (item.clientOnly && user?.role !== "client") {
              return false;
            }

            return true;
          }),
        })),
    [user?.role],
  );

  const hasChanges =
    JSON.stringify(preferences) !== JSON.stringify(originalPreferences);

  const handleToggle = (key, locked) => {
    if (locked) return;

    setError("");
    setSuccess("");

    setPreferences((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  const handleSave = async () => {
    if (saving || !preferences) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const data = await updateNotificationPreferences(preferences);

      setPreferences(data);
      setOriginalPreferences(data);
      setSuccess("Notification preferences updated.");
    } catch (err) {
      console.error("Save notification preferences error:", err);

      setError(err.message || "Unable to save notification preferences.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="flex min-h-80 items-center justify-center rounded-3xl border border-white/10 bg-white/[0.035]">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-white/10 border-t-[#7C3BFF]" />
      </section>
    );
  }

  return (
    <div className="space-y-7">
      <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
        <div className="mb-7 flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#7C3BFF]/10 text-[#A98CFF]">
            <Bell size={21} />
          </div>

          <div>
            <h2 className="text-2xl font-semibold">Notification preferences</h2>

            <p className="mt-2 text-sm leading-6 text-white/45">
              Choose which DemandPoint activities should create notifications
              for your account.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <CircleAlert size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />

            <span>{success}</span>
          </div>
        )}

        <div className="space-y-8">
          {visibleGroups.map((group) => {
            const Icon = group.icon;

            return (
              <div key={group.id}>
                <div className="mb-4 flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-white/45">
                    <Icon size={18} />
                  </div>

                  <div>
                    <h3 className="font-semibold">{group.title}</h3>

                    <p className="mt-1 text-sm leading-6 text-white/40">
                      {group.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {group.items.map((item) => (
                    <PreferenceOption
                      key={item.key}
                      item={item}
                      enabled={Boolean(preferences?.[item.key])}
                      onToggle={() => handleToggle(item.key, item.locked)}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex justify-end border-t border-white/10 pt-6">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !hasChanges}
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] px-6 text-sm font-semibold transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-white/40 sm:w-auto"
          >
            {saving ? (
              <>
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                Saving...
              </>
            ) : (
              <>
                <Save size={17} />
                Save preferences
              </>
            )}
          </button>
        </div>
      </section>

      <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
        <div className="flex gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/5 text-white/40">
            <KeyRound size={20} />
          </div>

          <div>
            <h3 className="font-semibold">Essential security notifications</h3>

            <p className="mt-2 text-sm leading-6 text-white/40">
              Password changes, email changes, and suspicious login alerts
              cannot be disabled because they protect your account.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function PreferenceOption({ item, enabled, onToggle }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-black/30 p-4">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-medium">{item.title}</p>

          {item.locked && (
            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[9px] uppercase tracking-wide text-white/35">
              Required
            </span>
          )}
        </div>

        <p className="mt-1 text-sm leading-6 text-white/40">
          {item.description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        disabled={item.locked}
        onClick={onToggle}
        className={`relative h-7 w-12 shrink-0 rounded-full transition ${
          enabled ? "bg-[#7C3BFF]" : "bg-white/15"
        } ${item.locked ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
            enabled ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}
