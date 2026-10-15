"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  Building2,
  CalendarDays,
  ChevronRight,
  CircleAlert,
  Clock3,
  Eye,
  MapPin,
  Plus,
  RefreshCw,
  Settings2,
  Users,
  WalletCards,
} from "lucide-react";

import { archiveSpace, getMySpaces } from "@/lib/api";

function formatMoney(kobo = 0) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(kobo || 0) / 100);
}

function formatPricingType(type) {
  switch (type) {
    case "hourly":
      return "/ hour";
    case "daily":
      return "/ day";
    case "fixed":
      return " fixed";
    default:
      return "";
  }
}

function getStatusClasses(status) {
  switch (status) {
    case "active":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-300";

    case "draft":
      return "border-amber-500/20 bg-amber-500/10 text-amber-300";

    case "archived":
      return "border-white/10 bg-white/[0.05] text-white/40";

    default:
      return "border-white/10 bg-white/[0.05] text-white/40";
  }
}

export default function SpaceOwnerDashboardPage() {
  const router = useRouter();

  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [archivingId, setArchivingId] = useState("");

  const loadSpaces = useCallback(async ({ silent = false } = {}) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const data = await getMySpaces();

      setSpaces(Array.isArray(data?.spaces) ? data.spaces : []);
    } catch (err) {
      console.error("Load owner spaces error:", err);

      setError(
        err?.message || "Unable to load your spaces. Make sure your account has provider access."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSpaces();
  }, [loadSpaces]);

  const stats = useMemo(() => {
    return spaces.reduce(
      (result, space) => {
        result.total += 1;

        if (space.status === "active") {
          result.active += 1;
        }

        if (space.status === "draft") {
          result.draft += 1;
        }

        result.bookings += Number(space.totalBookings || 0);

        return result;
      },
      {
        total: 0,
        active: 0,
        draft: 0,
        bookings: 0,
      }
    );
  }, [spaces]);

  const handleArchive = async (space) => {
    if (!space?._id || archivingId) return;

    const confirmed = window.confirm(
      `Archive "${space.name}"? It will no longer appear in the public marketplace.`
    );

    if (!confirmed) return;

    setArchivingId(space._id);
    setError("");

    try {
      await archiveSpace(space._id);

      await loadSpaces({
        silent: true,
      });
    } catch (err) {
      console.error("Archive space error:", err);

      setError(err?.message || "Unable to archive this space.");
    } finally {
      setArchivingId("");
    }
  };

  if (loading) {
    return <DashboardLoading />;
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.15),transparent_42%)]" />

      <div className="pointer-events-none absolute -left-40 top-72 h-96 w-96 rounded-full bg-[#6100FF]/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-3 text-sm font-medium text-[#A98CFF]">Demand Point Spaces</p>

            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Space owner dashboard
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/45 sm:text-base">
              Manage your spaces, availability and reservations from one workspace.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() =>
                loadSpaces({
                  silent: true,
                })
              }
              disabled={refreshing}
              className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-5 text-sm font-medium text-white/60 transition hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => router.push("/spaces/new")}
              className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] px-5 text-sm font-semibold transition hover:bg-[#6A2EE6]"
            >
              <Plus size={18} />
              List a space
            </button>
          </div>
        </header>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <CircleAlert size={18} className="mt-0.5 shrink-0" />

            <span>{error}</span>
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={Building2}
            label="Total spaces"
            value={stats.total}
            helper="All your listings"
          />

          <StatCard
            icon={Eye}
            label="Published"
            value={stats.active}
            helper="Visible in marketplace"
          />

          <StatCard
            icon={Settings2}
            label="Drafts"
            value={stats.draft}
            helper="Not yet published"
          />

          <StatCard
            icon={CalendarDays}
            label="Bookings"
            value={stats.bookings}
            helper="Across your spaces"
          />
        </section>

        <section className="mt-8">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">My spaces</h2>

              <p className="mt-1 text-sm text-white/40">
                Manage your marketplace listings and booking availability.
              </p>
            </div>

            {spaces.length > 0 && (
              <button
                type="button"
                onClick={() => router.push("/spaces/bookings")}
                className="hidden cursor-pointer items-center gap-2 text-sm font-medium text-[#A98CFF] transition hover:text-white sm:flex"
              >
                View bookings
                <ChevronRight size={16} />
              </button>
            )}
          </div>

          {spaces.length === 0 ? (
            <EmptySpaces onCreate={() => router.push("/spaces/new")} />
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {spaces.map((space) => (
                <SpaceCard
                  key={space._id}
                  space={space}
                  archiving={archivingId === space._id}
                  onView={() => router.push(`/marketplace/spaces/${space._id}`)}
                  onManage={() => router.push(`/spaces/${space._id}/manage`)}
                  onAvailability={() => router.push(`/spaces/${space._id}/availability`)}
                  onArchive={() => handleArchive(space)}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function StatCard({ icon: Icon, label, value, helper }) {
  return (
    <article className="rounded-3xl border border-white/10 bg-white/[0.035] p-5">
      <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#7C3BFF]/20 bg-[#7C3BFF]/10 text-[#A98CFF]">
        <Icon size={20} />
      </div>

      <p className="text-sm text-white/40">{label}</p>

      <p className="mt-1 text-3xl font-semibold tracking-tight">{value}</p>

      <p className="mt-2 text-xs text-white/30">{helper}</p>
    </article>
  );
}

function SpaceCard({ space, archiving, onView, onManage, onAvailability, onArchive }) {
  const image =
    space?.coverImage || space?.media?.find((item) => item?.type === "image")?.url || "";

  const location = [space?.location?.city, space?.location?.state].filter(Boolean).join(", ");

  return (
    <article className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.025]">
      <div className="relative h-56 bg-[#0D0D0F]">
        {image ? (
          <img src={image} alt={space?.name || "Space"} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_top_left,rgba(124,59,255,0.15),transparent_55%)] text-white/15">
            <Building2 size={54} strokeWidth={1.3} />
          </div>
        )}

        <div className="absolute left-4 top-4">
          <span
            className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${getStatusClasses(
              space?.status
            )}`}
          >
            {space?.status || "draft"}
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-5">
          <div className="min-w-0">
            <h3 className="truncate text-xl font-semibold">{space?.name || "Untitled space"}</h3>

            <div className="mt-2 flex items-center gap-2 text-sm text-white/40">
              <MapPin size={15} />

              <span>{location || "Location not specified"}</span>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <p className="font-semibold">{formatMoney(space?.pricing?.amountKobo)}</p>

            <p className="text-xs text-white/35">{formatPricingType(space?.pricing?.type)}</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-4 border-y border-white/[0.07] py-4 text-sm text-white/45">
          <div className="flex items-center gap-2">
            <Users size={16} className="text-[#A98CFF]" />

            <span>Up to {space?.capacity || 1}</span>
          </div>

          {space?.pricing?.type === "hourly" && (
            <div className="flex items-center gap-2">
              <Clock3 size={16} className="text-[#A98CFF]" />

              <span>{space?.pricing?.minimumHours || 1} hr minimum</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <CalendarDays size={16} className="text-[#A98CFF]" />

            <span>{space?.totalBookings || 0} bookings</span>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={onManage}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#7C3BFF] px-4 text-sm font-semibold transition hover:bg-[#6A2EE6]"
          >
            <Settings2 size={16} />
            Manage listing
          </button>

          <button
            type="button"
            onClick={onAvailability}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm font-medium text-white/70 transition hover:bg-white/[0.07] hover:text-white"
          >
            <CalendarDays size={16} />
            Availability
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between">
          {space?.status === "active" ? (
            <button
              type="button"
              onClick={onView}
              className="inline-flex cursor-pointer items-center gap-2 px-1 py-2 text-sm text-white/45 transition hover:text-white"
            >
              <Eye size={15} />
              View listing
            </button>
          ) : (
            <span />
          )}

          {space?.status !== "archived" && (
            <button
              type="button"
              onClick={onArchive}
              disabled={archiving}
              className="inline-flex cursor-pointer items-center gap-2 px-1 py-2 text-sm text-white/30 transition hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Archive size={15} />

              {archiving ? "Archiving..." : "Archive"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function EmptySpaces({ onCreate }) {
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 bg-white/[0.02] px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-3xl border border-[#7C3BFF]/20 bg-[#7C3BFF]/10 text-[#A98CFF]">
        <Building2 size={28} />
      </div>

      <h3 className="mt-6 text-xl font-semibold">List your first space</h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-white/40">
        Add a venue, workspace, studio, meeting room or other bookable space to Demand Point.
      </p>

      <button
        type="button"
        onClick={onCreate}
        className="mt-6 inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] px-6 text-sm font-semibold transition hover:bg-[#6A2EE6]"
      >
        <Plus size={18} />
        List a space
      </button>
    </div>
  );
}

function DashboardLoading() {
  return (
    <main className="min-h-screen bg-black px-5 pb-32 pt-28 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="h-4 w-36 animate-pulse rounded bg-white/10" />

        <div className="mt-4 h-10 w-80 max-w-full animate-pulse rounded-xl bg-white/10" />

        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-40 animate-pulse rounded-3xl border border-white/10 bg-white/[0.035]"
            />
          ))}
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="h-[430px] animate-pulse rounded-3xl border border-white/10 bg-white/[0.025]"
            />
          ))}
        </div>
      </div>
    </main>
  );
}
