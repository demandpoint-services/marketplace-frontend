"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  CircleAlert,
  Flag,
  LoaderCircle,
  ShieldAlert,
  UserRound,
  X,
} from "lucide-react";

import RatingStars from "./RatingStars";
import { reportReview } from "@/lib/api";

const REPORT_REASONS = [
  {
    value: "spam",
    label: "Spam",
    description: "Promotional, repetitive or unrelated content.",
  },
  {
    value: "harassment",
    label: "Harassment or abusive content",
    description: "Contains threats, targeted harassment or abusive language.",
  },
  {
    value: "inappropriate",
    label: "Inappropriate content",
    description:
      "Contains offensive, explicit or otherwise inappropriate material.",
  },
  {
    value: "misleading",
    label: "Misleading or dishonest",
    description:
      "Contains information that appears false or intentionally misleading.",
  },
  {
    value: "privacy",
    label: "Privacy concern",
    description: "Contains private or personally identifiable information.",
  },
  {
    value: "other",
    label: "Something else",
    description: "Report the review for another reason.",
  },
];

export default function ReviewCard({ review, onReport }) {
  const [reportOpen, setReportOpen] = useState(false);
  const [reported, setReported] = useState(false);

  const clientName = review?.client?.name || "DemandPoint client";

  const profileImage = getProfileImage(review?.client);

  const handleReportSuccess = () => {
    setReported(true);
    setReportOpen(false);

    onReport?.(review);
  };

  return (
    <>
      <article className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 transition hover:border-white/[0.12]">
        <div className="flex items-start gap-4">
          {/* Client image */}
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.05]">
            {profileImage ? (
              <img
                src={profileImage}
                alt={clientName}
                className="h-full w-full object-cover"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <UserRound size={19} className="text-white/25" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium text-white/80">{clientName}</p>

                <p className="mt-1 text-xs text-white/25">
                  {formatReviewDate(review.createdAt)}
                </p>
              </div>

              <RatingStars value={review.rating} size={15} />
            </div>

            {/* Service */}
            {review.booking?.service && (
              <p className="mt-3 text-xs font-medium text-[#A98CFF]/75">
                {review.booking.service}
              </p>
            )}

            {/* Review comment */}
            {review.comment ? (
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-white/50">
                {review.comment}
              </p>
            ) : (
              <p className="mt-3 text-sm italic text-white/25">
                Rating submitted without a written comment.
              </p>
            )}

            {/* Report */}
            <div className="mt-4">
              {reported ? (
                <div className="inline-flex items-center gap-1.5 text-xs text-emerald-300/60">
                  <CheckCircle2 size={12} />
                  Report submitted
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-white/25 transition hover:text-red-300"
                >
                  <Flag size={12} />
                  Report review
                </button>
              )}
            </div>
          </div>
        </div>
      </article>

      <ReportReviewModal
        open={reportOpen}
        review={review}
        onClose={() => setReportOpen(false)}
        onSuccess={handleReportSuccess}
      />
    </>
  );
}

function ReportReviewModal({ open, review, onClose, onSuccess }) {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    setReason("");
    setDetails("");
    setSubmitting(false);
    setError("");
  }, [open, review?._id]);

  if (!open || !review) {
    return null;
  }

  const selectedReason = REPORT_REASONS.find((item) => item.value === reason);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    if (!reason) {
      setError("Please select a reason for reporting this review.");
      return;
    }

    if (details.trim().length > 1000) {
      setError("Additional details must not exceed 1,000 characters.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await reportReview(review._id, {
        reason,
        details: details.trim(),
      });

      onSuccess?.();
    } catch (requestError) {
      console.error("Report review error:", requestError);

      setError(requestError?.message || "Unable to report this review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1500] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-review-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[#0B0B0D] text-white shadow-[0_40px_120px_rgba(0,0,0,0.75)]"
      >
        {/* Header */}
        <header className="relative shrink-0 border-b border-white/[0.07] px-5 py-5 sm:px-6">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(239,68,68,0.12),transparent_48%)]" />

          <div className="relative flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-300">
                <ShieldAlert size={21} />
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-[0.15em] text-red-300/60">
                  Review moderation
                </p>

                <h2
                  id="report-review-title"
                  className="mt-2 text-xl font-semibold"
                >
                  Report this review?
                </h2>

                <p className="mt-1 text-sm leading-6 text-white/35">
                  Help us keep DemandPoint reviews useful and respectful.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-white/40 transition hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Close report review modal"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
          {error && (
            <div className="mb-5 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              <CircleAlert size={17} className="mt-0.5 shrink-0" />

              <span>{error}</span>
            </div>
          )}

          {/* Review preview */}
          <div className="mb-6 rounded-2xl border border-white/[0.08] bg-black/25 p-4">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-medium text-white/65">
                {review.client?.name || "DemandPoint client"}
              </p>

              <RatingStars value={review.rating} size={14} />
            </div>

            {review.comment && (
              <p className="mt-3 line-clamp-3 text-sm leading-6 text-white/35">
                {review.comment}
              </p>
            )}
          </div>

          {/* Reasons */}
          <section>
            <p className="text-sm font-medium">
              Why are you reporting this review?
            </p>

            <p className="mt-1 text-xs leading-5 text-white/30">
              Select the option that best describes the problem.
            </p>

            <div className="mt-4 space-y-2">
              {REPORT_REASONS.map((item) => {
                const selected = reason === item.value;

                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => {
                      setReason(item.value);
                      setError("");
                    }}
                    disabled={submitting}
                    className={`flex w-full cursor-pointer items-start gap-3 rounded-2xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      selected
                        ? "border-[#7C3BFF]/50 bg-[#7C3BFF]/10"
                        : "border-white/[0.08] bg-white/[0.025] hover:border-white/15 hover:bg-white/[0.04]"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        selected
                          ? "border-[#8B5CF6] bg-[#7C3BFF]"
                          : "border-white/15"
                      }`}
                    >
                      {selected && (
                        <span className="h-2 w-2 rounded-full bg-white" />
                      )}
                    </span>

                    <span className="min-w-0">
                      <span
                        className={`block text-sm font-medium ${
                          selected ? "text-white" : "text-white/65"
                        }`}
                      >
                        {item.label}
                      </span>

                      <span className="mt-1 block text-xs leading-5 text-white/30">
                        {item.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Details */}
          <section className="mt-6">
            <div className="mb-2 flex items-center justify-between gap-4">
              <label
                htmlFor="review-report-details"
                className="text-sm font-medium"
              >
                Additional details
              </label>

              <span className="text-xs text-white/25">
                {details.length}/1000
              </span>
            </div>

            <textarea
              id="review-report-details"
              value={details}
              onChange={(event) => {
                setDetails(event.target.value);
                setError("");
              }}
              maxLength={1000}
              rows={4}
              disabled={submitting}
              placeholder={
                selectedReason?.value === "other"
                  ? "Tell us what is wrong with this review..."
                  : "Add any information that may help us understand the issue..."
              }
              className="w-full resize-none rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-white/20 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10 disabled:opacity-50"
            />

            <p className="mt-2 text-xs leading-5 text-white/25">
              Reports are reviewed by DemandPoint. Reporting a review does not
              automatically remove it.
            </p>
          </section>
        </div>

        {/* Footer */}
        <footer className="flex shrink-0 flex-col-reverse gap-3 border-t border-white/[0.07] bg-[#0B0B0D]/95 px-5 py-4 sm:flex-row sm:px-6">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="h-11 flex-1 cursor-pointer rounded-xl border border-white/10 bg-white/[0.04] text-sm font-medium text-white/55 transition hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting || !reason}
            className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-white/35"
          >
            {submitting ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Flag size={15} />
                Submit report
              </>
            )}
          </button>
        </footer>
      </form>
    </div>
  );
}

function getProfileImage(user) {
  const image = user?.profileImage;

  if (typeof image === "string") {
    return image;
  }

  return image?.url || image?.secure_url || image?.secureUrl || "";
}

function formatReviewDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
