"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  BriefcaseBusiness,
  CheckCircle2,
  CircleAlert,
  Clock3,
  MapPin,
  Plus,
  Save,
  Trash2,
  WalletCards,
  X,
} from "lucide-react";

import { API_URL } from "@/lib/api";
import { artisanCategories } from "@/lib/artisanCategories";
import { nigerianStates } from "@/lib/nigerianStates";

export default function ProfessionalInformation({ profile, onProfileUpdated }) {
  const [form, setForm] = useState({
    category: "",
    skills: [],
    minimumCharge: "",
    hourlyRate: "",
    yearsOfExperience: "",
    serviceAreas: [],
    available: true,
    responseTime: "",
  });

  const [skillInput, setSkillInput] = useState("");
  const [serviceAreaInput, setServiceAreaInput] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setForm({
      category: profile?.category || "",
      skills: Array.isArray(profile?.skills) ? profile.skills : [],
      minimumCharge:
        profile?.minimumCharge !== undefined
          ? String(profile.minimumCharge)
          : "",
      hourlyRate:
        profile?.hourlyRate !== undefined ? String(profile.hourlyRate) : "",
      yearsOfExperience:
        profile?.yearsOfExperience !== undefined
          ? String(profile.yearsOfExperience)
          : "",
      serviceAreas: Array.isArray(profile?.serviceAreas)
        ? profile.serviceAreas
        : [],
      available: profile?.available !== false,
      responseTime:
        profile?.responseTime || "Usually responds within a few hours",
    });
  }, [profile]);

  const categoryOptions = useMemo(() => {
    if (!Array.isArray(artisanCategories)) return [];

    return artisanCategories
      .map((category) =>
        typeof category === "string"
          ? category
          : category?.value || category?.label || category?.name,
      )
      .filter(Boolean);
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setError("");
    setSuccess("");

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const addSkill = () => {
    const skill = skillInput.trim();

    if (!skill) return;

    if (
      form.skills.some((item) => item.toLowerCase() === skill.toLowerCase())
    ) {
      setError("That skill has already been added.");
      return;
    }

    if (form.skills.length >= 10) {
      setError("You can add a maximum of 10 skills.");
      return;
    }

    setForm((current) => ({
      ...current,
      skills: [...current.skills, skill],
    }));

    setSkillInput("");
    setError("");
    setSuccess("");
  };

  const removeSkill = (skill) => {
    setForm((current) => ({
      ...current,
      skills: current.skills.filter((item) => item !== skill),
    }));
  };

  const addServiceArea = () => {
    const area = serviceAreaInput.trim();

    if (!area) return;

    if (
      form.serviceAreas.some(
        (item) => item.toLowerCase() === area.toLowerCase(),
      )
    ) {
      setError("That service area has already been added.");
      return;
    }

    if (form.serviceAreas.length >= 10) {
      setError("You can add a maximum of 10 service areas.");
      return;
    }

    setForm((current) => ({
      ...current,
      serviceAreas: [...current.serviceAreas, area],
    }));

    setServiceAreaInput("");
    setError("");
    setSuccess("");
  };

  const removeServiceArea = (area) => {
    setForm((current) => ({
      ...current,
      serviceAreas: current.serviceAreas.filter((item) => item !== area),
    }));
  };

  const validateForm = () => {
    if (!form.category.trim()) {
      return "Please select your primary profession.";
    }

    if (
      Number(form.minimumCharge) < 0 ||
      Number(form.hourlyRate) < 0 ||
      Number(form.yearsOfExperience) < 0
    ) {
      return "Pricing and experience values cannot be negative.";
    }

    if (Number(form.yearsOfExperience) > 80) {
      return "Please enter a valid number of years of experience.";
    }

    return null;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("You are not logged in.");
      }

      const response = await fetch(`${API_URL}/artisans`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          category: form.category.trim(),
          skills: form.skills,
          minimumCharge: Number(form.minimumCharge) || 0,
          hourlyRate: Number(form.hourlyRate) || 0,
          yearsOfExperience: Number(form.yearsOfExperience) || 0,
          serviceAreas: form.serviceAreas,
          available: form.available,
          responseTime:
            form.responseTime.trim() || "Usually responds within a few hours",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update professional profile.",
        );
      }

      onProfileUpdated?.(data);
      setSuccess("Your professional information has been updated.");
    } catch (err) {
      console.error("Update professional profile error:", err);

      setError(err.message || "Unable to save professional information.");
    } finally {
      setSaving(false);
    }
  };

  if (!profile) {
    return (
      <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-7 text-center">
        <BriefcaseBusiness size={36} className="mx-auto text-white/20" />

        <h2 className="mt-5 text-xl font-semibold">
          Professional profile unavailable
        </h2>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/40">
          Your artisan profile could not be retrieved. Refresh the page or
          complete your artisan account setup.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
      <div className="mb-7">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-semibold">Professional information</h2>

          {profile.verified && (
            <BadgeCheck size={21} className="text-blue-400" />
          )}
        </div>

        <p className="mt-2 text-sm leading-6 text-white/45">
          Manage your profession, pricing, experience, skills, service areas,
          and availability.
        </p>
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

      <form onSubmit={handleSubmit}>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-medium text-white/70">
              Primary profession
            </label>

            <div className="relative">
              <BriefcaseBusiness
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
              />

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="h-14 w-full appearance-none rounded-2xl border border-white/10 bg-black/40 pl-12 pr-4 text-white outline-none transition focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10"
              >
                <option value="">Select your profession</option>

                {categoryOptions.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}

                {form.category && !categoryOptions.includes(form.category) && (
                  <option value={form.category}>{form.category}</option>
                )}
              </select>
            </div>
          </div>

          <NumberField
            icon={WalletCards}
            label="Minimum charge"
            name="minimumCharge"
            value={form.minimumCharge}
            onChange={handleChange}
            placeholder="e.g. 5000"
            prefix="₦"
          />

          <NumberField
            icon={Clock3}
            label="Hourly rate"
            name="hourlyRate"
            value={form.hourlyRate}
            onChange={handleChange}
            placeholder="e.g. 3000"
            prefix="₦"
          />

          <NumberField
            icon={BriefcaseBusiness}
            label="Years of experience"
            name="yearsOfExperience"
            value={form.yearsOfExperience}
            onChange={handleChange}
            placeholder="e.g. 5"
          />

          <div>
            <label className="mb-2 block text-sm font-medium text-white/70">
              Response time
            </label>

            <div className="relative">
              <Clock3
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
              />

              <select
                name="responseTime"
                value={form.responseTime}
                onChange={handleChange}
                className="h-14 w-full appearance-none rounded-2xl border border-white/10 bg-black/40 pl-12 pr-4 text-white outline-none transition focus:border-[#7C3BFF]"
              >
                <option value="Usually responds within an hour">
                  Usually responds within an hour
                </option>

                <option value="Usually responds within a few hours">
                  Usually responds within a few hours
                </option>

                <option value="Usually responds within one day">
                  Usually responds within one day
                </option>

                <option value="Usually responds within two days">
                  Usually responds within two days
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* Availability */}
        <div className="mt-6 flex items-center justify-between gap-5 rounded-2xl border border-white/10 bg-black/30 p-5">
          <div>
            <p className="font-medium">Available for new bookings</p>

            <p className="mt-1 text-sm leading-6 text-white/40">
              Clients can send booking requests while this option is enabled.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={form.available}
            onClick={() =>
              setForm((current) => ({
                ...current,
                available: !current.available,
              }))
            }
            className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition ${
              form.available ? "bg-[#7C3BFF]" : "bg-white/15"
            }`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                form.available ? "left-6" : "left-1"
              }`}
            />
          </button>
        </div>

        {/* Skills */}
        <TagEditor
          title="Skills and services"
          description="Add specific services or abilities clients can hire you for."
          values={form.skills}
          inputValue={skillInput}
          onInputChange={setSkillInput}
          onAdd={addSkill}
          onRemove={removeSkill}
          placeholder="e.g. Electrical installation"
          icon={Plus}
        />

        {/* Service areas */}
        <div className="mt-7">
          <label className="mb-2 block text-sm font-medium text-white/70">
            Service areas
          </label>

          <p className="mb-4 text-sm leading-6 text-white/40">
            Add the states or areas where you are willing to accept bookings.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <MapPin
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
              />

              <select
                value={serviceAreaInput}
                onChange={(event) => setServiceAreaInput(event.target.value)}
                className="h-12 w-full appearance-none rounded-2xl border border-white/10 bg-black/40 pl-12 pr-4 text-white outline-none transition focus:border-[#7C3BFF]"
              >
                <option value="">Select a state</option>

                {nigerianStates.map((state) => {
                  const value =
                    typeof state === "string"
                      ? state
                      : state?.value || state?.label;

                  return (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  );
                })}
              </select>
            </div>

            <button
              type="button"
              onClick={addServiceArea}
              disabled={!serviceAreaInput}
              className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-white px-5 text-sm font-semibold text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus size={17} />
              Add area
            </button>
          </div>

          {form.serviceAreas.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {form.serviceAreas.map((area) => (
                <Tag
                  key={area}
                  value={area}
                  onRemove={() => removeServiceArea(area)}
                />
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] px-6 text-sm font-semibold transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-white/50 sm:w-auto"
          >
            {saving ? (
              <>
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                Saving changes...
              </>
            ) : (
              <>
                <Save size={17} />
                Save professional details
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}

function NumberField({
  icon: Icon,
  label,
  name,
  value,
  onChange,
  placeholder,
  prefix,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-white/70">
        {label}
      </label>

      <div className="relative">
        {prefix ? (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-white/30">
            {prefix}
          </span>
        ) : (
          <Icon
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
          />
        )}

        <input
          type="number"
          min="0"
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="h-14 w-full rounded-2xl border border-white/10 bg-black/40 pl-12 pr-4 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10"
        />
      </div>
    </div>
  );
}

function TagEditor({
  title,
  description,
  values,
  inputValue,
  onInputChange,
  onAdd,
  onRemove,
  placeholder,
}) {
  return (
    <div className="mt-7">
      <label className="mb-2 block text-sm font-medium text-white/70">
        {title}
      </label>

      <p className="mb-4 text-sm leading-6 text-white/40">{description}</p>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={inputValue}
          onChange={(event) => onInputChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              onAdd();
            }
          }}
          placeholder={placeholder}
          className="h-12 flex-1 rounded-2xl border border-white/10 bg-black/40 px-4 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF]"
        />

        <button
          type="button"
          onClick={onAdd}
          disabled={!inputValue.trim()}
          className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-white px-5 text-sm font-semibold text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus size={17} />
          Add skill
        </button>
      </div>

      {values.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {values.map((value) => (
            <Tag key={value} value={value} onRemove={() => onRemove(value)} />
          ))}
        </div>
      )}
    </div>
  );
}

function Tag({ value, onRemove }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/65">
      {value}

      <button
        type="button"
        onClick={onRemove}
        className="cursor-pointer text-white/30 transition hover:text-red-300"
        aria-label={`Remove ${value}`}
      >
        <X size={14} />
      </button>
    </span>
  );
}
