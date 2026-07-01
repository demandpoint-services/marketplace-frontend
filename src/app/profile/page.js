"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL, getCurrentUser, deleteMyAccount } from "@/lib/api";

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    document.cookie = "token=; Max-Age=0; path=/";
    window.location.href = "/";
    // Refresh Next.js router cache
    router.replace("/");
    router.refresh();
  };

  const handleDeleteAccount = async () => {
    try {
      setDeleting(true);

      const token = localStorage.getItem("token");

      const res = await fetch(`${API_URL}/users/me`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Failed to delete account");
        return;
      }

      localStorage.removeItem("token");
      localStorage.removeItem("user");
      document.cookie = "token=; Max-Age=0; path=/";

      router.push("/");
    } catch (err) {
      console.error(err);
      alert("Server error");
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  useEffect(() => {
    async function loadProfile() {
      try {
        const user = await getCurrentUser();
        console.log(user);
        setUser(user);
        localStorage.setItem("user", JSON.stringify(user));
      } catch (err) {
        console.error(err);
        router.push("/login");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="h-12 w-12 rounded-full border-4 border-white/10 border-t-[#7C3BFF] animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-5xl mx-auto px-6 pt-24 md:pt-32 pb-32">
        {/* HEADER */}

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-10">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 md:w-28 md:h-28 rounded-full overflow-hidden border border-white/10 bg-white/5">
              {user.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-2xl md:text-4xl font-semibold text-white/40">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <div>
              <h1 className="text-2xl md:text-4xl font-semibold">
                {user.name}
              </h1>

              <p className="text-white/50 mt-2">{user.email}</p>

              <span className="inline-block mt-4 px-3 py-1 rounded-full bg-[#7C3BFF]/20 border border-[#7C3BFF]/40 text-sm capitalize">
                {user.role}
              </span>
            </div>
          </div>
        </div>

        <div className="mb-8 rounded-3xl bg-white/5 border border-white/10 overflow-hidden">
          <button
            onClick={() => router.push("/setup-account")}
            className="w-full flex items-center justify-between px-6 py-5 hover:bg-white/5 transition"
          >
            <div>
              <p className="font-medium">Edit Profile</p>
              <p className="text-sm text-white/40">
                Update your photo and personal details
              </p>
            </div>

            <span className="text-white/40 text-xl">›</span>
          </button>

          <div className="border-t border-white/10" />

          <button
            onClick={() => router.push("/dashboard")}
            className="w-full flex items-center justify-between px-6 py-5 hover:bg-white/5 transition"
          >
            <div>
              <p className="font-medium">Dashboard</p>
              <p className="text-sm text-white/40">
                View bookings, orders and activity
              </p>
            </div>

            <span className="text-white/40 text-xl">›</span>
          </button>

          <div className="border-t border-white/10" />

          <button
            onClick={logout}
            className="w-full flex items-center justify-between px-6 py-5 hover:bg-red-500/10 transition text-red-400"
          >
            <div>
              <p className="font-medium">Logout</p>
              <p className="text-sm text-red-300/70">
                Sign out of your account
              </p>
            </div>

            <span className="text-xl">›</span>
          </button>
        </div>

        {/* INFO GRID */}

        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
            <p className="text-white/40 text-sm mb-2">Phone Number</p>

            <p className="text-lg">{user.phone || "Not provided"}</p>
          </div>

          <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
            <p className="text-white/40 text-sm mb-2">Location</p>

            <p className="text-lg">{user.location || "Not provided"}</p>
          </div>

          <div className="rounded-2xl bg-white/5 border border-white/10 p-6 md:col-span-2">
            <p className="text-white/40 text-sm mb-2">Bio</p>

            <p className="leading-7 text-white/80">
              {user.bio || "No bio added yet."}
            </p>
          </div>

          <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
            <p className="text-white/40 text-sm mb-2">Member Since</p>

            <p>
              {new Date(user.createdAt).toLocaleDateString("en-NG", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>

          <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
            <p className="text-white/40 text-sm mb-2">Account Status</p>

            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
                user.profileCompleted
                  ? "bg-green-500/20 text-green-400"
                  : "bg-yellow-500/20 text-yellow-400"
              }`}
            >
              {user.profileCompleted ? "Profile Completed" : "Setup Required"}
            </span>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-8">
          <p className="text-sm uppercase tracking-wider text-red-400 mb-5">
            Danger Zone
          </p>

          <div className=" rounded-3xl border border-red-500/20 bg-red-500/5 p-6">
            <h3 className="text-lg font-semibold text-red-400">
              Delete Account
            </h3>

            <p className="text-sm text-white/50 mt-2 mb-6">
              Permanently delete your Demand Point account, profile, bookings,
              products and all associated data. This action cannot be undone.
            </p>

            <button
              onClick={() => setShowDeleteModal(true)}
              className="cursor-pointer w-full rounded-xl bg-red-600 hover:bg-red-700 py-3 font-medium transition"
            >
              Delete My Account
            </button>
          </div>
        </div>
      </div>
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-6">
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-zinc-900/90 backdrop-blur-xl p-8 shadow-2xl">
            <h2 className="text-2xl font-semibold text-white">
              Delete Account?
            </h2>

            <p className="mt-4 text-white/60 leading-7">
              This will permanently remove your account, profile, bookings,
              artisan profile, products and every piece of data associated with
              your account.
            </p>

            <p className="mt-3 text-red-400 text-sm">
              This action cannot be undone.
            </p>

            <div className="mt-8 flex gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
                className="cursor-pointer flex-1 rounded-xl border border-white/10 py-3 hover:bg-white/5 transition"
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="cursor-pointer flex-1 rounded-xl bg-red-600 hover:bg-red-700 py-3 font-medium transition flex items-center justify-center"
              >
                {deleting ? (
                  <div className="h-5 w-5 rounded-full border-2 border-white/20 border-t-white animate-spin" />
                ) : (
                  "Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
