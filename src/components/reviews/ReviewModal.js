"use client";

import { useEffect, useState } from "react";
import {
  CircleAlert,
  LoaderCircle,
  MessageSquareText,
  Star,
  X,
} from "lucide-react";

import RatingStars from "./RatingStars";
import { createReview } from "@/lib/api";

export default function ReviewModal({
  open,
  booking,
  onClose,
  onReviewCreated,
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    setRating(0);
    setComment("");
    setError("");
    setSubmitting(false);
  }, [open, booking?._id]);

  if (!open || !booking) {
    return null;
  }

  const artisanName =
    booking.artisan?.businessName ||
    booking.artisan?.user?.name ||
    "this professional";

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    if (!rating) {
      setError("Please select a star rating.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const data = await createReview({
        bookingId: booking._id,
        rating,
        comment: comment.trim(),
      });

      onReviewCreated?.(data);

      window.dispatchEvent(new CustomEvent("notifications:changed"));

      onClose();
    } catch (requestError) {
      console.error("Submit review error:", requestError);

      setError(requestError?.message || "Unable to publish your review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1400] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-lg overflow-hidden rounded-[28px] border border-white/10 bg-[#0B0B0D] text-white shadow-[0_40px_120px_rgba(0,0,0,0.75)]"
      >
        <header className="relative border-b border-white/[0.07] px-5 py-5 sm:px-6">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.14),transparent_48%)]" />

          <div className="relative flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-amber-300">
                <Star size={21} />
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-[0.15em] text-amber-300/60">
                  Completed booking
                </p>

                <h2
                  id="review-modal-title"
                  className="mt-2 text-xl font-semibold"
                >
                  Review {artisanName}
                </h2>

                <p className="mt-1 text-sm text-white/35">
                  {booking.service || "Service booking"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-white/40 transition hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Close review form"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="p-5 sm:p-6">
          {error && (
            <div className="mb-5 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              <CircleAlert size={17} className="mt-0.5 shrink-0" />

              <span>{error}</span>
            </div>
          )}

          <section>
            <p className="text-sm font-medium">How was your experience?</p>

            <p className="mt-1 text-sm leading-6 text-white/35">
              Your rating helps other clients make informed decisions.
            </p>

            <div className="mt-5 rounded-2xl border border-white/[0.08] bg-black/25 p-5">
              <div className="flex justify-center">
                <RatingStars
                  value={rating}
                  onChange={setRating}
                  interactive
                  disabled={submitting}
                  size={34}
                />
              </div>

              <p className="mt-3 text-center text-sm text-white/45">
                {getRatingText(rating)}
              </p>
            </div>
          </section>

          <section className="mt-6">
            <div className="mb-2 flex items-center justify-between gap-3">
              <label htmlFor="review-comment" className="text-sm font-medium">
                Share more about the service
              </label>

              <span className="text-xs text-white/25">
                {comment.length}/1500
              </span>
            </div>

            <div className="relative">
              <MessageSquareText
                size={17}
                className="absolute left-4 top-4 text-white/25"
              />

              <textarea
                id="review-comment"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                rows={5}
                maxLength={1500}
                disabled={submitting}
                placeholder="What went well? Was the professional punctual, helpful and skilled?"
                className="w-full resize-none rounded-2xl border border-white/10 bg-black/30 py-4 pl-11 pr-4 text-sm leading-6 text-white outline-none transition placeholder:text-white/20 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10 disabled:opacity-50"
              />
            </div>

            <p className="mt-2 text-xs leading-5 text-white/25">
              Your review will be visible publicly on the professional&apos;s
              profile.
            </p>
          </section>
        </div>

        <footer className="flex flex-col-reverse gap-3 border-t border-white/[0.07] px-5 py-4 sm:flex-row sm:px-6">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="h-11 flex-1 cursor-pointer rounded-xl border border-white/10 bg-white/[0.04] text-sm font-medium text-white/55 transition hover:bg-white/[0.08] hover:text-white disabled:opacity-40"
          >
            Maybe later
          </button>

          <button
            type="submit"
            disabled={submitting || !rating}
            className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#7C3BFF] text-sm font-semibold text-white transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-white/35"
          >
            {submitting ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Publishing...
              </>
            ) : (
              <>
                <Star size={16} />
                Publish review
              </>
            )}
          </button>
        </footer>
      </form>
    </div>
  );
}

function getRatingText(rating) {
  switch (Number(rating)) {
    case 1:
      return "Poor experience";
    case 2:
      return "Below expectations";
    case 3:
      return "Good";
    case 4:
      return "Very good";
    case 5:
      return "Excellent";
    default:
      return "Select between 1 and 5 stars";
  }
}
