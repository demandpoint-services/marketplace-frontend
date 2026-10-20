"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock3,
  ImageIcon,
  Loader2,
  MapPin,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { getMySpace, updateSpace } from "@/lib/api";

const CLOUDINARY_UPLOAD_URL = "https://api.cloudinary.com/v1_1/drixqvlox/image/upload";

const CLOUDINARY_UPLOAD_PRESET = "demandpoint_uploads";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_SPACE_IMAGES = 12;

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
  "Sound system",
  "Restrooms",
  "Security",
  "Kitchen",
  "Chairs and tables",
  "Wheelchair access",
  "Changing room",
  "Outdoor area",
  "Catering",
];

const EMPTY_FORM = {
  name: "",
  description: "",
  category: "other",
  capacity: "1",
  address: "",
  city: "",
  state: "",
  country: "Nigeria",
  landmark: "",
  pricingType: "hourly",
  amount: "",
  minimumHours: "1",
  amenities: [],
  rules: [],
  cancellationPolicy: "moderate",
  cancellationPolicyDetails: "",
  media: [],
  status: "draft",
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#111116] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500";

const labelClass = "mb-2 block text-sm font-medium text-zinc-300";

const panelClass = "rounded-2xl border border-white/10 bg-[#0b0b10] p-5 sm:p-7";

function Section({ icon: Icon, title, description, children }) {
  return (
    <section className={panelClass}>
      <div className="mb-6 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10 text-violet-400">
          <Icon size={19} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-zinc-500">{description}</p>
        </div>
      </div>

      {children}
    </section>
  );
}

function Field({ label, children, hint }) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      {children}
      {hint && <p className="mt-2 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}

function normalizeSpace(space) {
  return {
    name: space?.name || "",
    description: space?.description || "",
    category: space?.category || "other",
    capacity: String(space?.capacity ?? 1),

    address: space?.location?.address || "",
    city: space?.location?.city || "",
    state: space?.location?.state || "",
    country: space?.location?.country || "Nigeria",
    landmark: space?.location?.landmark || "",

    pricingType: space?.pricing?.type || "hourly",
    amount: space?.pricing?.amountKobo != null ? String(space.pricing.amountKobo / 100) : "",
    minimumHours: String(space?.pricing?.minimumHours ?? 1),

    amenities: Array.isArray(space?.amenities) ? [...space.amenities] : [],
    rules: Array.isArray(space?.rules) ? [...space.rules] : [],

    cancellationPolicy: space?.cancellationPolicy || "moderate",
    cancellationPolicyDetails: space?.cancellationPolicyDetails || "",

    media: Array.isArray(space?.media) ? [...space.media] : [],
    status: space?.status || "draft",
  };
}

export default function ManageSpacePage() {
  const params = useParams();
  const router = useRouter();
  const spaceId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [form, setForm] = useState(EMPTY_FORM);
  const [space, setSpace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [newAmenity, setNewAmenity] = useState("");
  const [newRule, setNewRule] = useState("");
  const [dirty, setDirty] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");

  const loadSpace = useCallback(async () => {
    if (!spaceId) return;

    setLoading(true);
    setError("");

    try {
      const result = await getMySpace(spaceId);

      if (!result?.space) {
        throw new Error("Unable to find this listing.");
      }

      setSpace(result.space);
      setForm(normalizeSpace(result.space));
      setDirty(false);
    } catch (err) {
      setError(err?.message || "Unable to load this space.");
    } finally {
      setLoading(false);
    }
  }, [spaceId]);

  useEffect(() => {
    loadSpace();
  }, [loadSpace]);

  function change(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setDirty(true);
    setSuccess("");
  }

  function toggleAmenity(amenity) {
    setForm((previous) => ({
      ...previous,
      amenities: previous.amenities.includes(amenity)
        ? previous.amenities.filter((item) => item !== amenity)
        : [...previous.amenities, amenity],
    }));

    setDirty(true);
    setSuccess("");
  }

  function addAmenity() {
    const value = newAmenity.trim();

    if (!value) return;

    if (value.length > 100) {
      setError("An amenity cannot exceed 100 characters.");
      return;
    }

    if (form.amenities.length >= 40) {
      setError("You can add up to 40 amenities.");
      return;
    }

    if (!form.amenities.some((item) => item.toLowerCase() === value.toLowerCase())) {
      change("amenities", [...form.amenities, value]);
    }

    setNewAmenity("");
  }

  function addRule() {
    const value = newRule.trim();

    if (!value) return;

    if (value.length > 300) {
      setError("A rule cannot exceed 300 characters.");
      return;
    }

    if (form.rules.length >= 30) {
      setError("You can add up to 30 rules.");
      return;
    }

    if (!form.rules.includes(value)) {
      change("rules", [...form.rules, value]);
    }

    setNewRule("");
  }

  function validate() {
    if (!form.name.trim()) {
      return "Enter a name for your space.";
    }

    if (!form.city.trim() || !form.state.trim()) {
      return "City and state are required.";
    }

    const capacity = Number(form.capacity);
    if (!Number.isInteger(capacity) || capacity < 1) {
      return "Capacity must be a whole number of at least 1.";
    }

    const amount = Number(form.amount);
    if (!Number.isFinite(amount) || amount < 1) {
      return "Enter a valid price of at least ₦1.";
    }

    const minimumHours = Number(form.minimumHours);
    if (!Number.isInteger(minimumHours) || minimumHours < 1) {
      return "Minimum hours must be at least 1.";
    }

    if (form.name.length > 160) {
      return "The space name cannot exceed 160 characters.";
    }

    if (form.description.length > 5000) {
      return "The description cannot exceed 5,000 characters.";
    }

    if (form.cancellationPolicyDetails.length > 1500) {
      return "Cancellation details cannot exceed 1,500 characters.";
    }

    return "";
  }

  async function uploadSpaceImages(event) {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    setError("");
    setSuccess("");

    if (form.media.length + files.length > MAX_SPACE_IMAGES) {
      setError(`You can upload a maximum of ${MAX_SPACE_IMAGES} photos.`);
      event.target.value = "";
      return;
    }

    for (const file of files) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setError("Only JPG, PNG and WEBP images are supported.");
        event.target.value = "";
        return;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        setError(`"${file.name}" exceeds the 5 MB image limit.`);
        event.target.value = "";
        return;
      }
    }

    setUploadingImages(true);

    const uploaded = [];

    try {
      for (let index = 0; index < files.length; index++) {
        const file = files[index];

        setUploadProgress(`Uploading photo ${index + 1} of ${files.length}...`);

        const uploadData = new FormData();

        uploadData.append("file", file);
        uploadData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

        const response = await fetch(CLOUDINARY_UPLOAD_URL, {
          method: "POST",
          body: uploadData,
        });

        const data = await response.json();

        if (!response.ok || !data.secure_url || !data.public_id) {
          throw new Error(data?.error?.message || `Unable to upload "${file.name}".`);
        }

        uploaded.push({
          url: data.secure_url,
          publicId: data.public_id,
          alt: file.name.replace(/\.[^.]+$/, "").slice(0, 180),
          type: "image",
        });
      }

      setForm((previous) => ({
        ...previous,
        media: [...previous.media, ...uploaded],
      }));

      setDirty(true);

      setSuccess(
        `${uploaded.length} photo(s) uploaded to Cloudinary. Save your changes to attach them to this listing.`
      );
    } catch (err) {
      if (uploaded.length) {
        setForm((previous) => ({
          ...previous,
          media: [...previous.media, ...uploaded],
        }));

        setDirty(true);
      }

      setError(
        `${err.message || "Image upload failed."}${
          uploaded.length
            ? ` ${uploaded.length} successfully uploaded photo(s) are ready to save.`
            : ""
        }`
      );
    } finally {
      setUploadingImages(false);
      setUploadProgress("");
      event.target.value = "";
    }
  }

  function removeSpaceImage(index) {
    setForm((previous) => ({
      ...previous,
      media: previous.media.filter((_, i) => i !== index),
    }));

    setDirty(true);
    setSuccess("");
  }

  function setCoverImage(index) {
    if (index === 0) return;

    setForm((previous) => {
      const updated = [...previous.media];
      const [selected] = updated.splice(index, 1);

      updated.unshift(selected);

      return {
        ...previous,
        media: updated,
      };
    });

    setDirty(true);
    setSuccess("");
  }

  async function saveListing(nextStatus = form.status) {
    const validationError = validate();

    if (validationError) {
      setError(validationError);
      setSuccess("");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category,
      capacity: Number(form.capacity),

      location: {
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        country: form.country.trim() || "Nigeria",
        landmark: form.landmark.trim(),
      },

      pricing: {
        type: form.pricingType,
        amountKobo: Math.round(Number(form.amount) * 100),
        minimumHours: Number(form.minimumHours),
      },

      amenities: form.amenities,
      rules: form.rules,

      media: form.media.map((item, index) => ({
        url: item.url,
        publicId: item.publicId || "",
        alt: String(item.alt || `${form.name} - Photo ${index + 1}`)
          .trim()
          .slice(0, 180),
        type: item.type || "image",
      })),

      cancellationPolicy: form.cancellationPolicy,
      cancellationPolicyDetails: form.cancellationPolicyDetails.trim(),
      status: nextStatus,
    };

    try {
      const result = await updateSpace(spaceId, payload);

      if (!result?.space) {
        throw new Error("The server did not return the updated listing.");
      }

      setSpace(result.space);
      setForm(normalizeSpace(result.space));
      setDirty(false);

      setSuccess(
        nextStatus === "active"
          ? "Your space has been published successfully."
          : nextStatus === "draft"
            ? "Your listing has been saved as a draft."
            : "Your listing changes have been saved."
      );

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err?.message || "Unable to save your changes.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-black px-5 py-32 text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-center gap-3 text-zinc-400">
          <Loader2 className="animate-spin text-violet-400" size={22} />
          Loading your listing...
        </div>
      </main>
    );
  }

  if (!space) {
    return (
      <main className="min-h-screen bg-black px-5 py-32 text-white">
        <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-[#0b0b10] p-8 text-center">
          <XCircle className="mx-auto mb-4 text-red-400" size={32} />
          <h1 className="text-xl font-semibold">Unable to load listing</h1>
          <p className="mt-3 text-sm text-zinc-400">
            {error || "This listing could not be found."}
          </p>
          <button
            type="button"
            onClick={loadSpace}
            className="mt-6 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black px-4 pb-24 pt-10 text-white sm:px-6">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/spaces/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-500 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Space dashboard
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-semibold text-violet-400">Demand Point Spaces</p>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Manage listing</h1>

            <p className="mt-3 text-sm text-zinc-400">
              Update your space information, pricing, and policies.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                form.status === "active"
                  ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                  : "border-amber-500/20 bg-amber-500/10 text-amber-400"
              }`}
            >
              {form.status === "active" ? "Published" : "Draft"}
            </span>

            {form.status === "active" && (
              <Link
                href={`/marketplace/spaces/${spaceId}`}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-300 hover:border-violet-500/40"
              >
                View listing <ArrowUpRight size={15} />
              </Link>
            )}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-300"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-4 text-sm text-emerald-300"
          >
            <CheckCircle2 size={19} />
            {success}
          </div>
        )}

        <div className="space-y-6">
          <Section
            icon={Building2}
            title="Basic information"
            description="Help customers understand what makes your space suitable for their needs."
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Space name">
                  <input
                    className={inputClass}
                    value={form.name}
                    maxLength={160}
                    onChange={(e) => change("name", e.target.value)}
                    placeholder="e.g. The Haven Conference Hall"
                  />
                </Field>
              </div>

              <Field label="Category">
                <select
                  className={inputClass}
                  value={form.category}
                  onChange={(e) => change("category", e.target.value)}
                >
                  {CATEGORIES.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Maximum guest capacity">
                <input
                  type="number"
                  min="1"
                  step="1"
                  className={inputClass}
                  value={form.capacity}
                  onChange={(e) => change("capacity", e.target.value)}
                />
              </Field>

              <div className="sm:col-span-2">
                <Field label="Description">
                  <textarea
                    rows={6}
                    maxLength={5000}
                    className={`${inputClass} resize-y`}
                    value={form.description}
                    onChange={(e) => change("description", e.target.value)}
                    placeholder="Describe the space, its atmosphere, facilities, and ideal uses..."
                  />
                  <p className="mt-2 text-right text-xs text-zinc-500">
                    {form.description.length}/5000
                  </p>
                </Field>
              </div>
            </div>
          </Section>

          <Section
            icon={MapPin}
            title="Location"
            description="Keep the location accurate so customers know where to find your space."
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Street address">
                  <input
                    className={inputClass}
                    value={form.address}
                    onChange={(e) => change("address", e.target.value)}
                    placeholder="Street address"
                  />
                </Field>
              </div>

              <Field label="City">
                <input
                  className={inputClass}
                  value={form.city}
                  onChange={(e) => change("city", e.target.value)}
                  placeholder="Abuja"
                />
              </Field>

              <Field label="State">
                <input
                  className={inputClass}
                  value={form.state}
                  onChange={(e) => change("state", e.target.value)}
                  placeholder="FCT"
                />
              </Field>

              <Field label="Country">
                <input
                  className={inputClass}
                  value={form.country}
                  onChange={(e) => change("country", e.target.value)}
                />
              </Field>

              <Field label="Nearby landmark">
                <input
                  className={inputClass}
                  value={form.landmark}
                  onChange={(e) => change("landmark", e.target.value)}
                  placeholder="Optional"
                />
              </Field>
            </div>
          </Section>

          <Section
            icon={Wallet}
            title="Pricing"
            description="Set the amount customers pay and the minimum booking duration."
          >
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="Pricing model">
                <select
                  className={inputClass}
                  value={form.pricingType}
                  onChange={(e) => change("pricingType", e.target.value)}
                >
                  <option value="hourly">Per hour</option>
                  <option value="daily">Per day</option>
                  <option value="fixed">Fixed price</option>
                </select>
              </Field>

              <Field label="Price (₦)">
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  className={inputClass}
                  value={form.amount}
                  onChange={(e) => change("amount", e.target.value)}
                  placeholder="50000"
                />
              </Field>

              <Field
                label="Minimum hours"
                hint="Used by the booking engine for hourly reservations."
              >
                <input
                  type="number"
                  min="1"
                  step="1"
                  className={inputClass}
                  value={form.minimumHours}
                  onChange={(e) => change("minimumHours", e.target.value)}
                />
              </Field>
            </div>

            <div className="mt-5 rounded-xl border border-violet-500/15 bg-violet-500/5 p-4 text-sm text-zinc-400">
              Prices are entered in naira and converted to kobo before saving, matching your
              backend's pricing structure.
            </div>
          </Section>

          <Section
            icon={Users}
            title="Amenities"
            description="Select the facilities available at your space."
          >
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {AMENITIES.map((amenity) => {
                const checked = form.amenities.includes(amenity);

                return (
                  <label
                    key={amenity}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                      checked
                        ? "border-violet-500/40 bg-violet-500/10 text-white"
                        : "border-white/10 bg-[#111116] text-zinc-400 hover:border-white/20"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAmenity(amenity)}
                      className="accent-violet-600"
                    />
                    {amenity}
                  </label>
                );
              })}
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <input
                className={inputClass}
                value={newAmenity}
                onChange={(e) => setNewAmenity(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addAmenity();
                  }
                }}
                placeholder="Add a custom amenity"
              />
              <button
                type="button"
                onClick={addAmenity}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm font-medium hover:border-violet-500/40"
              >
                <Plus size={16} /> Add
              </button>
            </div>

            {form.amenities.filter((item) => !AMENITIES.includes(item)).length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {form.amenities
                  .filter((item) => !AMENITIES.includes(item))
                  .map((amenity) => (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() =>
                        change(
                          "amenities",
                          form.amenities.filter((item) => item !== amenity)
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-lg bg-violet-500/10 px-3 py-2 text-xs text-violet-300"
                    >
                      {amenity}
                      <XCircle size={13} />
                    </button>
                  ))}
              </div>
            )}
          </Section>

          <Section
            icon={ShieldCheck}
            title="House rules and cancellation"
            description="Make expectations clear before customers reserve your space."
          >
            <div className="space-y-3">
              {form.rules.map((rule, index) => (
                <div
                  key={`${index}-${rule}`}
                  className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-[#111116] px-4 py-3"
                >
                  <p className="text-sm leading-6 text-zinc-300">
                    {index + 1}. {rule}
                  </p>

                  <button
                    type="button"
                    aria-label={`Remove rule ${index + 1}`}
                    onClick={() =>
                      change(
                        "rules",
                        form.rules.filter((_, i) => i !== index)
                      )
                    }
                    className="shrink-0 text-red-400 hover:text-red-300"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                className={inputClass}
                value={newRule}
                onChange={(e) => setNewRule(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addRule();
                  }
                }}
                placeholder="e.g. No smoking indoors"
              />

              <button
                type="button"
                onClick={addRule}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm font-medium hover:border-violet-500/40"
              >
                <Plus size={16} /> Add rule
              </button>
            </div>

            <div className="mt-8 grid gap-5">
              <Field label="Cancellation policy">
                <select
                  className={inputClass}
                  value={form.cancellationPolicy}
                  onChange={(e) => change("cancellationPolicy", e.target.value)}
                >
                  <option value="flexible">Flexible</option>
                  <option value="moderate">Moderate</option>
                  <option value="strict">Strict</option>
                  <option value="custom">Custom</option>
                </select>
              </Field>

              <Field
                label="Cancellation policy details"
                hint="Explain the actual cancellation and refund terms. The policy name alone does not define refund amounts."
              >
                <textarea
                  rows={4}
                  maxLength={1500}
                  className={`${inputClass} resize-y`}
                  value={form.cancellationPolicyDetails}
                  onChange={(e) => change("cancellationPolicyDetails", e.target.value)}
                  placeholder="Explain cancellation deadlines, refund eligibility, and any applicable charges..."
                />
              </Field>
            </div>
          </Section>

          <Section
            icon={ImageIcon}
            title="Space photos"
            description="Show customers what your space looks like. Upload clear, high-quality photos."
          >
            <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-dashed border-violet-500/30 bg-violet-500/5 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">Upload space photos</h3>

                <p className="mt-2 text-xs leading-6 text-zinc-400">
                  JPG, PNG or WEBP. Maximum 5 MB per photo. Up to {MAX_SPACE_IMAGES} photos per
                  listing.
                </p>

                <p className="mt-1 text-xs text-zinc-500">
                  {form.media.length} of {MAX_SPACE_IMAGES} photos selected
                </p>
              </div>

              <label
                className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 ${
                  uploadingImages || form.media.length >= MAX_SPACE_IMAGES
                    ? "cursor-not-allowed opacity-50"
                    : "cursor-pointer"
                }`}
              >
                {uploadingImages ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Plus size={17} />
                    Add photos
                  </>
                )}

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="hidden"
                  disabled={uploadingImages || form.media.length >= MAX_SPACE_IMAGES}
                  onChange={uploadSpaceImages}
                />
              </label>
            </div>

            {uploadingImages && (
              <div
                role="status"
                className="mb-5 flex items-center gap-3 rounded-xl border border-violet-500/20 bg-violet-500/10 px-4 py-3 text-sm text-violet-300"
              >
                <Loader2 size={17} className="animate-spin" />
                {uploadProgress || "Uploading your photos..."}
              </div>
            )}

            {form.media.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {form.media.map((item, index) => (
                  <div
                    key={`${item.publicId || item.url}-${index}`}
                    className="group overflow-hidden rounded-2xl border border-white/10 bg-[#111116]"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-black">
                      {item.type === "video" ? (
                        <video src={item.url} controls className="h-full w-full object-cover" />
                      ) : (
                        <img
                          src={item.url}
                          alt={item.alt || `Space photo ${index + 1}`}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      )}

                      {index === 0 && (
                        <span className="absolute left-3 top-3 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white shadow-lg">
                          Cover photo
                        </span>
                      )}

                      <button
                        type="button"
                        disabled={uploadingImages || saving}
                        onClick={() => removeSpaceImage(index)}
                        aria-label={`Remove photo ${index + 1}`}
                        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg bg-black/75 text-white transition hover:bg-red-600 disabled:opacity-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 p-3">
                      <span className="truncate text-xs text-zinc-400">
                        {index === 0 ? "Main listing photo" : `Photo ${index + 1}`}
                      </span>

                      {index !== 0 && (
                        <button
                          type="button"
                          disabled={uploadingImages || saving}
                          onClick={() => setCoverImage(index)}
                          className="shrink-0 rounded-lg border border-violet-500/25 px-3 py-2 text-xs font-medium text-violet-300 transition hover:bg-violet-500/10 disabled:opacity-50"
                        >
                          Set as cover
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-[#111116] px-6 py-14 text-center">
                <ImageIcon size={36} className="mx-auto mb-4 text-zinc-600" />

                <h3 className="text-sm font-semibold text-white">No space photos yet</h3>

                <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-zinc-500">
                  Add photos of your venue, interior, facilities and surroundings to help customers
                  understand the space.
                </p>
              </div>
            )}

            {form.media.length > 0 && (
              <div className="mt-5 rounded-xl border border-white/10 bg-[#111116] p-4">
                <p className="text-sm font-medium text-zinc-300">Photo management</p>

                <p className="mt-2 text-xs leading-6 text-zinc-500">
                  The first image becomes the listing cover photo. Use "Set as cover" to choose
                  another image. Removing a photo here removes it from the listing when you save
                  your changes.
                </p>
              </div>
            )}

            {dirty && (
              <p className="mt-4 text-xs font-medium text-amber-300">
                You have unsaved changes. Click "Save changes" below to update your listing.
              </p>
            )}
          </Section>

          <Section
            icon={Clock3}
            title="Availability"
            description="Opening hours and blocked periods are managed separately."
          >
            <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-white/10 bg-[#111116] p-5 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-semibold text-white">Weekly opening hours</h3>
                <p className="mt-2 text-sm text-zinc-500">
                  Configure booking times, closed days, and unavailable periods in West Africa Time.
                </p>
              </div>

              <Link
                href={`/spaces/${spaceId}/availability`}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-500"
              >
                Manage availability
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </Section>

          <Section
            icon={Save}
            title="Save and publish"
            description="Choose whether customers can see this listing in the marketplace."
          >
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-white/10 bg-[#111116] p-4">
              <ShieldCheck size={19} className="mt-0.5 shrink-0 text-violet-400" />
              <div>
                <p className="text-sm font-semibold text-white">Publication status</p>
                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  Draft listings remain hidden from public search. Published listings become visible
                  to customers. Always verify your photos, pricing, and availability before
                  publishing.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={saving || uploadingImages}
                onClick={() => saveListing(form.status)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#18181f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#24242d] disabled:opacity-50"
              >
                {saving ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
                Save changes
              </button>

              {form.status === "active" ? (
                <button
                  type="button"
                  disabled={saving || uploadingImages}
                  onClick={() => saveListing("draft")}
                  className="rounded-xl border border-amber-500/30 px-5 py-3 text-sm font-semibold text-amber-300 hover:bg-amber-500/10 disabled:opacity-50"
                >
                  Unpublish listing
                </button>
              ) : (
                <button
                  type="button"
                  disabled={saving || uploadingImages}
                  onClick={() => {
                    if (
                      window.confirm(
                        "Publish this space? It will become visible in the marketplace."
                      )
                    ) {
                      saveListing("active");
                    }
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
                >
                  <CheckCircle2 size={17} />
                  Publish listing
                </button>
              )}
            </div>

            {dirty && <p className="mt-4 text-xs text-amber-300">You have unsaved changes.</p>}
          </Section>
        </div>

        <div className="mt-8 flex justify-between gap-4">
          <Link
            href="/spaces/dashboard"
            className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to dashboard
          </Link>

          <button
            type="button"
            disabled={saving || uploadingImages}
            onClick={() => saveListing(form.status)}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
          >
            <Save size={16} />
            Save changes
          </button>
        </div>
      </div>
    </main>
  );
}
