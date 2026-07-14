"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  CircleAlert,
  Mail,
  MapPin,
  Phone,
  Save,
  Trash2,
  UserRound,
} from "lucide-react";

import { API_URL } from "@/lib/api";
import SearchableSelect from "@/components/SearchableSelect";
import { nigerianStates } from "@/lib/nigerianStates";

const CLOUDINARY_UPLOAD_URL =
  "https://api.cloudinary.com/v1_1/drixqvlox/image/upload";

const CLOUDINARY_UPLOAD_PRESET = "demandpoint_uploads";
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export default function PersonalInformation({ user, onUserUpdated }) {
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    location: "",
    bio: "",
    profileImage: "",
  });

  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setForm({
      name: user?.name || "",
      phone: user?.phone || "",
      location: user?.location || "",
      bio: user?.bio || "",
      profileImage: user?.profileImage || "",
    });

    setPreview(user?.profileImage || "");
  }, [user]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setError("");
    setSuccess("");

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleImageSelection = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setSuccess("");

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("Profile images must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    const temporaryPreview = URL.createObjectURL(file);
    setPreview(temporaryPreview);
    setUploadingImage(true);

    try {
      const uploadData = new FormData();

      uploadData.append("file", file);
      uploadData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

      const response = await fetch(CLOUDINARY_UPLOAD_URL, {
        method: "POST",
        body: uploadData,
      });

      const data = await response.json();

      if (!response.ok || !data.secure_url) {
        throw new Error(
          data?.error?.message || "Unable to upload profile image.",
        );
      }

      setForm((current) => ({
        ...current,
        profileImage: data.secure_url,
      }));

      setPreview(data.secure_url);
      setSuccess("Profile image uploaded. Save your changes to apply it.");
    } catch (err) {
      console.error("Profile image upload error:", err);

      setPreview(form.profileImage || user?.profileImage || "");
      setError(err.message || "Unable to upload profile image.");
    } finally {
      setUploadingImage(false);
      event.target.value = "";
      URL.revokeObjectURL(temporaryPreview);
    }
  };

  const removeImage = () => {
    setPreview("");

    setForm((current) => ({
      ...current,
      profileImage: "",
    }));

    setSuccess("");
    setError("");
  };

  const validateForm = () => {
    if (!form.name.trim()) {
      return "Your full name is required.";
    }

    if (form.name.trim().length < 2) {
      return "Please enter a valid full name.";
    }

    if (!form.phone.trim()) {
      return "Your phone number is required.";
    }

    if (!form.location.trim()) {
      return "Please select your location.";
    }

    if (form.bio.length > 500) {
      return "Your bio must not exceed 500 characters.";
    }

    return null;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving || uploadingImage) return;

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

      const response = await fetch(`${API_URL}/users/me`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          location: form.location.trim(),
          bio: form.bio.trim(),
          profileImage: form.profileImage,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update your profile.");
      }

      localStorage.setItem("user", JSON.stringify(data));
      onUserUpdated?.(data);

      setForm({
        name: data.name || "",
        phone: data.phone || "",
        location: data.location || "",
        bio: data.bio || "",
        profileImage: data.profileImage || "",
      });

      setPreview(data.profileImage || "");
      setSuccess("Your personal information has been updated.");
    } catch (err) {
      console.error("Update personal information error:", err);

      setError(err.message || "Unable to save your changes.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
      <div className="mb-7">
        <h2 className="text-2xl font-semibold">Personal information</h2>

        <p className="mt-2 text-sm leading-6 text-white/45">
          Update your identity, contact details, profile photo, and information
          visible across DemandPoint.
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
        {/* Profile image */}
        <div className="mb-7 rounded-3xl border border-white/10 bg-black/30 p-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => !uploadingImage && fileInputRef.current?.click()}
              disabled={uploadingImage}
              className="group relative mx-auto h-28 w-28 shrink-0 cursor-pointer overflow-hidden rounded-3xl border border-white/10 bg-white/5 sm:mx-0"
            >
              {preview ? (
                <img
                  src={preview}
                  alt={form.name || "Profile preview"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-white/25">
                  <UserRound size={38} />
                </div>
              )}

              <div className="absolute inset-0 flex items-center justify-center bg-black/65 opacity-0 transition group-hover:opacity-100">
                {uploadingImage ? (
                  <span className="h-6 w-6 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                ) : (
                  <Camera size={23} />
                )}
              </div>
            </button>

            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-semibold">Profile picture</h3>

              <p className="mt-2 text-sm leading-6 text-white/40">
                Upload a clear JPG, PNG, or WEBP image. Maximum size: 5 MB.
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-3 sm:justify-start">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingImage}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {uploadingImage ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/20 border-t-black" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Camera size={16} />
                      Choose image
                    </>
                  )}
                </button>

                {preview && (
                  <button
                    type="button"
                    onClick={removeImage}
                    disabled={uploadingImage}
                    className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/[0.06] px-4 text-sm text-red-300 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Trash2 size={15} />
                    Remove
                  </button>
                )}
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageSelection}
              className="hidden"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" icon={UserRound}>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              className="h-14 w-full rounded-2xl border border-white/10 bg-black/40 pl-12 pr-4 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10"
            />
          </Field>

          <Field label="Email address" icon={Mail}>
            <input
              value={user?.email || ""}
              disabled
              className="h-14 w-full cursor-not-allowed rounded-2xl border border-white/10 bg-white/[0.025] pl-12 pr-4 text-white/45 outline-none"
            />
          </Field>

          <Field label="Phone number" icon={Phone}>
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="e.g. 0812 345 6789"
              className="h-14 w-full rounded-2xl border border-white/10 bg-black/40 pl-12 pr-4 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10"
            />
          </Field>

          <div>
            <SearchableSelect
              label="Location"
              placeholder="Search for your state..."
              options={nigerianStates}
              value={form.location}
              onChange={(value) => {
                setError("");
                setSuccess("");

                setForm((current) => ({
                  ...current,
                  location: value,
                }));
              }}
            />
          </div>
        </div>

        <div className="mt-5">
          <label className="mb-2 block text-sm font-medium text-white/70">
            Bio
          </label>

          <textarea
            name="bio"
            value={form.bio}
            onChange={handleChange}
            maxLength={500}
            rows={6}
            placeholder="Tell people a little about yourself..."
            className="w-full resize-none rounded-2xl border border-white/10 bg-black/40 px-4 py-4 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10"
          />

          <p className="mt-2 text-right text-xs text-white/30">
            {form.bio.length}/500
          </p>
        </div>

        <div className="mt-7 flex justify-end">
          <button
            type="submit"
            disabled={saving || uploadingImage}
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
                Save changes
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}

function Field({ label, icon: Icon, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-white/70">
        {label}
      </label>

      <div className="relative">
        <Icon
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-white/30"
        />

        {children}
      </div>
    </div>
  );
}
