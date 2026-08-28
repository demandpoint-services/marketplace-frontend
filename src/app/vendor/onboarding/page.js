"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Banknote,
  Building2,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  CreditCard,
  LoaderCircle,
  LockKeyhole,
  MapPin,
  Phone,
  ShieldCheck,
  Store,
} from "lucide-react";

import { createVendorProfile, getMyVendorProfile } from "@/lib/api";

const INITIAL_FORM = {
  storeName: "",
  storeDescription: "",
  phone: "",
  businessAddress: "",
  state: "",
  city: "",

  bankName: "",
  accountNumber: "",
  accountName: "",
};

export default function VendorOnboardingPage() {
  const router = useRouter();

  const [form, setForm] = useState(INITIAL_FORM);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [eligibility, setEligibility] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadVendorStatus = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getMyVendorProfile();

      setEligibility(data);

      if (data?.vendorExists && data?.vendor) {
        router.replace("/vendor/dashboard");
        return;
      }

      try {
        const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

        setForm((current) => ({
          ...current,
          phone: storedUser?.phone || "",
        }));
      } catch {
        // Ignore invalid localStorage user data.
      }
    } catch (err) {
      console.error("Vendor eligibility error:", err);

      setError(err?.message || "Unable to check your vendor eligibility.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadVendorStatus();
  }, [loadVendorStatus]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    let normalizedValue = value;

    if (name === "accountNumber") {
      normalizedValue = value.replace(/\D/g, "").slice(0, 10);
    }

    setForm((current) => ({
      ...current,
      [name]: normalizedValue,
    }));

    setError("");
  };

  const validateForm = () => {
    if (!form.storeName.trim()) {
      return "Please enter your store name.";
    }

    if (form.storeName.trim().length > 120) {
      return "Store name must not exceed 120 characters.";
    }

    if (form.storeDescription.trim().length > 1000) {
      return "Store description must not exceed 1,000 characters.";
    }

    if (!form.bankName.trim()) {
      return "Please enter your bank name.";
    }

    if (!form.accountNumber.trim()) {
      return "Please enter your bank account number.";
    }

    if (form.accountNumber.length !== 10) {
      return "Bank account number must be exactly 10 digits.";
    }

    if (!form.accountName.trim()) {
      return "Please enter the account name.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    if (!eligibility?.eligibleToSell) {
      setError(
        "An active DemandPoint Professional subscription or free trial is required to become a vendor.",
      );

      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const data = await createVendorProfile({
        storeName: form.storeName.trim(),

        storeDescription: form.storeDescription.trim(),

        phone: form.phone.trim(),

        businessAddress: form.businessAddress.trim(),

        state: form.state.trim(),

        city: form.city.trim(),

        bankName: form.bankName.trim(),

        accountNumber: form.accountNumber.trim(),

        accountName: form.accountName.trim(),
      });

      setSuccess(data?.message || "Your vendor account has been created.");

      window.dispatchEvent(new CustomEvent("vendor:changed"));

      setTimeout(() => {
        router.replace("/vendor/dashboard");
      }, 800);
    } catch (err) {
      console.error("Vendor onboarding error:", err);

      setError(err?.message || "Unable to create your vendor account.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <VendorOnboardingLoading />;
  }

  if (eligibility && !eligibility.eligibleToSell) {
    return (
      <SubscriptionRequiredState
        subscription={eligibility.subscription}
        onBack={() => router.push("/artisan/dashboard")}
        onSubscribe={() => router.push("/artisan/dashboard?tab=settings")}
      />
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.16),transparent_42%)]" />

      <div className="pointer-events-none absolute -left-48 top-72 h-[500px] w-[500px] rounded-full bg-[#6100FF]/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-6xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        {/* Back */}
        {/* <button
          type="button"
          onClick={() => router.push("/artisan/dashboard")}
          className="mb-7 inline-flex cursor-pointer items-center gap-2 text-sm text-white/40 transition hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to dashboard
        </button> */}

        {/* Header */}
        <header className="mb-9 max-w-3xl">
          {/* <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#7C3BFF]/20 bg-[#7C3BFF]/10 text-[#A98CFF]">
            <Store size={25} />
          </div> */}

          <p className="mb-3 text-sm font-medium text-[#A98CFF]">
            DemandPoint Marketplace
          </p>

          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Become a Vendor
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/45 sm:text-base">
            Set up your marketplace store and start selling products to
            customers across DemandPoint.
          </p>
        </header>

        {/* Subscription access */}
        <SubscriptionAccessCard subscription={eligibility?.subscription} />

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3.5 text-sm text-red-300">
            <CircleAlert size={18} className="mt-0.5 shrink-0" />

            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3.5 text-sm text-emerald-300">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />

            <span>{success}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]"
        >
          <div className="space-y-8">
            {/* Store information */}
            <FormSection
              icon={Store}
              title="Store information"
              description="Tell customers about your marketplace business."
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Store name"
                  name="storeName"
                  value={form.storeName}
                  onChange={handleChange}
                  placeholder="e.g. Olabisi Chioma Zainab Store"
                  required
                  maxLength={120}
                />

                <Field
                  label="Phone number"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="e.g. 08012345678"
                  icon={Phone}
                />
              </div>

              <div className="mt-5">
                <label
                  htmlFor="storeDescription"
                  className="mb-2 block text-sm text-white/65"
                >
                  Store description
                </label>

                <div className="relative">
                  <textarea
                    id="storeDescription"
                    name="storeDescription"
                    value={form.storeDescription}
                    onChange={handleChange}
                    maxLength={1000}
                    rows={5}
                    placeholder="Tell customers what you sell and what makes your store unique..."
                    disabled={submitting}
                    className="w-full resize-none rounded-2xl border border-white/10 bg-black/30 px-4 py-3.5 text-sm leading-7 text-white outline-none transition placeholder:text-white/20 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10 disabled:cursor-not-allowed disabled:opacity-60"
                  />

                  <span className="absolute bottom-3 right-4 text-[11px] text-white/20">
                    {form.storeDescription.length}/1000
                  </span>
                </div>
              </div>
            </FormSection>

            {/* Location */}
            <FormSection
              icon={MapPin}
              title="Business location"
              description="Provide the location customers and DemandPoint can associate with your store."
            >
              <Field
                label="Business address"
                name="businessAddress"
                value={form.businessAddress}
                onChange={handleChange}
                placeholder="Enter your business or pickup address"
                icon={MapPin}
              />

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <Field
                  label="City"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="e.g. Abuja"
                />

                <Field
                  label="State"
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  placeholder="e.g. FCT"
                />
              </div>
            </FormSection>

            {/* Payout details */}
            <FormSection
              icon={Banknote}
              title="Payout information"
              description="This account will be used when you request withdrawals from your available marketplace balance."
            >
              <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-500/15 bg-amber-500/[0.05] p-4">
                <ShieldCheck
                  size={18}
                  className="mt-0.5 shrink-0 text-amber-300"
                />

                <p className="text-xs leading-6 text-white/40">
                  Make sure the account belongs to you or your business.
                  DemandPoint will verify payout information before processing
                  withdrawals.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Bank name"
                  name="bankName"
                  value={form.bankName}
                  onChange={handleChange}
                  placeholder="e.g. Access Bank"
                  icon={Building2}
                  required
                />

                <Field
                  label="Account number"
                  name="accountNumber"
                  value={form.accountNumber}
                  onChange={handleChange}
                  placeholder="10-digit account number"
                  inputMode="numeric"
                  maxLength={10}
                  icon={CreditCard}
                  required
                />

                <div className="sm:col-span-2">
                  <Field
                    label="Account name"
                    name="accountName"
                    value={form.accountName}
                    onChange={handleChange}
                    placeholder="Account holder name"
                    required
                  />
                </div>
              </div>
            </FormSection>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
            <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#7C3BFF]/10 text-[#A98CFF]">
                <BadgeCheck size={20} />
              </div>

              <h2 className="mt-5 text-lg font-semibold">
                Your vendor account
              </h2>

              <p className="mt-2 text-sm leading-6 text-white/40">
                Once registered, you'll get access to your marketplace
                workspace.
              </p>

              <div className="mt-6 space-y-4">
                <FeatureItem>Create and manage products</FeatureItem>

                <FeatureItem>Track orders and sales</FeatureItem>

                <FeatureItem>Monitor marketplace earnings</FeatureItem>

                <FeatureItem>Request withdrawals</FeatureItem>

                <FeatureItem>Manage inventory</FeatureItem>
              </div>
            </section>

            <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-5">
              <div className="flex items-start gap-3">
                <LockKeyhole
                  size={18}
                  className="mt-0.5 shrink-0 text-white/35"
                />

                <div>
                  <p className="text-sm font-medium">Secure marketplace</p>

                  <p className="mt-1 text-xs leading-5 text-white/35">
                    Sales, balances and withdrawals will be tracked through your
                    DemandPoint vendor account.
                  </p>
                </div>
              </div>
            </section>

            <button
              type="submit"
              disabled={
                submitting ||
                !form.storeName.trim() ||
                !eligibility?.eligibleToSell
              }
              className="flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] px-5 text-sm font-semibold text-white transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-white/30"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Creating store...
                </>
              ) : (
                <>
                  Create vendor account
                  <ChevronRight size={17} />
                </>
              )}
            </button>

            <p className="px-2 text-center text-[11px] leading-5 text-white/25">
              Your artisan account remains unchanged. Vendor access is an
              additional marketplace capability.
            </p>
          </aside>
        </form>
      </div>
    </main>
  );
}

