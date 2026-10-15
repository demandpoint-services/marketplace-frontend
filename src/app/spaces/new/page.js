"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Building2,
  MapPin,
  Wallet,
  ListChecks,
  ShieldCheck,
  CalendarDays,
  ImagePlus,
  AlertCircle,
} from "lucide-react";
import { createSpace } from "@/lib/api";

const CATEGORIES = [
  ["workspace", "Workspace"],
  ["event_center", "Event centre"],
  ["studio", "Studio"],
  ["meeting_room", "Meeting room"],
  ["conference_room", "Conference room"],
  ["training_room", "Training room"],
  ["creative_space", "Creative space"],
  ["outdoor_space", "Outdoor space"],
  ["hall", "Hall"],
  ["other", "Other"],
];

const AMENITIES = [
  "Wi-Fi",
  "Air conditioning",
  "Parking",
  "Power supply",
  "Projector",
  "Restrooms",
  "Security",
  "Sound system",
  "Chairs and tables",
  "Accessibility",
  "Kitchen",
  "Changing room",
];

const STEPS = [
  ["Basic details", Building2],
  ["Location", MapPin],
  ["Capacity & pricing", Wallet],
  ["Amenities", ListChecks],
  ["Rules & cancellation", ShieldCheck],
  ["Review & publish", Check],
];

const INITIAL = {
  name: "",
  description: "",
  category: "conference_room",
  capacity: "1",
  address: "",
  city: "",
  state: "",
  country: "Nigeria",
  landmark: "",
  pricingType: "hourly",
  amountNaira: "",
  minimumHours: "2",
  amenities: [],
  rulesText: "",
  cancellationPolicy: "moderate",
  cancellationPolicyDetails: "",
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#111115] px-4 py-3 text-sm text-white outline-none placeholder:text-white/25 focus:border-violet-500";

const labelClass = "mb-2 block text-sm font-medium text-white/70";

function Field({ label, children, hint }) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      {children}
      {hint && <p className="mt-2 text-xs text-white/40">{hint}</p>}
    </div>
  );
}

function formatNaira(value) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function Summary({ label, value }) {
  return (
    <div className="rounded-xl border border-white/10 p-4">
      <p className="text-xs text-white/40">{label}</p>
      <p className="mt-2 font-semibold text-white">{value}</p>
    </div>
  );
}

