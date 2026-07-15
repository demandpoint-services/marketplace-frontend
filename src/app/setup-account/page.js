"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL, getCurrentUser } from "@/lib/api";
import SearchableSelect from "@/components/SearchableSelect";
import { nigerianStates } from "@/lib/nigerianStates";
import { artisanCategories } from "@/lib/artisanCategories";

const API = API_URL;

export default function SetupAccount() {
  const router = useRouter();
  const fileRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [roleLocked, setRoleLocked] = useState(false);
  const [preview, setPreview] = useState("");

  const [form, setForm] = useState({
    role: "",
    phone: "",
    location: "",
    bio: "",
    profileImage: "",
    category: "",
  });

  useEffect(() => {
    async function loadProfile() {
      try {
        const user = await getCurrentUser();

        if (!user) {
          router.replace("/login");
          return;
        }

        localStorage.setItem("user", JSON.stringify(user));

        // Unverified users must verify first 
        if (user.isVerified !== true) {
          localStorage.setItem("pendingVerificationEmail", user.email);
          router.replace("/verify-email");
          return;
        }

        localStorage.removeItem("pendingVerificationEmail");

        // Prevent completed users from repeating setup
        if (user.profileCompleted) {
          if (user.role === "admin") {
            router.replace("/admin/dashboard");
            return;
          }

          if (user.role === "artisan") {
            router.replace("/artisan/dashboard");
            return;
          }

          router.replace("/dashboard/client");
          return;
        }

        setRoleLocked(Boolean(user.role));

        setForm({
          role: user.role || "",
          phone: user.phone || "",
          location: user.location || "",
          bio: user.bio || "",
          profileImage: user.profileImage || "",
          category: "",
        });

        setPreview(user.profileImage || "");
      } catch (err) {
        console.error("Unable to load account:", err);
        router.replace("/login");
      }
    }

    loadProfile();
  }, [router]);

  const Spinner = () => (
    <div className="h-5 w-5 rounded-full border-2 border-white/20 border-t-white animate-spin" />
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const selectRole = (role) => {
    if (roleLocked) return;

    setForm((prev) => ({
      ...prev,
      role,
    }));
  };

  const handleImagePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      setPreview(reader.result);
    };

    reader.readAsDataURL(file);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "demandpoint_uploads");

    setUploadingImage(true);

    try {
      const res = await fetch(
        "https://api.cloudinary.com/v1_1/drixqvlox/image/upload",
        {
          method: "POST",
          body: formData,
        },
      );

      const data = await res.json();

      if (!res.ok || !data.secure_url) {
        alert(data.error?.message || "Image upload failed");
        return;
      }

      setForm((prev) => ({
        ...prev,
        profileImage: data.secure_url,
      }));
    } catch (err) {
      console.error(err);
      alert("Image upload failed");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.role) {
      alert("Please select an account type.");
      return;
    }

    if (form.role === "artisan" && !form.category.trim()) {
      alert("Please select your profession.");
      return;
    }

    if (uploadingImage) {
      alert("Please wait until your profile image finishes uploading.");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${API}/users/setup-account`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to complete setup");
        return;
      }

      localStorage.setItem("user", JSON.stringify(data.user));

      if (data.user.role === "artisan") {
        router.replace("/artisan/dashboard");
      } else if (data.user.role === "admin") {
        router.replace("/admin/dashboard");
      } else {
        router.replace("/dashboard/client");
      }
    } catch (err) {
      console.error(err);
      alert("Server error");
    } finally {
      setLoading(false);
    }
  };

  const roleOptions = [
    {
      value: "client",
      title: "Client",
      description:
        "I want to hire artisans, book services, or manage requests.",
      icon: "👤",
    },
    {
      value: "artisan",
      title: "Artisan",
      description:
        "I want to offer my skills, receive bookings, and grow my work.",
      icon: "🛠️",
    },
  ];

  return (
    <main className="min-h-screen bg-black text-white relative overflow-hidden px-5">
      {/* Background Glow */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#6100FF]/25 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-96 w-96 rounded-full bg-[#7C3BFF]/10 blur-3xl" />

      <section className="relative mx-auto min-h-screen w-full max-w-6xl pt-28 pb-32">
        <div className="grid w-full gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          {/* Left Content */}
          <div className="hidden lg:block">
            <div className="mb-6 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/60 backdrop-blur">
              DemandPoint Account Setup
            </div>

            <h1 className="max-w-xl text-5xl font-semibold tracking-tight">
              Complete your profile and start using DemandPoint.
            </h1>

            <p className="mt-5 max-w-md text-white/55 leading-7">
              Add the important details that help us personalize your
              experience, connect you to the right people, and build more trust
              on the platform.
            </p>

            <div className="mt-8 grid max-w-md gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="font-medium">Verified profile experience</p>
                <p className="mt-1 text-sm text-white/45">
                  Your profile details help clients and artisans feel safer
                  interacting with you.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="font-medium">Better recommendations</p>
                <p className="mt-1 text-sm text-white/45">
                  Your account type and location help DemandPoint show relevant
                  services, bookings, and opportunities.
                </p>
              </div>
            </div>
          </div>

          {/* Form Card */}
          <div className="mx-auto w-full max-w-2xl">
            <div className="mb-8 lg:hidden">
              <div className="mb-4 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/60">
                DemandPoint Account Setup
              </div>

              <h1 className="text-4xl font-semibold tracking-tight">
                Complete Your Account
              </h1>

              <p className="mt-3 text-white/50">
                Add a few details to personalize your DemandPoint account.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-[#6100FF]/10 backdrop-blur-xl md:p-7"
            >
              {/* Profile Image */}
              <div className="mb-7 rounded-2xl border border-white/10 bg-black/40 p-5">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => !uploadingImage && fileRef.current?.click()}
                    disabled={uploadingImage}
                    className="group relative mx-auto h-28 w-28 shrink-0 overflow-hidden rounded-full border border-white/15 bg-white/10 sm:mx-0"
                  >
                    {preview ? (
                      <img
                        src={preview}
                        alt="Profile preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center text-white/50">
                        <span className="text-3xl">📷</span>
                        <span className="mt-1 text-xs">Upload</span>
                      </div>
                    )}

                    <div className="cursor-pointer absolute inset-0 flex items-center justify-center bg-black/60 text-xs font-medium opacity-0 transition group-hover:opacity-100">
                      {uploadingImage ? "Uploading..." : "Change Photo"}
                    </div>
                  </button>

                  <div className="text-center sm:text-left">
                    <h2 className="text-lg font-semibold">Profile Picture</h2>
                    <p className="mt-1 text-sm text-white/45">
                      Upload a clear image so people can recognize you easily.
                    </p>

                    <div className="mt-4 flex flex-wrap justify-center gap-3 sm:justify-start">
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        disabled={uploadingImage}
                        className="cursor-pointer rounded-xl bg-white px-4 py-2 text-sm font-medium text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {uploadingImage ? "Uploading..." : "Choose Image"}
                      </button>

                      {preview && (
                        <button
                          type="button"
                          onClick={() => {
                            setPreview("");
                            setForm((prev) => ({
                              ...prev,
                              profileImage: "",
                            }));
                          }}
                          disabled={uploadingImage}
                          className="rounded-xl border border-white/10 px-4 py-2 text-sm text-white/60 transition hover:bg-white/5 hover:text-white"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    <p className="mt-3 text-xs text-white/35">
                      JPG, PNG or WEBP accepted.
                    </p>
                  </div>

                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImagePick}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Account Type */}
              <div className="mb-6">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <label className="text-sm font-medium text-white">
                      Select Account Type
                    </label>
                    <p className="mt-1 text-xs text-white/40">
                      Choose how you want to use DemandPoint.
                    </p>
                  </div>

                  {roleLocked && (
                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/45">
                      Locked
                    </span>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {roleOptions.map((option) => {
                    const selected = form.role === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => selectRole(option.value)}
                        disabled={roleLocked}
                        className={`rounded-2xl border p-4 text-left transition ${
                          selected
                            ? "border-[#7C3BFF] bg-[#7C3BFF]/15 shadow-lg shadow-[#6100FF]/10"
                            : "border-white/10 bg-black/40 hover:border-white/20 hover:bg-white/[0.04]"
                        } ${
                          roleLocked
                            ? "cursor-not-allowed opacity-80"
                            : "cursor-pointer"
                        }`}
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-xl">
                            {option.icon}
                          </span>

                          <span
                            className={`h-5 w-5 rounded-full border ${
                              selected
                                ? "border-[#7C3BFF] bg-[#7C3BFF]"
                                : "border-white/20"
                            }`}
                          >
                            {selected && (
                              <span className="flex h-full w-full items-center justify-center text-[10px]">
                                ✓
                              </span>
                            )}
                          </span>
                        </div>

                        <h3 className="font-semibold">{option.title}</h3>
                        <p className="mt-1 text-sm leading-5 text-white/45">
                          {option.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Category */}
              {form.role === "artisan" && (
                <div className="mb-6">
                  <SearchableSelect
                    label="Profession"
                    placeholder="Search for your profession..."
                    options={artisanCategories}
                    value={form.category}
                    onChange={(value) =>
                      setForm((prev) => ({
                        ...prev,
                        category: value,
                      }))
                    }
                  />

                  <p className="mt-2 text-xs text-white/35">
                    Select the main service you provide. You can add more skills
                    later.
                  </p>
                </div>
              )}

              <div className="space-y-5">
                {/* Phone */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-white/80">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    name="phone"
                    placeholder="e.g. 0812 345 6789"
                    value={form.phone}
                    onChange={handleChange}
                    className="w-full rounded-2xl border border-white/10 bg-black/50 px-4 py-3 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10"
                    required
                  />
                </div>

                {/* Location */}
                <div>
                  <SearchableSelect
                    label="Location"
                    placeholder="Search for your state..."
                    options={nigerianStates}
                    value={form.location}
                    onChange={(value) =>
                      setForm((prev) => ({
                        ...prev,
                        location: value,
                      }))
                    }
                  />
                </div>

                {/* Bio */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-white/80">
                    Bio
                  </label>
                  <textarea
                    name="bio"
                    placeholder={
                      form.role === "artisan"
                        ? "Tell clients about your skills, experience, and services..."
                        : "Tell us a little about yourself..."
                    }
                    value={form.bio}
                    onChange={handleChange}
                    className="h-32 w-full resize-none rounded-2xl border border-white/10 bg-black/50 px-4 py-3 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || uploadingImage}
                className={`cursor-pointer mt-7 flex w-full items-center justify-center rounded-2xl py-4 font-semibold transition ${
                  loading || uploadingImage
                    ? "cursor-not-allowed bg-zinc-700 text-white/60"
                    : "bg-[#7C3BFF] text-white shadow-lg shadow-[#6100FF]/20 hover:bg-[#6931d7]"
                }`}
              >
                {loading ? (
                  <Spinner />
                ) : uploadingImage ? (
                  "Uploading Image..."
                ) : (
                  "Complete Setup"
                )}
              </button>

              <p className="mt-4 text-center text-xs text-white/35">
                You can update most of these details later from your profile
                settings.
              </p>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
