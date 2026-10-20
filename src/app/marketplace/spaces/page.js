"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  ChevronDown,
  CircleAlert,
  MapPin,
  Search,
  SlidersHorizontal,
  Users,
  Plus,
} from "lucide-react";
import { getMarketplaceSpaces } from "@/lib/api";

const CATEGORIES = [
  ["all", "All spaces"],
  ["workspace", "Workspaces"],
  ["event_center", "Event centers"],
  ["studio", "Studios"],
  ["meeting_room", "Meeting rooms"],
  ["conference_room", "Conference rooms"],
  ["training_room", "Training rooms"],
  ["creative_space", "Creative spaces"],
  ["outdoor_space", "Outdoor"],
  ["hall", "Halls"],
];
const SORTS = [
  ["newest", "Newest"],
  ["price_asc", "Price: Low to high"],
  ["price_desc", "Price: High to low"],
  ["rating", "Top rated"],
  ["capacity", "Largest capacity"],
];

const money = (kobo) => `₦${Math.round(Number(kobo || 0) / 100).toLocaleString("en-NG")}`;
const label = (value = "") => value.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());

export default function SpacesMarketplacePage() {
  const router = useRouter();
  const [spaces, setSpaces] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("newest");
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getMarketplaceSpaces({
        search: search.trim(),
        category,
        city: city.trim(),
        sort,
      });
      setSpaces(Array.isArray(data?.spaces) ? data.spaces : []);
    } catch (e) {
      setError(e?.message || "Unable to load spaces.");
    } finally {
      setLoading(false);
    }
  }, [search, category, city, sort]);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("category");
    if (fromUrl) setCategory(fromUrl);
  }, []);
  useEffect(() => {
    const t = setTimeout(load, search || city ? 350 : 0);
    return () => clearTimeout(t);
  }, [load, search, city]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.15),transparent_38%)]" />
      <div className="relative mx-auto max-w-7xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        <header className="mb-9 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-3 text-sm font-medium text-[#A98CFF]">DemandPoint Spaces</p>
            <h1 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              Find the right space for what comes next
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/45 sm:text-base">
              Discover workspaces, studios, meeting rooms, event venues and more. Check real
              availability before you reserve.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/spaces/dashboard")}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-[#7C3BFF]/30 bg-[#6100FF] px-5 text-sm font-semibold text-white transition hover:bg-[#7119FF]"
            >
              <Plus size={18} />
              List your space
            </button>

            <button
              type="button"
              onClick={() => router.push("/space-bookings")}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[.04] px-5 text-sm font-medium text-white/70 transition hover:bg-white/[.08] hover:text-white"
            >
              <Building2 size={17} />
              My space bookings
            </button>
          </div>
        </header>

        <section className="mb-7 rounded-3xl border border-white/10 bg-white/[.035] p-4 backdrop-blur-xl">
          <div className="grid gap-3 lg:grid-cols-[1fr_220px_190px]">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search spaces, amenities or locations"
                className="h-12 w-full rounded-2xl border border-white/10 bg-black/40 pl-11 pr-4 text-sm outline-none placeholder:text-white/25 focus:border-[#7C3BFF]/50"
              />
            </div>
            <div className="relative">
              <MapPin
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
              />
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="h-12 w-full rounded-2xl border border-white/10 bg-black/40 pl-11 pr-4 text-sm outline-none placeholder:text-white/25 focus:border-[#7C3BFF]/50"
              />
            </div>
            <div className="relative">
              <SlidersHorizontal
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
              />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="h-12 w-full appearance-none rounded-2xl border border-white/10 bg-black/40 pl-10 pr-10 text-sm outline-none"
              >
                {SORTS.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-white/30"
              />
            </div>
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map(([v, l]) => (
              <button
                key={v}
                onClick={() => setCategory(v)}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition ${category === v ? "border-[#7C3BFF]/50 bg-[#6100FF] text-white" : "border-white/10 bg-white/[.03] text-white/50 hover:text-white"}`}
              >
                {l}
              </button>
            ))}
          </div>
        </section>

        {error && (
          <div className="mb-6 flex gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            <CircleAlert size={18} />
            {error}
          </div>
        )}
        <div className="mb-5 flex items-center justify-between">
          <p className="text-sm text-white/45">
            {loading
              ? "Finding spaces…"
              : `${spaces.length} space${spaces.length === 1 ? "" : "s"} found`}
          </p>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-[390px] animate-pulse rounded-[28px] border border-white/10 bg-white/[.04]"
              />
            ))}
          </div>
        ) : spaces.length === 0 ? (
          <div className="rounded-[30px] border border-white/10 bg-white/[.025] px-6 py-20 text-center">
            <Building2 className="mx-auto mb-5 text-white/25" size={38} />
            <h2 className="text-xl font-semibold">No spaces found</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-white/40">
              Try another category, city or search term.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {spaces.map((space) => {
              const image =
                space.coverImage ||
                space.media?.find((m) => m?.type !== "video")?.url ||
                space.media?.[0]?.url;
              return (
                <button
                  key={space._id}
                  onClick={() => router.push(`/marketplace/spaces/${space._id}`)}
                  className="group overflow-hidden rounded-[28px] border border-white/10 bg-white/[.035] text-left transition hover:-translate-y-1 hover:border-[#7C3BFF]/30"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-white/[.04]">
                    {image ? (
                      <img
                        src={image}
                        alt={space.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Building2 size={42} className="text-white/15" />
                      </div>
                    )}
                    <span className="absolute left-4 top-4 rounded-full border border-white/10 bg-black/65 px-3 py-1.5 text-[11px] backdrop-blur-xl">
                      {label(space.category)}
                    </span>
                  </div>
                  <div className="p-5">
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <h2 className="text-lg font-semibold leading-snug">{space.name}</h2>
                      {space.verified && (
                        <span className="shrink-0 text-[11px] text-[#A98CFF]">Verified</span>
                      )}
                    </div>
                    <p className="flex items-center gap-1.5 text-xs text-white/40">
                      <MapPin size={13} />
                      {[space.location?.city, space.location?.state].filter(Boolean).join(", ") ||
                        "Location available on details"}
                    </p>
                    <div className="mt-5 flex items-end justify-between gap-4">
                      <div>
                        <p className="text-lg font-semibold">{money(space.pricing?.amountKobo)}</p>
                        <p className="text-xs text-white/35">
                          per{" "}
                          {space.pricing?.type === "daily"
                            ? "day"
                            : space.pricing?.type === "fixed"
                              ? "booking"
                              : "hour"}
                        </p>
                      </div>
                      <p className="flex items-center gap-1.5 text-xs text-white/45">
                        <Users size={14} />
                        Up to {space.capacity}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