export default function NewSpacePage() {
  const router = useRouter();

  const [step, setStep] = useState(0);
  const [form, setForm] = useState(INITIAL);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState(null);

  const set = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setError("");
  };

  const rules = useMemo(
    () =>
      form.rulesText
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean),
    [form.rulesText]
  );

  const amount = Number(form.amountNaira);
  const capacity = Number(form.capacity);
  const minimumHours = Number(form.minimumHours);

  const validate = (index) => {
    if (index === 0) {
      if (!form.name.trim()) return "Enter a name for your space.";
      if (form.name.length > 160) return "Space name must be 160 characters or fewer.";
      if (form.description.length > 5000) return "Description must be 5,000 characters or fewer.";
    }

    if (index === 1 && (!form.city.trim() || !form.state.trim()))
      return "City and state are required.";

    if (index === 2) {
      if (!Number.isInteger(capacity) || capacity < 1)
        return "Capacity must be a whole number of at least 1.";

      if (!Number.isFinite(amount) || amount < 1 || !Number.isSafeInteger(Math.round(amount * 100)))
        return "Enter a valid price of at least ₦1.";

      if (!Number.isInteger(minimumHours) || minimumHours < 1)
        return "Minimum hours must be at least 1.";
    }

    if (index === 4 && (rules.some((x) => x.length > 300) || rules.length > 30))
      return "Use at most 30 rules, each no longer than 300 characters.";

    return "";
  };

  const next = () => {
    const message = validate(step);

    if (message) {
      setError(message);
      return;
    }

    setStep((s) => Math.min(5, s + 1));
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async (status) => {
    if (saving || created) return;

    for (const index of [0, 1, 2, 4]) {
      const message = validate(index);

      if (message) {
        setStep(index);
        setError(message);
        return;
      }
    }

    setSaving(true);
    setError("");

    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        capacity,
        location: {
          address: form.address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          country: form.country.trim() || "Nigeria",
          landmark: form.landmark.trim(),
        },
        pricing: {
          type: form.pricingType,
          amountKobo: Math.round(amount * 100),
          minimumHours,
        },
        amenities: form.amenities,
        rules,
        cancellationPolicy: form.cancellationPolicy,
        cancellationPolicyDetails: form.cancellationPolicyDetails.trim(),
        status,
        media: [],
      };

      const response = await createSpace(payload);

      if (!response?.success || !response?.space?._id)
        throw new Error(response?.message || "Could not create space.");

      setCreated(response.space);
    } catch (e) {
      setError(e?.message || "Could not save your space.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-black px-4 pb-28 pt-28 text-white sm:px-6">
      <div className="mx-auto max-w-5xl">
        <button
          type="button"
          onClick={() => router.push("/spaces/dashboard")}
          className="mb-7 inline-flex items-center gap-2 text-sm text-white/50 hover:text-white"
        >
          <ArrowLeft size={16} />
          Space dashboard
        </button>

        <p className="text-sm font-semibold text-violet-400">Demand Point Spaces</p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">List your space</h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/50">
          Create a space listing. After saving, configure its booking availability and upload
          approved photos through your media workflow.
        </p>

        {created ? (
          <div className="mt-9 rounded-3xl border border-emerald-500/25 bg-emerald-500/5 p-7">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
              <Check size={25} />
            </div>

            <h2 className="text-2xl font-semibold">
              {created.status === "active" ? "Your space is published" : "Draft saved successfully"}
            </h2>

            <p className="mt-3 text-sm leading-6 text-white/60">
              {created.name} has been saved.{" "}
              {created.status === "active"
                ? "The default weekly schedule applies until you configure your own availability."
                : "You can continue preparing the listing before publishing."}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => router.push(`/spaces/${created._id}/availability`)}
                className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold hover:bg-violet-500"
              >
                Configure availability
              </button>

              <button
                type="button"
                onClick={() => router.push("/spaces/dashboard")}
                className="rounded-xl border border-white/15 px-5 py-3 text-sm hover:bg-white/5"
              >
                Back to dashboard
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-7 lg:grid-cols-[230px_1fr]">
            <nav
              aria-label="Listing steps"
              className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:flex lg:flex-col"
            >
              {STEPS.map(([name, Icon], i) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    if (i < step) {
                      setStep(i);
                      setError("");
                    }
                  }}
                  disabled={i > step}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-left text-xs sm:text-sm ${
                    i === step
                      ? "border-violet-500/50 bg-violet-500/10 text-white"
                      : "border-white/5 bg-white/[0.02] text-white/45"
                  } disabled:cursor-not-allowed`}
                >
                  <Icon size={17} className="shrink-0" />
                  <span>{name}</span>
                </button>
              ))}
            </nav>

            <section className="rounded-3xl border border-white/10 bg-[#09090c] p-5 sm:p-8">
              <div className="mb-7 flex items-center justify-between gap-3 border-b border-white/10 pb-5">
                <h2 className="text-xl font-semibold">{STEPS[step][0]}</h2>
                <span className="text-xs text-white/40">
                  Step {step + 1} of {STEPS.length}
                </span>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-6 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
                >
                  <AlertCircle size={18} className="shrink-0" />
                  {error}
                </div>
              )}

              {step === 0 && (
                <div className="space-y-5">
                  <Field label="Space name *">
                    <input
                      className={inputClass}
                      maxLength={160}
                      value={form.name}
                      onChange={(e) => set("name", e.target.value)}
                      placeholder="e.g. The Haven Conference Hall"
                    />
                  </Field>

                  <Field label="Category">
                    <select
                      className={inputClass}
                      value={form.category}
                      onChange={(e) => set("category", e.target.value)}
                    >
                      {CATEGORIES.map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field
                    label="Description"
                    hint="Describe the venue, suitable activities and what guests should expect."
                  >
                    <textarea
                      rows={6}
                      maxLength={5000}
                      className={inputClass}
                      value={form.description}
                      onChange={(e) => set("description", e.target.value)}
                      placeholder="Tell customers about your space..."
                    />
                  </Field>
                </div>
              )}

              {step === 1 && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Field label="Street address">
                      <input
                        className={inputClass}
                        maxLength={500}
                        value={form.address}
                        onChange={(e) => set("address", e.target.value)}
                        placeholder="Street and area"
                      />
                    </Field>
                  </div>

                  <Field label="City *">
                    <input
                      className={inputClass}
                      maxLength={100}
                      value={form.city}
                      onChange={(e) => set("city", e.target.value)}
                      placeholder="Abuja"
                    />
                  </Field>

                  <Field label="State *">
                    <input
                      className={inputClass}
                      maxLength={100}
                      value={form.state}
                      onChange={(e) => set("state", e.target.value)}
                      placeholder="FCT"
                    />
                  </Field>

                  <Field label="Country">
                    <input
                      className={inputClass}
                      maxLength={100}
                      value={form.country}
                      onChange={(e) => set("country", e.target.value)}
                    />
                  </Field>

                  <Field label="Nearby landmark">
                    <input
                      className={inputClass}
                      maxLength={250}
                      value={form.landmark}
                      onChange={(e) => set("landmark", e.target.value)}
                    />
                  </Field>
                </div>
              )}

              {step === 2 && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Maximum guests *">
                    <input
                      type="number"
                      min="1"
                      step="1"
                      className={inputClass}
                      value={form.capacity}
                      onChange={(e) => set("capacity", e.target.value)}
                    />
                  </Field>

                  <Field label="Pricing model">
                    <select
                      className={inputClass}
                      value={form.pricingType}
                      onChange={(e) => set("pricingType", e.target.value)}
                    >
                      <option value="hourly">Per hour</option>
                      <option value="daily">Per day</option>
                      <option value="fixed">Fixed price</option>
                    </select>
                  </Field>

                  <Field label="Price in naira (₦) *" hint="Enter naira, not kobo.">
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      className={inputClass}
                      value={form.amountNaira}
                      onChange={(e) => set("amountNaira", e.target.value)}
                      placeholder="50000"
                    />
                  </Field>

                  <Field
                    label="Minimum hours"
                    hint="Used by the booking engine, including for the existing pricing model."
                  >
                    <input
                      type="number"
                      min="1"
                      step="1"
                      className={inputClass}
                      value={form.minimumHours}
                      onChange={(e) => set("minimumHours", e.target.value)}
                    />
                  </Field>

                  <div className="sm:col-span-2 rounded-xl border border-violet-500/20 bg-violet-500/5 p-4 text-sm text-white/60">
                    Displayed rate: <strong className="text-white">{formatNaira(amount)}</strong>{" "}
                    {form.pricingType === "hourly"
                      ? "/ hour"
                      : form.pricingType === "daily"
                        ? "/ day"
                        : "fixed"}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <p className="mb-5 text-sm text-white/50">
                    Select everything your venue provides.
                  </p>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {AMENITIES.map((name) => {
                      const selected = form.amenities.includes(name);

                      return (
                        <button
                          key={name}
                          type="button"
                          aria-pressed={selected}
                          onClick={() =>
                            set(
                              "amenities",
                              selected
                                ? form.amenities.filter((x) => x !== name)
                                : [...form.amenities, name]
                            )
                          }
                          className={`flex items-center justify-between rounded-xl border p-4 text-left text-sm ${
                            selected
                              ? "border-violet-500/50 bg-violet-500/10"
                              : "border-white/10 bg-white/[0.02] text-white/60"
                          }`}
                        >
                          {name}
                          {selected && <Check size={17} className="text-violet-400" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-5">
                  <Field label="House rules" hint="One rule per line. Maximum 30 rules.">
                    <textarea
                      rows={6}
                      className={inputClass}
                      value={form.rulesText}
                      onChange={(e) => set("rulesText", e.target.value)}
                      placeholder={
                        "No smoking indoors\nGuests must leave at the agreed closing time"
                      }
                    />
                  </Field>

                  <Field label="Cancellation policy">
                    <select
                      className={inputClass}
                      value={form.cancellationPolicy}
                      onChange={(e) => set("cancellationPolicy", e.target.value)}
                    >
                      <option value="flexible">Flexible</option>
                      <option value="moderate">Moderate</option>
                      <option value="strict">Strict</option>
                      <option value="custom">Custom</option>
                    </select>
                  </Field>

                  <Field
                    label="Cancellation terms"
                    hint="Explain your actual refund/cancellation terms. The policy label alone does not define refunds."
                  >
                    <textarea
                      rows={4}
                      maxLength={1500}
                      className={inputClass}
                      value={form.cancellationPolicyDetails}
                      onChange={(e) => set("cancellationPolicyDetails", e.target.value)}
                      placeholder="Explain when customers may cancel and whether refunds apply..."
                    />
                  </Field>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-5 text-sm">
                  <div className="rounded-xl border border-white/10 p-5">
                    <p className="font-semibold text-white">{form.name}</p>

                    <p className="mt-2 text-white/50">
                      {CATEGORIES.find(([value]) => value === form.category)?.[1]} · {form.city},{" "}
                      {form.state}
                    </p>

                    <p className="mt-3 text-white/70">
                      {form.description || "No description added."}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <Summary label="Maximum guests" value={capacity} />
                    <Summary
                      label="Rate"
                      value={`${formatNaira(amount)} ${
                        form.pricingType === "hourly"
                          ? "/ hour"
                          : form.pricingType === "daily"
                            ? "/ day"
                            : "fixed"
                      }`}
                    />
                    <Summary label="Amenities" value={form.amenities.length} />
                    <Summary label="House rules" value={rules.length} />
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-amber-100/80">
                    <CalendarDays size={20} className="shrink-0" />
                    <p>
                      <strong>Availability:</strong> New spaces receive the backend&apos;s default
                      weekly schedule. Configure your actual opening hours immediately after
                      creating the listing.
                    </p>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border border-white/10 p-4 text-white/60">
                    <ImagePlus size={20} className="shrink-0" />
                    <p>
                      <strong>Photos:</strong> Media upload is not connected in this step. Your
                      listing will be created without images; add photos once the Cloudinary upload
                      workflow is integrated.
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6">
                <button
                  type="button"
                  onClick={() => {
                    if (step === 0) {
                      router.push("/spaces/dashboard");
                    } else {
                      setStep(step - 1);
                      setError("");
                    }
                  }}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm text-white/70 hover:bg-white/5 disabled:opacity-50"
                >
                  <ArrowLeft size={16} />
                  {step === 0 ? "Cancel" : "Back"}
                </button>

                {step < 5 ? (
                  <button
                    type="button"
                    onClick={next}
                    className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold hover:bg-violet-500"
                  >
                    Continue
                    <ArrowRight size={16} />
                  </button>
                ) : (
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => submit("draft")}
                      className="rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold hover:bg-white/5 disabled:opacity-50"
                    >
                      {saving ? "Saving..." : "Save as draft"}
                    </button>

                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => submit("active")}
                      className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold hover:bg-violet-500 disabled:opacity-50"
                    >
                      {saving ? "Saving..." : "Publish space"}
                    </button>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
