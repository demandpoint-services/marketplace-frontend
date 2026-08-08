"use client";

import { MessageSquareText, Star } from "lucide-react";

import RatingStars from "./RatingStars";
import ReviewCard from "./ReviewCard";

export default function ReviewList({
  reviews = [],
  rating = 0,
  totalReviews = 0,
  onReport,
}) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-white/25">
            Reputation
          </p>

          <h2 className="mt-2 text-2xl font-semibold">Client reviews</h2>

          <p className="mt-2 text-sm text-white/40">
            Feedback from verified completed bookings.
          </p>
        </div>

        {totalReviews > 0 && (
          <div className="flex items-center gap-4 rounded-2xl border border-amber-500/15 bg-amber-500/[0.06] px-4 py-3">
            <div>
              <p className="text-2xl font-semibold">
                {Number(rating || 0).toFixed(1)}
              </p>

              <p className="text-xs text-white/30">
                {totalReviews} review
                {totalReviews === 1 ? "" : "s"}
              </p>
            </div>

            <RatingStars value={Math.round(Number(rating || 0))} size={16} />
          </div>
        )}
      </div>

      {reviews.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-white/10 bg-black/20 px-6 py-12 text-center">
          <MessageSquareText size={32} className="mx-auto text-white/15" />

          <p className="mt-4 font-medium">No reviews yet</p>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/35">
            Reviews from completed DemandPoint bookings will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {reviews.map((review) => (
            <ReviewCard key={review._id} review={review} onReport={onReport} />
          ))}
        </div>
      )}
    </section>
  );
}