function FormSection({ icon: Icon, title, description, children }) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 backdrop-blur-xl sm:p-7">
      <div className="mb-7 flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#7C3BFF]/10 text-[#A98CFF]">
          <Icon size={20} />
        </div>

        <div>
          <h2 className="text-lg font-semibold">{title}</h2>

          <p className="mt-1 text-sm leading-6 text-white/35">{description}</p>
        </div>
      </div>

      {children}
    </section>
  );
}

function Field({ label, icon: Icon, required = false, ...props }) {
  return (
    <div>
      <label htmlFor={props.name} className="mb-2 block text-sm text-white/65">
        {label}

        {required && <span className="ml-1 text-[#A98CFF]">*</span>}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={17}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/25"
          />
        )}

        <input
          id={props.name}
          required={required}
          {...props}
          className={`h-13 w-full rounded-2xl border border-white/10 bg-black/30 ${
            Icon ? "pl-11" : "pl-4"
          } pr-4 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10 disabled:cursor-not-allowed disabled:opacity-60`}
        />
      </div>
    </div>
  );
}

function FeatureItem({ children }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-300">
        <CheckCircle2 size={13} />
      </div>

      <p className="text-sm text-white/55">{children}</p>
    </div>
  );
}

function SubscriptionAccessCard({ subscription }) {
  const status = subscription?.status || "unknown";

  const trialing = status === "trialing";

  return (
    <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.055] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <ShieldCheck size={19} className="mt-0.5 shrink-0 text-emerald-300" />

        <div>
          <p className="text-sm font-medium text-emerald-300">
            Marketplace selling enabled
          </p>

          <p className="mt-1 text-xs leading-5 text-white/35">
            {trialing
              ? "Your free trial currently gives you access to vendor features."
              : "Your DemandPoint Professional subscription gives you access to vendor features."}
          </p>
        </div>
      </div>

      <span className="w-fit rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs capitalize text-emerald-300">
        {trialing ? "Free trial" : status}
      </span>
    </div>
  );
}

