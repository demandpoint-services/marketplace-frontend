"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BadgeCheck,
  CalendarDays,
  Check,
  CircleAlert,
  CreditCard,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  RotateCcw,
  ShieldAlert,
  X,
} from "lucide-react";
import { API_URL, cancelSubscriptionRenewal } from "@/lib/api";

export default function SubscriptionSettings() {
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState("");
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancellingRenewal, setCancellingRenewal] = useState(false);
  const [success, setSuccess] = useState("");

  const loadSubscription = useCallback(async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        window.location.assign("/login");
        return;
      }

      const response = await fetch(`${API_URL}/subscriptions/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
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
      console.error("Subscription loading error:", err);

      setError(err.message || "Unable to load your subscription.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubscription();
  }, [loadSubscription]);

  const handleCheckout = async () => {
    if (checkingOut) return;

    setCheckingOut(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        window.location.assign("/login");
        return;
      }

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
          data.message || "Unable to initialize subscription payment.",
        );
      }

      const authorizationUrl =
        data.authorizationUrl ||
        data.authorization_url ||
        data.data?.authorizationUrl ||
        data.data?.authorization_url;

      if (!authorizationUrl) {
        console.error("Unexpected Paystack response:", data);

        throw new Error(
          "Paystack checkout URL was not returned by the server.",
        );
      }

      window.location.assign(authorizationUrl);
    } catch (err) {
      console.error("Subscription checkout error:", err);

      setError(err.message || "Unable to begin subscription payment.");
      setCheckingOut(false);
    }
  };

  const handleCancelRenewal = async () => {
    if (cancellingRenewal) return;

    setCancellingRenewal(true);
    setError("");
    setSuccess("");

    try {
      const data = await cancelSubscriptionRenewal();

      setSubscription(data?.subscription || null);
      setShowCancelModal(false);

      setSuccess(
        data?.message || "Automatic renewal has been cancelled successfully.",
      );

      window.dispatchEvent(new CustomEvent("subscription:changed"));
    } catch (err) {
      console.error("Cancel renewal error:", err);

      setError(err?.message || "Unable to cancel automatic renewal.");
    } finally {
      setCancellingRenewal(false);
    }
  };

  if (loading) {
    return (
      <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 sm:p-8">
        <div className="flex min-h-[320px] items-center justify-center">
          <div className="text-center">
            <LoaderCircle
              size={34}
              className="mx-auto animate-spin text-[#9B6CFF]"
            />

            <p className="mt-4 text-sm text-white/45">
              Loading subscription information...
            </p>
          </div>
        </div>
      </section>
    );
  }

  const status = normalizeStatus(subscription?.status);
  const active = status === "active";
  const trialing = status === "trialing";
  const pastDue = status === "past_due";
  const cancelled = status === "cancelled";
  const expired = status === "expired";

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.025]">
        <div className="border-b border-white/10 bg-gradient-to-r from-[#7C3BFF]/20 via-[#7C3BFF]/5 to-transparent p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#8B5CF6]/25 bg-[#8B5CF6]/10 text-[#B79CFF]">
                  <CreditCard size={21} />
                </div>

                <div>
                  <p className="text-sm font-medium text-[#A98CFF]">
                    Artisan subscription
                  </p>

                  <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                    DemandPoint Professional
                  </h2>
                </div>
              </div>

              <p className="mt-5 max-w-2xl text-sm leading-6 text-white/50">
                Maintain your professional artisan profile, receive booking
                requests, publish portfolio work and remain visible to clients
                across DemandPoint.
              </p>
            </div>

            <SubscriptionBadge status={status} />
          </div>
        </div>

        <div className="grid gap-8 p-6 sm:p-8 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            <div className="flex flex-wrap items-end gap-2">
              <span className="text-4xl font-semibold tracking-tight">
                ₦500
              </span>

              <span className="pb-1 text-sm text-white/40">per month</span>
            </div>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/45">
              Paystack securely processes your payment. Transaction charges may
              be added to the checkout total where applicable.
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <Feature text="Professional artisan profile" />
              <Feature text="Client booking requests" />
              <Feature text="Portfolio publishing" />
              <Feature text="Artisan marketplace visibility" />
              <Feature text="Booking management tools" />
              <Feature text="Monthly renewable access" />
            </div>

            {error && (
              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                <CircleAlert size={18} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="mt-6 flex items-start justify-between gap-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                <span>{success}</span>

                <button
                  type="button"
                  onClick={() => setSuccess("")}
                  aria-label="Dismiss message"
                  className="shrink-0 text-emerald-300/60 transition hover:text-emerald-200"
                >
                  <X size={17} />
                </button>
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              {!active && (
                <button
                  type="button"
                  onClick={handleCheckout}
                  disabled={checkingOut || cancellingRenewal}
                  className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] px-6 text-sm font-semibold text-white transition hover:bg-[#8B52FF] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {checkingOut ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Redirecting to Paystack...
                    </>
                  ) : (
                    <>
                      <CreditCard size={17} />

                      {getCheckoutButtonLabel({
                        trialing,
                        pastDue,
                        cancelled,
                        expired,
                      })}
                    </>
                  )}
                </button>
              )}

              {active && subscription?.autoRenew && (
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setSuccess("");
                    setShowCancelModal(true);
                  }}
                  disabled={checkingOut || cancellingRenewal}
                  className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-red-500/20 bg-red-500/[0.07] px-5 text-sm font-medium text-red-300 transition hover:bg-red-500/15 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RotateCcw size={16} />
                  Cancel automatic renewal
                </button>
              )}

              {active && !subscription?.autoRenew && (
                <div className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-amber-500/20 bg-amber-500/[0.07] px-5 text-sm text-amber-300">
                  <ShieldAlert size={16} />
                  Automatic renewal cancelled
                </div>
              )}

              <button
                type="button"
                onClick={loadSubscription}
                disabled={loading || checkingOut || cancellingRenewal}
                className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-5 text-sm font-medium text-white/75 transition hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw size={16} />
                Refresh status
              </button>
            </div>

            {active && (
              <div
                className={`mt-7 flex items-start gap-3 rounded-2xl border p-4 ${
                  subscription?.autoRenew
                    ? "border-emerald-500/20 bg-emerald-500/10"
                    : "border-amber-500/20 bg-amber-500/[0.07]"
                }`}
              >
                {subscription?.autoRenew ? (
                  <BadgeCheck
                    size={20}
                    className="mt-0.5 shrink-0 text-emerald-300"
                  />
                ) : (
                  <ShieldAlert
                    size={20}
                    className="mt-0.5 shrink-0 text-amber-300"
                  />
                )}

                <div>
                  <p
                    className={`text-sm font-medium ${
                      subscription?.autoRenew
                        ? "text-emerald-300"
                        : "text-amber-300"
                    }`}
                  >
                    {subscription?.autoRenew
                      ? "Your subscription is active"
                      : "Your subscription remains active"}
                  </p>

                  <p className="mt-1 text-sm leading-6 text-white/50">
                    {subscription?.autoRenew
                      ? "Your artisan account currently has access to DemandPoint Professional features and will renew automatically."
                      : `Automatic renewal has been disabled. You will retain access until ${formatLongDate(
                          subscription?.currentPeriodEnd,
                        )}.`}
                  </p>
                </div>
              </div>
            )}
          </div>

          <aside className="h-fit rounded-2xl border border-white/10 bg-black/25 p-5">
            <h3 className="text-sm font-semibold text-white">
              Billing information
            </h3>

            <div className="mt-5 space-y-5">
              <InformationRow
                icon={ShieldCheck}
                label="Subscription status"
                value={getStatusLabel(status)}
              />

              <InformationRow
                icon={CalendarDays}
                label="Billing cycle"
                value="Monthly"
              />

              <InformationRow
                icon={RefreshCw}
                label="Automatic renewal"
                value={subscription?.autoRenew ? "Enabled" : "Not enabled"}
              />

              <InformationRow
                icon={CalendarDays}
                label="Current period ends"
                value={formatDate(subscription?.currentPeriodEnd)}
              />

              <InformationRow
                icon={subscription?.autoRenew ? CreditCard : CalendarDays}
                label={subscription?.autoRenew ? "Next payment" : "Access ends"}
                value={formatDate(
                  subscription?.autoRenew
                    ? subscription?.nextPaymentAt
                    : subscription?.currentPeriodEnd,
                )}
              />
            </div>
          </aside>
        </div>
      </section>
      <CancelRenewalModal
        open={showCancelModal}
        subscription={subscription}
        cancelling={cancellingRenewal}
        onClose={() => {
          if (!cancellingRenewal) {
            setShowCancelModal(false);
          }
        }}
        onConfirm={handleCancelRenewal}
      />
    </div>
  );
}

function Feature({ text }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-black/20 p-4">
      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#7C3BFF]/15 text-[#B79CFF]">
        <Check size={14} strokeWidth={2.5} />
      </span>

      <p className="text-sm leading-6 text-white/65">{text}</p>
    </div>
  );
}

function InformationRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] text-white/45">
        <Icon size={15} />
      </div>

      <div>
        <p className="text-xs text-white/35">{label}</p>
        <p className="mt-1 text-sm font-medium text-white/75">{value}</p>
      </div>
    </div>
  );
}

function SubscriptionBadge({ status }) {
  const styles = {
    active: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
    trialing: "border-[#8B5CF6]/25 bg-[#8B5CF6]/10 text-[#B79CFF]",
    past_due: "border-amber-500/25 bg-amber-500/10 text-amber-300",
    expired: "border-red-500/25 bg-red-500/10 text-red-300",
    cancelled: "border-white/10 bg-white/[0.05] text-white/55",
    inactive: "border-white/10 bg-white/[0.05] text-white/55",
  };

  return (
    <span
      className={`inline-flex w-fit rounded-full border px-3 py-1.5 text-xs font-medium ${
        styles[status] || styles.inactive
      }`}
    >
      {getStatusLabel(status)}
    </span>
  );
}

function normalizeStatus(status) {
  if (!status) return "inactive";

  return String(status).trim().toLowerCase();
}

function getStatusLabel(status) {
  const labels = {
    active: "Active",
    trialing: "Free trial",
    past_due: "Payment due",
    expired: "Expired",
    cancelled: "Cancelled",
    inactive: "Inactive",
  };

  return labels[status] || status;
}

function getCheckoutButtonLabel({ trialing, pastDue, cancelled, expired }) {
  if (pastDue) return "Pay outstanding subscription";
  if (cancelled) return "Reactivate subscription";
  if (expired) return "Renew subscription";
  if (trialing) return "Subscribe now";

  return "Activate subscription";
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

function formatLongDate(value) {
  if (!value) {
    return "the end of your current billing period";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "the end of your current billing period";
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function CancelRenewalModal({
  open,
  subscription,
  cancelling,
  onClose,
  onConfirm,
}) {
  if (!open) return null;

  const accessEndDate =
    subscription?.currentPeriodEnd || subscription?.nextPaymentAt;

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-renewal-title"
    >
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#0D0D0D] shadow-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-white/10 p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-300">
              <ShieldAlert size={21} />
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.15em] text-red-300/60">
                Subscription renewal
              </p>

              <h2
                id="cancel-renewal-title"
                className="mt-2 text-xl font-semibold"
              >
                Cancel automatic renewal?
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={cancelling}
            aria-label="Close"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-white/35 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <X size={19} />
          </button>
        </header>

        <div className="p-5 sm:p-6">
          <p className="text-sm leading-7 text-white/60">
            Paystack will no longer charge your saved payment method for future
            renewals.
          </p>

          <div className="mt-5 rounded-2xl border border-amber-500/20 bg-amber-500/[0.07] p-4">
            <p className="text-sm font-medium text-amber-300">
              Your current access will not end immediately
            </p>

            <p className="mt-2 text-sm leading-6 text-white/50">
              You can continue using DemandPoint Professional until{" "}
              <span className="font-medium text-white/75">
                {formatSubscriptionDate(accessEndDate)}
              </span>
              . After that date, your subscription will not renew.
            </p>
          </div>

          <p className="mt-5 text-xs leading-5 text-white/35">
            Cancelling automatic renewal does not issue a refund for the current
            billing period.
          </p>
        </div>

        <footer className="flex flex-col-reverse gap-3 border-t border-white/10 p-5 sm:flex-row sm:p-6">
          <button
            type="button"
            onClick={onClose}
            disabled={cancelling}
            className="h-12 flex-1 cursor-pointer rounded-xl border border-white/10 bg-white/5 text-sm font-medium text-white/70 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Keep subscription
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={cancelling}
            className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-500 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cancelling ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Cancelling...
              </>
            ) : (
              "Cancel renewal"
            )}
          </button>
        </footer>
      </div>
    </div>
  );
}

function formatSubscriptionDate(value) {
  return formatLongDate(value);
}
