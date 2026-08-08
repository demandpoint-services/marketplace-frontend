"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  ChevronRight,
  MapPin,
  Search,
  Star,
  ShieldCheck,
  UserRound,
  Clock3,
} from "lucide-react";
import SegmentedControl from "@/components/SegmentedControl";
import { CheckCircle2, CircleSlash2, Layers3 } from "lucide-react";

import { API_URL } from "@/lib/api";

const API = API_URL;

const availabilityOptions = [
  {
    value: "all",
    label: "All",
    icon: Layers3,
  },
  {
    value: "available",
    label: "Available",
    icon: CheckCircle2,
  },
  {
    value: "unavailable",
    label: "Unavailable",
    icon: CircleSlash2,
  },
];

export default function ServicesPage() {
  const router = useRouter();

  const [artisans, setArtisans] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [availability, setAvailability] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchArtisans = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API}/artisans`, {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to retrieve professionals.");
        }

        setArtisans(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Fetch artisans error:", err);

        setError(err.message || "Unable to load professionals at the moment.");
      } finally {
        setLoading(false);
      }
    };

    fetchArtisans();
  }, []);

  const categories = useMemo(() => {
    const uniqueCategories = artisans
      .map((artisan) => artisan.category?.trim())
      .filter(Boolean);

    return ["all", ...new Set(uniqueCategories)];
  }, [artisans]);

  const filteredArtisans = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return artisans.filter((artisan) => {
      const user = artisan.user || {};

      const matchesCategory =
        category === "all" || artisan.category === category;

      const matchesAvailability =
        availability === "all" ||
        (availability === "available" && artisan.available !== false) ||
        (availability === "unavailable" && artisan.available === false);

      const searchableContent = [
        user.name,
        artisan.category,
        user.location,
        ...(artisan.skills || []),
        ...(artisan.serviceAreas || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = !keyword || searchableContent.includes(keyword);

      return matchesCategory && matchesAvailability && matchesSearch;
    });
  }, [artisans, search, category, availability]);

  const availableCount = useMemo(
    () => artisans.filter((artisan) => artisan.available !== false).length,
    [artisans],
  );

  const clearFilters = () => {
    setSearch("");
    setCategory("all");
    setAvailability("all");
  };

  const filtersApplied =
    search.trim() || category !== "all" || availability !== "all";

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.14),transparent_42%)]" />

      <div className="pointer-events-none absolute -left-40 top-64 h-96 w-96 rounded-full bg-[#6100FF]/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        {/* Header */}

        {/* Search and filters */}
        <section className="mb-10 rounded-3xl border border-white/10 bg-white/[0.035] p-4 backdrop-blur-xl sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            <div className="relative min-w-0 flex-1">
              <Search
                size={19}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by name, profession, skill or location"
                className="h-14 w-full rounded-2xl border border-white/10 bg-black/40 pl-12 pr-12 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-4 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-white/35 transition hover:bg-white/5 hover:text-white"
                  aria-label="Clear search"
                >
                  <X size={17} />
                </button>
              )}
            </div>

            <div className="w-full lg:w-[370px]">
              <SegmentedControl
                value={availability}
                onChange={setAvailability}
                options={availabilityOptions}
                compact
              />
            </div>
          </div>

          {/* Categories */}
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {categories.map((item) => {
              const selected = category === item;

              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={`shrink-0 cursor-pointer rounded-full border px-4 py-2.5 text-sm capitalize transition ${
                    selected
                      ? "border-white bg-white text-black"
                      : "border-white/10 bg-white/[0.035] text-white/50 hover:border-white/20 hover:text-white"
                  }`}
                >
                  {item === "all" ? "All professions" : item}
                </button>
              );
            })}
          </div>
        </section>

        {/* Result heading */}
        {!loading && !error && (
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                {category === "all" ? "Available professionals" : category}
              </h2>

              <p className="mt-1 text-sm text-white/35">
                {filteredArtisans.length} professional
                {filteredArtisans.length === 1 ? "" : "s"} found
              </p>
            </div>

            {filtersApplied && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-2 self-start text-sm text-[#A98CFF] transition hover:text-white"
              >
                <X size={15} />
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* Loading */}
        {loading && <ServicesLoadingState />}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-3xl border border-red-500/20 bg-red-500/[0.06] p-8 text-center">
            <p className="font-medium text-red-300">
              We could not load professionals
            </p>

            <p className="mt-2 text-sm text-white/45">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="cursor-pointer mt-5 h-11 rounded-xl bg-white px-5 text-sm font-semibold text-black"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && filteredArtisans.length === 0 && (
          <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-16 text-center">
            <Search className="mx-auto text-white/20" size={36} />

            <h2 className="mt-5 text-xl font-semibold">
              No matching professionals
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/40">
              Try another profession, location, name, or availability filter.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-white px-5 text-sm font-semibold text-black"
            >
              Reset filters
            </button>
          </div>
        )}

        {/* Artisan grid */}
        {!loading && !error && filteredArtisans.length > 0 && (
          <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredArtisans.map((artisan) => (
              <ArtisanCard
                key={artisan._id}
                artisan={artisan}
                onOpen={() => router.push(`/services/${artisan._id}`)}
              />
            ))}
          </section>
        )}
      </div>
    </main>
  );
}

function ArtisanCard({ artisan, onOpen }) {
  const user = artisan.user || {};
  const isAvailable = artisan.available !== false;
  const isOnline = user.online === true;
  const rating = Number(artisan.rating || 0);
  const subscriptionStatus = String(
    artisan.subscription?.status || "",
  ).toLowerCase();

  return (
    <article
      onClick={onOpen}
      className="group relative cursor-pointer overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] transition duration-300 hover:-translate-y-1 hover:border-[#7C3BFF]/35 hover:shadow-[0_20px_70px_rgba(97,0,255,0.12)]"
    >
      {/* Hover glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(124,58,255,0.16),transparent_48%)] opacity-0 transition duration-300 group-hover:opacity-100" />

      <div className="relative p-5">
        {/* Profile */}
        <div className="flex items-start gap-4">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-zinc-900">
            {user.profileImage ? (
              <img
                src={user.profileImage}
                alt={user.name || "Professional"}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-white/25">
                <UserRound size={27} />
              </div>
            )}

            <span
              title={isOnline ? "Online" : "Offline"}
              className={`absolute bottom-1 right-1 h-3.5 w-3.5 rounded-full border-2 border-[#101010] ${
                isOnline
                  ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.65)]"
                  : "bg-zinc-500"
              }`}
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="truncate text-lg font-semibold">
                    {user.name || "Professional"}
                  </h3>

                  {user.isVerified && (
                    <BadgeCheck size={17} className="shrink-0 text-blue-400" />
                  )}
                </div>

                <p className="mt-1 truncate text-sm font-medium text-[#A98CFF]">
                  {artisan.category || "Profession not provided"}
                </p>
                <div className="mt-2">
                  <ProfessionalPlanBadge status={subscriptionStatus} />
                </div>
                <ProfessionalProfileBadge status={subscriptionStatus} />
              </div>

              <span
                className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                  isAvailable
                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                    : "border-white/10 bg-white/5 text-white/35"
                }`}
              >
                {isAvailable ? "Available" : "Unavailable"}
              </span>
            </div>

            <p className="mt-3 flex items-center gap-1.5 truncate text-sm text-white/40">
              <MapPin size={14} className="shrink-0" />
              {user.location || "Location not provided"}
            </p>
          </div>
        </div>

        {/* Rating and action */}
        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
          <div className="flex items-center gap-2 text-sm">
            <Star
              size={16}
              className="text-amber-400"
              fill={rating > 0 ? "currentColor" : "none"}
            />

            <span className="font-medium">
              {rating > 0 ? rating.toFixed(1) : "New"}
            </span>

            {artisan.totalReviews > 0 && (
              <span className="text-white/30">({artisan.totalReviews})</span>
            )}
          </div>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onOpen();
            }}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white px-4 text-sm font-semibold text-black transition hover:bg-[#7C3BFF] hover:text-white"
          >
            View profile
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}

