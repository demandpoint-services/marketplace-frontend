"use client";

import { Star } from "lucide-react";

export default function RatingStars({
  value = 0,
  onChange,
  size = 20,
  interactive = false,
  disabled = false,
  showValue = false,
}) {
  const numericValue = Number(value) || 0;

  return (
    <div className="flex items-center gap-2">
      <div
        className="flex items-center gap-1"
        role={interactive ? "radiogroup" : undefined}
        aria-label={interactive ? "Select rating" : undefined}
      >
        {Array.from({ length: 5 }, (_, index) => {
          const starValue = index + 1;
          const active = starValue <= numericValue;

          if (interactive) {
            return (
              <button
                key={starValue}
                type="button"
                role="radio"
                aria-checked={numericValue === starValue}
                aria-label={`${starValue} star${starValue === 1 ? "" : "s"}`}
                disabled={disabled}
                onClick={() => onChange?.(starValue)}
                className={`cursor-pointer transition hover:scale-110 disabled:cursor-not-allowed disabled:opacity-50 ${
                  active
                    ? "text-amber-300"
                    : "text-white/15 hover:text-amber-300/60"
                }`}
              >
                <Star
                  size={size}
                  fill={active ? "currentColor" : "none"}
                  strokeWidth={1.8}
                />
              </button>
            );
          }

          return (
            <Star
              key={starValue}
              size={size}
              className={active ? "text-amber-300" : "text-white/15"}
              fill={active ? "currentColor" : "none"}
              strokeWidth={1.8}
            />
          );
        })}
      </div>

      {showValue && numericValue > 0 && (
        <span className="text-sm font-medium text-white/55">
          {numericValue.toFixed(1)}
        </span>
      )}
    </div>
  );
}
