"use client";

import { Trash2, X } from "lucide-react";

export default function DeleteAccountModal({
  open,
  deleting,
  email,
  onClose,
  onConfirm,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md">
      <div className="my-8 w-full max-w-md rounded-3xl border border-white/10 bg-[#111111] p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-400">
            <Trash2 size={25} />
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/5 text-white/45 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close delete account confirmation"
          >
            <X size={18} />
          </button>
        </div>

        <h2 className="mt-6 text-2xl font-semibold text-white">
          Delete your account?
        </h2>

        <p className="mt-4 text-sm leading-7 text-white/55">
          This will permanently remove your DemandPoint account, profile,
          bookings, portfolio items, cart, orders, and all other associated
          information.
        </p>

        {email && (
          <div className="mt-5 rounded-2xl border border-white/10 bg-black/30 p-4">
            <p className="text-xs text-white/35">Account</p>

            <p className="mt-2 break-words text-sm font-medium text-white/75">
              {email}
            </p>
          </div>
        )}

        <div className="mt-4 rounded-2xl border border-red-500/15 bg-red-500/[0.06] px-4 py-3 text-sm leading-6 text-red-300">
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
            className="flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-red-600 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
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
