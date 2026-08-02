"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://marketplace-backend-wjy0.onrender.com/api";

export default function SubscriptionPage() {
  const router = useRouter();

  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (!token || !storedUser) {
      router.replace("/login");
      return;
    }

    try {
      const user = JSON.parse(storedUser);

      if (user.role !== "artisan") {
        router.replace("/dashboard");
        return;
      }
    } catch {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      router.replace("/login");
      return;
    }

    fetchSubscription(token);
  }, [router]);

  async function fetchSubscription(token) {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/subscriptions/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to retrieve your subscription.",
        );
      }

      setSubscription(data.subscription || data);
    } catch (err) {
      setError(err.message || "Unable to load subscription.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCheckout() {
    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      setCheckingOut(true);
      setError("");

      const response = await fetch(`${API_URL}/subscriptions/initialize`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to initialise subscription payment.",
        );
      }

      const authorizationUrl =
        data.authorizationUrl ||
        data.authorization_url ||
        data.data?.authorization_url;

      if (!authorizationUrl) {
        throw new Error("Paystack checkout URL was not returned.");
      }

      window.location.href = authorizationUrl;
    } catch (err) {
      setError(err.message || "Unable to start checkout.");
      setCheckingOut(false);
    }
  }

  const status = subscription?.status || "inactive";
  const isActive = status === "active";
  const isTrialing = status === "trialing";
  const isPastDue = status === "past_due";

  return (
    <main className="min-h-screen bg-black px-5 py-10 text-white md:px-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-medium text-violet-400">
              Artisan subscription
            </p>

            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
              DemandPoint Professional
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/55 md:text-base">
              Keep your artisan profile visible, receive booking requests and
              grow your business through DemandPoint.
            </p>
          </div>

          <Link
            href="/artisan/dashboard"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 px-5 text-sm font-medium text-white transition hover:bg-white/10"
          >
            Back to dashboard
          </Link>
        </div>

        {loading ? (
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8">
            <div className="h-5 w-36 animate-pulse rounded bg-white/10" />
            <div className="mt-5 h-10 w-64 animate-pulse rounded bg-white/10" />
            <div className="mt-4 h-4 w-full max-w-xl animate-pulse rounded bg-white/10" />
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
            <section className="overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-violet-950/70 via-[#12091f] to-black">
              <div className="border-b border-white/10 p-7 md:p-9">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-violet-300">Professional plan</p>

                    <div className="mt-3 flex items-end gap-2">
                      <span className="text-4xl font-semibold md:text-5xl">
                        ₦500
                      </span>
                      <span className="pb-1 text-sm text-white/50">
                        per month
                      </span>
                    </div>
                  </div>

                  <SubscriptionBadge status={status} />
                </div>

                <p className="mt-5 max-w-xl text-sm leading-6 text-white/60">
                  Your final checkout total may include Paystack transaction
                  fees where applicable.
                </p>
              </div>

              <div className="p-7 md:p-9">
                <h2 className="text-lg font-semibold">What you receive</h2>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <Feature text="Professional artisan profile" />
                  <Feature text="Receive client booking requests" />
                  <Feature text="Showcase portfolio work" />
                  <Feature text="Appear in artisan discovery" />
                  <Feature text="Manage bookings from your dashboard" />
                  <Feature text="Recurring monthly access" />
                </div>

                {error && (
                  <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    {error}
                  </div>
                )}

                <div className="mt-8">
                  {isActive ? (
                    <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-5">
                      <p className="font-medium text-emerald-300">
                        Your subscription is active.
                      </p>

                      <p className="mt-2 text-sm text-white/55">
                        You currently have access to DemandPoint artisan
                        features.
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCheckout}
                      disabled={checkingOut}
                      className="inline-flex h-12 w-full items-center justify-center rounded-2xl bg-violet-600 px-6 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                      {checkingOut
                        ? "Redirecting to Paystack..."
                        : isPastDue
                          ? "Pay outstanding subscription"
                          : isTrialing
                            ? "Subscribe now"
                            : "Activate subscription"}
                    </button>
                  )}
                </div>
              </div>
            </section>

            <aside className="rounded-3xl border border-white/10 bg-white/[0.03] p-7">
              <p className="text-sm text-white/45">Current status</p>

              <div className="mt-3">
                <SubscriptionBadge status={status} />
              </div>

              <div className="mt-7 space-y-5">
                <InfoRow label="Billing cycle" value="Monthly" />

                <InfoRow
                  label="Auto renewal"
                  value={subscription?.autoRenew ? "Enabled" : "Not enabled"}
                />

                <InfoRow
                  label="Current period ends"
                  value={formatDate(subscription?.currentPeriodEnd)}
                />

                <InfoRow
                  label="Next payment"
                  value={formatDate(subscription?.nextPaymentAt)}
                />
              </div>

              <p className="mt-7 border-t border-white/10 pt-6 text-xs leading-5 text-white/40">
                Payments are securely processed through Paystack. DemandPoint
                does not store your complete card details.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

function Feature({ text }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-black/20 p-4">
      <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-500/15 text-sm text-violet-300">
        ✓
      </div>

      <p className="text-sm leading-6 text-white/70">{text}</p>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.14em] text-white/35">
        {label}
      </p>

      <p className="mt-2 text-sm text-white/80">{value}</p>
    </div>
  );
}

function SubscriptionBadge({ status }) {
  const styles = {
    active: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
    trialing: "border-violet-500/20 bg-violet-500/10 text-violet-300",
    past_due: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    expired: "border-red-500/20 bg-red-500/10 text-red-300",
    cancelled: "border-white/10 bg-white/5 text-white/60",
    inactive: "border-white/10 bg-white/5 text-white/60",
  };

  const labels = {
    active: "Active",
    trialing: "Free trial",
    past_due: "Payment due",
    expired: "Expired",
    cancelled: "Cancelled",
    inactive: "Inactive",
  };

  const normalizedStatus = status || "inactive";

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-medium ${
        styles[normalizedStatus] || styles.inactive
      }`}
    >
      {labels[normalizedStatus] || normalizedStatus}
    </span>
  );
}

function formatDate(value) {
  if (!value) {
    return "Not available";
  }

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