function ProfessionalPlanBadge({ status }) {
  if (status === "trialing") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-amber-300">
        <ShieldCheck size={12} />
        Free trial professional
      </span>
    );
  }

  if (status === "active") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
        <BadgeCheck size={12} />
        Professional
      </span>
    );
  }

  return null;
}

function ProfessionalProfileBadge({ status }) {
  if (status === "trialing") {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-4 py-2 text-sm text-amber-300">
        <Clock3 size={15} />
        Professional trial
      </span>
    );
  }

  if (status === "active") {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">
        <ShieldCheck size={15} />
        DemandPoint Professional
      </span>
    );
  }

  return null;
}

function SummaryStat({ label, value }) {
  return (
    <div className="min-w-36 rounded-2xl border border-white/10 bg-white/[0.035] px-5 py-4">
      <p className="text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-white/35">{label}</p>
    </div>
  );
}

function ServicesLoadingState() {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-3xl border border-white/10 bg-white/[0.025] p-5"
        >
          <div className="flex gap-4">
            <div className="h-16 w-16 shrink-0 rounded-2xl bg-white/10" />

            <div className="flex-1">
              <div className="h-5 w-2/3 rounded bg-white/10" />
              <div className="mt-3 h-4 w-1/2 rounded bg-white/5" />
              <div className="mt-3 h-4 w-3/4 rounded bg-white/5" />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
            <div className="h-4 w-16 rounded bg-white/5" />
            <div className="h-10 w-28 rounded-xl bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  );
}
