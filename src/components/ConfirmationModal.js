"use client";

import { AlertTriangle, CheckCircle2, ShieldCheck, X } from "lucide-react";

export default function ConfirmationModal({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Go back",
  variant = "primary",
  loading = false,
  loadingLabel = "Processing...",
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  const variants = {
    primary: {
      icon: ShieldCheck,
      iconStyle: "bg-[#7C3BFF]/10 text-[#A98CFF]",
      buttonStyle: "bg-[#7C3BFF] hover:bg-[#6D2FE8]",
    },

    success: {
      icon: CheckCircle2,
      iconStyle: "bg-emerald-500/10 text-emerald-400",
      buttonStyle: "bg-emerald-600 hover:bg-emerald-500",
    },

    danger: {
      icon: AlertTriangle,
      iconStyle: "bg-red-500/10 text-red-400",
      buttonStyle: "bg-red-600 hover:bg-red-500",
    },
  };

  const config = variants[variant] || variants.primary;
  const Icon = config.icon;

  const handleBackdropMouseDown = (event) => {
    if (event.target !== event.currentTarget) return;
    if (loading) return;

    onCancel?.();
  };

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onMouseDown={handleBackdropMouseDown}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-[28px] border border-white/10 bg-[#111113] shadow-[0_30px_100px_rgba(0,0,0,0.8)]"
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmation-modal-title"
      >
        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-5">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${config.iconStyle}`}
            >
              <Icon size={22} />
            </div>

            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="
                flex
                h-9
                w-9
                shrink-0
                cursor-pointer
                items-center
                justify-center
                rounded-full
                text-white/35
                transition
                hover:bg-white/5
                hover:text-white
                disabled:cursor-not-allowed
                disabled:opacity-40
              "
              aria-label="Close confirmation"
            >
              <X size={18} />
            </button>
          </div>

          <div className="mt-6">
            <h3
              id="confirmation-modal-title"
              className="text-xl font-semibold tracking-tight text-white"
            >
              {title}
            </h3>

            <p className="mt-2 text-sm leading-6 text-white/45">{description}</p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-white/10 bg-white/[0.02] p-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="
              h-11
              cursor-pointer
              rounded-xl
              border
              border-white/10
              px-5
              text-sm
              font-medium
              text-white/60
              transition
              hover:bg-white/5
              hover:text-white
              disabled:cursor-not-allowed
              disabled:opacity-40
            "
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`
              inline-flex
              h-11
              min-w-[150px]
              cursor-pointer
              items-center
              justify-center
              gap-2
              rounded-xl
              px-5
              text-sm
              font-semibold
              text-white
              transition
              disabled:cursor-not-allowed
              disabled:opacity-60
              ${config.buttonStyle}
            `}
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
                {loadingLabel}
              </>
            ) : (
              confirmLabel
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