function SubscriptionRequiredState({ subscription, onBack, onSubscribe }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-5 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(124,58,255,0.16),transparent_45%)]" />

      <div className="relative w-full max-w-lg rounded-[28px] border border-white/10 bg-[#0B0B0D] p-6 text-center shadow-2xl sm:p-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-amber-300">
          <LockKeyhole size={27} />
        </div>

        <p className="mt-6 text-xs font-medium uppercase tracking-[0.16em] text-[#A98CFF]">
          Vendor access
        </p>

        <h1 className="mt-3 text-2xl font-semibold">Subscription required</h1>

        <p className="mt-4 text-sm leading-7 text-white/45">
          You need an active DemandPoint Professional subscription or free trial
          before you can create a vendor store and sell products.
        </p>

        {subscription?.status && (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-3">
            <p className="text-xs text-white/30">Current subscription</p>

            <p className="mt-1 text-sm font-medium capitalize text-white/70">
              {subscription.status}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onSubscribe}
          className="mt-7 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] text-sm font-semibold transition hover:bg-[#6A2EE6]"
        >
          View subscription
          <ChevronRight size={17} />
        </button>

        <button
          type="button"
          onClick={onBack}
          className="mt-3 h-11 w-full cursor-pointer rounded-xl text-sm text-white/35 transition hover:bg-white/[0.04] hover:text-white"
        >
          Back to dashboard
        </button>
      </div>
    </main>
  );
}

function VendorOnboardingLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black text-white">
      <div className="text-center">
        <div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-white/10 border-t-[#7C3BFF]" />

        <p className="mt-4 text-sm text-white/35">
          Preparing your marketplace account...
        </p>
      </div>
    </main>
  );
}
