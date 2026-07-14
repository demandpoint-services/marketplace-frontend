"use client";

import { useState } from "react";
import { CircleAlert, Trash2 } from "lucide-react";
import { API_URL } from "@/lib/api";
import DeleteAccountModal from "./DeleteAccountModal";

export default function DeleteAccountSection({ user }) {
  const [showModal, setShowModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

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
        throw new Error(data.message || "Unable to delete your account.");
      }

      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("pendingVerificationEmail");

      document.cookie =
        "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; samesite=lax";

      window.location.href = "/";
    } catch (err) {
      console.error("Delete account error:", err);

      setError(err.message || "Unable to delete your account.");
      setShowModal(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <section className="rounded-3xl border border-red-500/20 bg-red-500/[0.05] p-5 sm:p-7">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-400">
          <Trash2 size={24} />
        </div>

        <h2 className="mt-6 text-2xl font-semibold text-red-300">
          Delete account
        </h2>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-white/50">
          Permanently delete your DemandPoint account and all associated
          information. This includes your personal profile, bookings, cart,
          orders, and artisan portfolio where applicable.
        </p>

        <div className="mt-6 rounded-2xl border border-red-500/15 bg-black/20 p-4">
          <p className="text-sm font-medium text-red-300">
            This action cannot be undone.
          </p>

          <p className="mt-2 text-sm leading-6 text-white/40">
            Once deleted, the account associated with{" "}
            <span className="text-white/70">{user?.email}</span> cannot be
            restored.
          </p>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <CircleAlert size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="mt-7 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-red-600 px-6 text-sm font-semibold transition hover:bg-red-700 sm:w-auto"
        >
          <Trash2 size={17} />
          Delete my account
        </button>
      </section>

      <DeleteAccountModal
        open={showModal}
        deleting={deleting}
        email={user?.email}
        onClose={() => {
          if (!deleting) {
            setShowModal(false);
          }
        }}
        onConfirm={handleDeleteAccount}
      />
    </>
  );
}
