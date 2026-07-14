"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  CalendarDays,
  ChevronRight,
  CircleAlert,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

import { API_URL, getCurrentUser } from "@/lib/api";

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        router.replace("/login");
        return;
      }

      const currentUser = await getCurrentUser();

      if (!currentUser) {
        throw new Error("Unable to retrieve your profile.");
      }

      setUser(currentUser);
      localStorage.setItem("user", JSON.stringify(currentUser));
    } catch (err) {
      console.error("Profile loading error:", err);

      setError(err?.message || "Unable to load your profile.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("pendingVerificationEmail");

    document.cookie =
      "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; samesite=lax";

    window.location.href = "/";
  };

  const handleDeleteAccount = async () => {
    if (deleting) return;

    setDeleting(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("You are not logged in.");
      }

      const response = await fetch(`${API_URL}/users/me`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete account.");
      }

      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("pendingVerificationEmail");

      document.cookie =
        "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; samesite=lax";

      window.location.href = "/";
    } catch (err) {
      console.error("Delete account error:", err);

      setError(err?.message || "Unable to delete your account.");
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/10 border-t-[#7C3BFF]" />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black px-5 text-white">
        <div className="w-full max-w-md rounded-3xl border border-red-500/20 bg-red-500/[0.06] p-7 text-center">
          <CircleAlert className="mx-auto text-red-400" size={38} />

          <h1 className="mt-5 text-xl font-semibold">Unable to load profile</h1>

          <p className="mt-3 text-sm leading-6 text-white/50">
            {error || "Your account details could not be retrieved."}
          </p>

          <button
            type="button"
            onClick={loadProfile}
            className="mt-6 h-11 rounded-xl bg-white px-5 text-sm font-semibold text-black"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  const firstName = user.name?.split(" ")[0] || "User";

  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-NG", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Unavailable";

  const dashboardPath =
    user.role === "artisan"
      ? "/artisan/dashboard"
      : user.role === "admin"
        ? "/admin/dashboard"
        : "/dashboard/client";

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.14),transparent_42%)]" />

      <div className="pointer-events-none absolute -left-40 top-72 h-96 w-96 rounded-full bg-[#6100FF]/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-3 text-sm font-medium text-[#A98CFF]">
              Account settings
            </p>

            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Your profile
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/45 sm:text-base">
              Manage your personal information, account preferences, and
              security options.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/settings?section=personal")}
            className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] px-5 text-sm font-semibold transition hover:bg-[#6A2EE6]"
          >
            <Pencil size={17} />
            Edit profile
          </button>
        </header>

        {error && (
          <div className="mb-7 flex items-start justify-between gap-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <div className="flex items-start gap-3">
              <CircleAlert className="mt-0.5 shrink-0" size={18} />
              <span>{error}</span>
            </div>

            <button
              type="button"
              onClick={() => setError("")}
              className="shrink-0 text-red-300/60 transition hover:text-red-200"
              aria-label="Dismiss error"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* Main profile content */}
          <div className="space-y-8">
            {/* Profile hero */}
            <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035]">
              <div className="relative h-32 bg-[linear-gradient(120deg,rgba(97,0,255,0.75),rgba(124,59,255,0.15),transparent)]">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_40%)]" />
              </div>

              <div className="relative px-5 pb-7 sm:px-8">
                <div className="-mt-14 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
                    <div className="h-28 w-28 shrink-0 overflow-hidden rounded-3xl border-4 border-[#080808] bg-zinc-900">
                      {user.profileImage ? (
                        <img
                          src={user.profileImage}
                          alt={user.name || "Profile"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-4xl font-semibold text-white/30">
                          {firstName.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>

                    <div className="pb-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-2xl font-semibold sm:text-3xl">
                          {user.name}
                        </h2>

                        {user.isVerified && (
                          <BadgeCheck
                            size={22}
                            className="text-blue-400"
                            aria-label="Verified account"
                          />
                        )}
                      </div>

                      <p className="mt-2 text-sm text-white/45">{user.email}</p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="rounded-full border border-[#7C3BFF]/25 bg-[#7C3BFF]/10 px-3 py-1.5 text-xs capitalize text-[#B59AFF]">
                          {user.role || "User"}
                        </span>

                        <span
                          className={`rounded-full border px-3 py-1.5 text-xs ${
                            user.profileCompleted
                              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                              : "border-amber-500/20 bg-amber-500/10 text-amber-300"
                          }`}
                        >
                          {user.profileCompleted
                            ? "Profile completed"
                            : "Setup required"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Account summary */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <SummaryCard
                icon={CalendarDays}
                label="Member since"
                value={memberSince}
              />

              <SummaryCard
                icon={ShieldCheck}
                label="Verification"
                value={user.isVerified ? "Verified" : "Not verified"}
                accent={user.isVerified ? "green" : "amber"}
              />

              <SummaryCard
                icon={UserRound}
                label="Account type"
                value={user.role || "User"}
                accent="purple"
              />

              <SummaryCard
                icon={CheckCircleStatusIcon}
                label="Profile status"
                value={user.profileCompleted ? "Complete" : "Incomplete"}
                accent={user.profileCompleted ? "green" : "amber"}
              />
            </section>

            {/* Personal information */}
            <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
              <div className="mb-7">
                <h2 className="text-xl font-semibold">Personal information</h2>

                <p className="mt-2 text-sm text-white/40">
                  Details used to personalise your DemandPoint experience.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <ProfileDetail
                  icon={UserRound}
                  label="Full name"
                  value={user.name}
                />

                <ProfileDetail
                  icon={Mail}
                  label="Email address"
                  value={user.email}
                  preserveCase
                />

                <ProfileDetail
                  icon={Phone}
                  label="Phone number"
                  value={user.phone}
                  preserveCase
                />

                <ProfileDetail
                  icon={MapPin}
                  label="Location"
                  value={user.location}
                  preserveCase
                />
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-black/30 p-5">
                <p className="text-xs text-white/35">About</p>

                <p className="mt-3 text-sm leading-7 text-white/65">
                  {user.bio || "No bio has been added yet."}
                </p>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-8">
            {/* Quick actions */}
            <section>
              <div className="mb-4">
                <h2 className="text-xl font-semibold">Quick actions</h2>

                <p className="mt-1 text-sm text-white/35">
                  Access common account options.
                </p>
              </div>

              <div className="space-y-3">
                <ProfileAction
                  icon={Pencil}
                  title="Edit profile"
                  description="Update your photo and personal details."
                  onClick={() => router.push("/settings")}
                />

                <ProfileAction
                  icon={LayoutDashboard}
                  title="Dashboard"
                  description="Return to your account workspace."
                  onClick={() => router.push(dashboardPath)}
                />

                {user.role === "client" && (
                  <ProfileAction
                    icon={CalendarDays}
                    title="My bookings"
                    description="View and manage service requests."
                    onClick={() => router.push("/bookings")}
                  />
                )}

                <ProfileAction
                  icon={ShoppingBag}
                  title="Marketplace"
                  description="Browse products and marketplace listings."
                  onClick={() => router.push("/marketplace")}
                />

                <ProfileAction
                  icon={LogOut}
                  title="Logout"
                  description="Securely sign out of your account."
                  onClick={logout}
                  danger
                />
              </div>
            </section>

            {/* Danger zone */}
            <section>
              <p className="mb-4 text-sm font-medium uppercase tracking-[0.18em] text-red-400">
                Danger zone
              </p>

              <div className="rounded-3xl border border-red-500/20 bg-red-500/[0.05] p-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-500/10 text-red-400">
                  <Trash2 size={20} />
                </div>

                <h3 className="mt-5 text-lg font-semibold text-red-300">
                  Delete account
                </h3>

                <p className="mt-2 text-sm leading-6 text-white/45">
                  Permanently remove your account, profile, bookings, portfolio,
                  and associated data.
                </p>

                <button
                  type="button"
                  onClick={() => setShowDeleteModal(true)}
                  className="mt-5 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-red-600 text-sm font-semibold transition hover:bg-red-700"
                >
                  <Trash2 size={17} />
                  Delete my account
                </button>
              </div>
            </section>
          </aside>
        </div>
      </div>

      {showDeleteModal && (
        <DeleteAccountModal
          deleting={deleting}
          onClose={() => {
            if (!deleting) {
              setShowDeleteModal(false);
            }
          }}
          onConfirm={handleDeleteAccount}
        />
      )}
    </main>
  );
}

function SummaryCard({ icon: Icon, label, value, accent = "neutral" }) {
  const styles = {
    neutral: "border-white/10 bg-white/[0.035] text-white/70",
    green: "border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-300",
    amber: "border-amber-500/20 bg-amber-500/[0.07] text-amber-300",
    purple: "border-[#7C3BFF]/20 bg-[#7C3BFF]/10 text-[#B59AFF]",
  };

  return (
    <div className={`rounded-2xl border p-5 ${styles[accent]}`}>
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5">
        <Icon size={19} />
      </div>

      <p className="mt-5 text-xs text-white/35">{label}</p>

      <p className="mt-2 line-clamp-2 text-sm font-semibold capitalize text-white">
        {value || "Unavailable"}
      </p>
    </div>
  );
}

function ProfileDetail({ icon: Icon, label, value, preserveCase = false }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-black/30 p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-white/35">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-white/35">{label}</p>

        <p
          className={`mt-2 break-words text-sm font-medium text-white/75 ${
            preserveCase ? "" : "capitalize"
          }`}
        >
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

function ProfileAction({
  icon: Icon,
  title,
  description,
  onClick,
  danger = false,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-full cursor-pointer items-center gap-4 rounded-2xl border p-4 text-left transition ${
        danger
          ? "border-red-500/15 bg-red-500/[0.05] hover:border-red-500/25 hover:bg-red-500/10"
          : "border-white/10 bg-white/[0.035] hover:border-[#7C3BFF]/30 hover:bg-white/[0.055]"
      }`}
    >
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
          danger
            ? "bg-red-500/10 text-red-300"
            : "bg-[#7C3BFF]/10 text-[#A98CFF]"
        }`}
      >
        <Icon size={20} />
      </div>

      <div className="min-w-0 flex-1">
        <p className={`font-medium ${danger ? "text-red-300" : "text-white"}`}>
          {title}
        </p>

        <p
          className={`mt-1 text-sm leading-5 ${
            danger ? "text-red-300/50" : "text-white/35"
          }`}
        >
          {description}
        </p>
      </div>

      <ChevronRight
        size={18}
        className={`shrink-0 transition group-hover:translate-x-0.5 ${
          danger ? "text-red-300/30" : "text-white/20"
        }`}
      />
    </button>
  );
}

function DeleteAccountModal({ deleting, onClose, onConfirm }) {
  return (
    <div className="fixed inset-0 z-[400] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#111111] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-400">
            <Trash2 size={25} />
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/5 text-white/45 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close delete account modal"
          >
            <X size={18} />
          </button>
        </div>

        <h2 className="mt-6 text-2xl font-semibold">Delete your account?</h2>

        <p className="mt-4 text-sm leading-7 text-white/55">
          This will permanently remove your DemandPoint account, profile,
          bookings, portfolio items, orders, and associated information.
        </p>

        <div className="mt-5 rounded-2xl border border-red-500/15 bg-red-500/[0.06] px-4 py-3 text-sm text-red-300">
          This action cannot be undone.
        </div>

        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="h-12 flex-1 cursor-pointer rounded-2xl border border-white/10 bg-white/5 font-medium text-white/70 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-red-600 font-semibold transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deleting ? (
              <>
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={17} />
                Delete permanently
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function CheckCircleStatusIcon(props) {
  return <ShieldCheck {...props} />;
}
