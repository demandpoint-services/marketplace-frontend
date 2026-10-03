"use client";

import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { getPlatformStats } from "@/lib/api";

export default function Journey() {
  const [stats, setStats] = useState({
    professionals: null,
    verifiedProfessionals: null,
    products: null,
    completedBookings: null,
  });

  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadStats = async () => {
      try {
        const data = await getPlatformStats();

        if (!cancelled) {
          setStats({
            professionals: data?.stats?.professionals ?? 0,
            verifiedProfessionals: data?.stats?.verifiedProfessionals ?? 0,
            products: data?.stats?.products ?? 0,
            completedBookings: data?.stats?.completedBookings ?? 0,
          });
        }
      } catch (error) {
        console.error("Platform stats loading error:", error);
      } finally {
        if (!cancelled) {
          setStatsLoading(false);
        }
      }
    };

    loadStats();

    return () => {
      cancelled = true;
    };
  }, []);

  const displayStat = (value) => {
    if (statsLoading) return "—";
    if (typeof value !== "number") return "—";

    // Show small numbers exactly
    if (value < 10) {
      return value.toLocaleString();
    }

    const milestones = [
      { value: 10_000_000, label: "10M+" },
      { value: 5_000_000, label: "5M+" },
      { value: 2_000_000, label: "2M+" },
      { value: 1_000_000, label: "1M+" },

      { value: 500_000, label: "500K+" },
      { value: 200_000, label: "200K+" },
      { value: 100_000, label: "100K+" },
      { value: 50_000, label: "50K+" },
      { value: 20_000, label: "20K+" },
      { value: 10_000, label: "10K+" },

      { value: 5_000, label: "5K+" },
      { value: 2_000, label: "2K+" },
      { value: 1_000, label: "1K+" },

      { value: 500, label: "500+" },
      { value: 200, label: "200+" },
      { value: 100, label: "100+" },

      { value: 50, label: "50+" },
      { value: 20, label: "20+" },
      { value: 10, label: "10+" },
    ];

    const milestone = milestones.find((milestone) => value >= milestone.value);

    return milestone?.label ?? value.toLocaleString();
  };

  return (
    <section className="relative overflow-hidden bg-black py-20 sm:py-24 md:py-32">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[420px] w-[600px] -translate-x-1/2 rounded-full bg-[#6100FF]/10 blur-[140px]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 sm:px-6">
        {/* ===================================================== */}
        {/* HEADING */}
        {/* ===================================================== */}
        <div className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
          <div className="mb-4 inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7C3BFF]" />

            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/45 sm:text-xs">
              Demand Point Today
            </p>
          </div>

          <h2
            className="
              text-3xl
              font-semibold
              leading-[1.08]
              tracking-[-0.04em]
              text-white
              sm:text-4xl
              md:text-5xl
            "
          >
            A marketplace growing
            <span className="block text-white/45">one connection at a time.</span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/50 sm:text-base">
            Real activity across Demand Point, updated directly from the marketplace.
          </p>
        </div>

        {/* ===================================================== */}
        {/* LIVE STATS */}
        {/* ===================================================== */}
        <div
          className="
            relative
            overflow-hidden
            rounded-[26px]
            border
            border-white/[0.09]
            bg-white/[0.025]
            sm:rounded-[32px]
          "
        >
          {/* Grid background */}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.018)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.018)_1px,transparent_1px)] bg-[size:40px_40px]" />

          {/* Center glow */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#6100FF]/10 blur-[100px]" />

          <div className="relative grid grid-cols-1 sm:grid-cols-3">
            {/* ================================================= */}
            {/* PROFESSIONALS */}
            {/* ================================================= */}
            <div
              className="
                relative
                px-6
                py-9
                text-center
                sm:px-8
                sm:py-12
                md:py-14
              "
            >
              <p
                className="
                  text-5xl
                  font-semibold
                  tracking-[-0.055em]
                  text-white
                  sm:text-5xl
                  md:text-6xl
                "
              >
                {displayStat(stats.professionals)}
              </p>

              <p className="mt-3 text-sm font-medium text-white/60">Professionals listed</p>

              {stats.verifiedProfessionals > 0 && (
                <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-white/35">
                  <CheckCircle2 size={13} className="text-[#8B63FF]" />

                  <span>{stats.verifiedProfessionals.toLocaleString()} verified</span>
                </div>
              )}

              {/* Mobile divider */}
              <div className="absolute bottom-0 left-6 right-6 h-px bg-white/[0.08] sm:hidden" />
            </div>

            {/* ================================================= */}
            {/* PRODUCTS */}
            {/* ================================================= */}
            <div
              className="
                relative
                px-6
                py-9
                text-center
                sm:border-l
                sm:border-white/[0.08]
                sm:px-8
                sm:py-12
                md:py-14
              "
            >
              <p
                className="
                  text-5xl
                  font-semibold
                  tracking-[-0.055em]
                  text-white
                  sm:text-5xl
                  md:text-6xl
                "
              >
                {displayStat(stats.products)}
              </p>

              <p className="mt-3 text-sm font-medium text-white/60">Products available</p>

              <p className="mt-3 text-xs text-white/30">Across the marketplace</p>

              {/* Mobile divider */}
              <div className="absolute bottom-0 left-6 right-6 h-px bg-white/[0.08] sm:hidden" />
            </div>

            {/* ================================================= */}
            {/* COMPLETED BOOKINGS */}
            {/* ================================================= */}
            <div
              className="
                relative
                px-6
                py-9
                text-center
                sm:border-l
                sm:border-white/[0.08]
                sm:px-8
                sm:py-12
                md:py-14
              "
            >
              <p
                className="
                  text-5xl
                  font-semibold
                  tracking-[-0.055em]
                  text-white
                  sm:text-5xl
                  md:text-6xl
                "
              >
                {displayStat(stats.completedBookings)}
              </p>

              <p className="mt-3 text-sm font-medium text-white/60">Completed bookings</p>

              <p className="mt-3 text-xs text-white/30">Through Demand Point</p>
            </div>
          </div>

          {/* ===================================================== */}
          {/* FOOTER */}
          {/* ===================================================== */}
          <div className="relative border-t border-white/[0.08] px-5 py-5 sm:px-8">
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-center text-xs text-white/35 sm:text-sm">
              <span>Services</span>

              <span className="h-1 w-1 rounded-full bg-white/20" />

              <span>Products</span>

              <span className="h-1 w-1 rounded-full bg-white/20" />

              <span>Spaces</span>

              <span className="hidden text-white/20 sm:inline">—</span>

              <span className="w-full text-white/45 sm:w-auto">one connected marketplace</span>
            </div>
          </div>
        </div>

        {/* Live indicator */}
        <div className="mt-5 flex items-center justify-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-30" />

            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>

          <span className="text-[11px] text-white/30 sm:text-xs">Live platform activity</span>
        </div>
      </div>
    </section>
  );
}
