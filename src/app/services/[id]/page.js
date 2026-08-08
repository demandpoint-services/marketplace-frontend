"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import DatePicker from "react-datepicker";
import {
  BadgeCheck,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  Clock3,
  ImageIcon,
  MapPin,
  MessageSquareText,
  ShieldCheck,
  Star,
  UserRound,
  WalletCards,
  XCircle,
} from "lucide-react";

import "react-datepicker/dist/react-datepicker.css";

import { API_URL, createBooking, getArtisanReviews } from "@/lib/api";
import ReviewList from "@/components/reviews/ReviewList";

const API = API_URL;

function formatCurrency(value) {
  const amount = Number(value);

  if (!amount) return "Not specified";

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ArtisanProfilePage() {
  const { id } = useParams();
  const router = useRouter();

  const [artisan, setArtisan] = useState(null);
  const [portfolio, setPortfolio] = useState([]);

  const [reviews, setReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState({
    rating: 0,
    totalReviews: 0,
  });

  const [fetching, setFetching] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");

  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);

  const [form, setForm] = useState({
    address: "",
    notes: "",
  });

  const fetchArtisan = useCallback(async () => {
    setFetching(true);
    setError("");

    try {
      const [artisanResponse, portfolioResponse, reviewsData] =
        await Promise.all([
          fetch(`${API}/artisans/${id}`),

          fetch(`${API}/portfolio/artisan/${id}`),

          getArtisanReviews(id, {
            page: 1,
            limit: 10,
          }).catch((reviewError) => {
            console.error("Fetch artisan reviews error:", reviewError);

            return {
              reviews: [],
              rating: 0,
              totalReviews: 0,
            };
          }),
        ]);

      const artisanData = await artisanResponse.json();

      if (!artisanResponse.ok) {
        throw new Error(
          artisanData.message || "Unable to retrieve artisan profile.",
        );
      }

      let portfolioData = [];

      if (portfolioResponse.ok) {
        portfolioData = await portfolioResponse.json();
      }

      setArtisan(artisanData);

      setPortfolio(Array.isArray(portfolioData) ? portfolioData : []);

      setReviews(
        Array.isArray(reviewsData?.reviews) ? reviewsData.reviews : [],
      );

      setReviewSummary({
        rating: Number(reviewsData?.rating ?? artisanData?.rating ?? 0) || 0,

        totalReviews:
          Number(reviewsData?.totalReviews ?? artisanData?.totalReviews ?? 0) ||
          0,
      });
    } catch (err) {
      console.error("Fetch artisan error:", err);

      setError(err.message || "Unable to load artisan profile.");
    } finally {
      setFetching(false);
    }
  }, [id]);

  useEffect(() => {
    fetchArtisan();
  }, [fetchArtisan]);

  const formattedRating = useMemo(() => {
    const rating = Number(reviewSummary.rating || artisan?.rating || 0);

    return rating > 0 ? rating.toFixed(1) : "New";
  }, [artisan, reviewSummary.rating]);

  const handleBooking = async (event) => {
    event.preventDefault();

    if (booking || !artisan) return;

    setError("");

    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/login");
      return;
    }

    if (!selectedDate) {
      setError("Please select your preferred date.");
      return;
    }

    if (!selectedTime) {
      setError("Please select your preferred time.");
      return;
    }

    if (!form.address.trim()) {
      setError("Please provide the service address.");
      return;
    }

    setBooking(true);

    try {
      const result = await createBooking(
        {
          artisan: artisan._id,
          service: artisan.category,
          address: form.address.trim(),
          notes: form.notes.trim(),
          date: selectedDate,
          time: selectedTime.toLocaleTimeString("en-NG", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
        token,
      );

      if (!result?._id) {
        throw new Error(result?.message || "Booking failed.");
      }

      router.push("/bookings");
    } catch (err) {
      console.error("Booking error:", err);
      setError(err.message || "Unable to create booking.");
    } finally {
      setBooking(false);
    }
  };

  if (fetching) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/10 border-t-[#7C3BFF]" />
      </main>
    );
  }

  if (error && !artisan) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black px-5 text-white">
        <div className="w-full max-w-md rounded-3xl border border-red-500/20 bg-red-500/[0.06] p-7 text-center">
          <XCircle className="mx-auto text-red-400" size={38} />

          <h1 className="mt-5 text-xl font-semibold">Unable to load profile</h1>

          <p className="mt-3 text-sm leading-6 text-white/50">{error}</p>

          <button
            type="button"
            onClick={() => router.push("/services")}
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-black"
          >
            <ChevronLeft size={17} />
            Back to services
          </button>
        </div>
      </main>
    );
  }

  const user = artisan.user || {};
  const isAvailable = artisan.available !== false;

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.13),transparent_43%)]" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => router.back()}
          className="cursor-pointer mb-7 inline-flex items-center gap-2 text-sm text-white/45 transition hover:text-white"
        >
          <ChevronLeft size={18} />
          Back to professionals
        </button>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
          <div className="space-y-8">
            {/* Profile header */}
            <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035]">
              <div className="relative h-36 bg-[linear-gradient(120deg,rgba(97,0,255,0.75),rgba(124,59,255,0.15),transparent)]">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_40%)]" />
              </div>

              <div className="relative px-5 pb-7 sm:px-8">
                <div className="-mt-16 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
                    <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-3xl border-4 border-[#080808] bg-zinc-900">
                      {user.profileImage ? (
                        <img
                          src={user.profileImage}
                          alt={user.name || "Artisan"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-white/25">
                          <UserRound size={42} />
                        </div>
                      )}

                      <span
                        className={`absolute bottom-2 right-2 h-5 w-5 rounded-full border-[3px] border-[#080808] ${
                          isAvailable ? "bg-emerald-500" : "bg-zinc-500"
                        }`}
                      />
                    </div>

                    <div className="pb-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                          {user.name || "Artisan"}
                        </h1>

                        {user.isVerified && (
                          <BadgeCheck
                            size={23}
                            className="text-blue-400"
                            aria-label="Verified account"
                          />
                        )}
                      </div>

                      <p className="mt-2 text-lg font-medium text-[#A98CFF]">
                        {artisan.category}
                      </p>

                      <p className="mt-2 flex items-center gap-2 text-sm text-white/45">
                        <MapPin size={15} />
                        {user.location || "Location not provided"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-4 py-2 text-sm text-amber-300">
                    <Star size={15} fill="currentColor" />
                    {formattedRating === "New"
                      ? "New professional"
                      : `${formattedRating} rating`}
                  </span>

                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm ${
                      isAvailable
                        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                        : "border-white/10 bg-white/5 text-white/45"
                    }`}
                  >
                    <CheckCircle2 size={15} />
                    {isAvailable ? "Available" : "Unavailable"}
                  </span>

                  {user.isVerified && (
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#7C3BFF]/25 bg-[#7C3BFF]/10 px-4 py-2 text-sm text-[#B59AFF]">
                      <ShieldCheck size={15} />
                      Email verified
                    </span>
                  )}
                </div>

                <div className="mt-8">
                  <h2 className="text-lg font-semibold">
                    About this professional
                  </h2>

                  <p className="mt-3 max-w-3xl text-sm leading-7 text-white/50">
                    {user.bio ||
                      "This professional has not added a description yet."}
                  </p>
                </div>
              </div>
            </section>

            {/* Stats */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <ProfileStat
                icon={BriefcaseBusiness}
                label="Profession"
                value={artisan.category}
              />

              <ProfileStat
                icon={CalendarDays}
                label="Experience"
                value={
                  artisan.yearsOfExperience
                    ? `${artisan.yearsOfExperience} year${
                        artisan.yearsOfExperience === 1 ? "" : "s"
                      }`
                    : "Not specified"
                }
              />

              <ProfileStat
                icon={Star}
                label="Reviews"
                value={`${reviewSummary.totalReviews}`}
              />

              <ProfileStat
                icon={CheckCircle2}
                label="Completed jobs"
                value={`${artisan.completedJobs || 0}`}
              />
            </section>

            {/* Skills */}
            <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
              <h2 className="text-xl font-semibold">Skills and services</h2>

              {artisan.skills?.length ? (
                <div className="mt-5 flex flex-wrap gap-3">
                  {artisan.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/65"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-white/40">
                  No additional skills have been listed yet.
                </p>
              )}
            </section>

            {/* Pricing */}
            <section className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-6">
                <WalletCards className="text-[#A98CFF]" size={24} />
                <p className="mt-5 text-sm text-white/40">Minimum charge</p>
                <p className="mt-2 text-xl font-semibold">
                  {formatCurrency(artisan.minimumCharge)}
                </p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-6">
                <Clock3 className="text-[#A98CFF]" size={24} />
                <p className="mt-5 text-sm text-white/40">Hourly rate</p>
                <p className="mt-2 text-xl font-semibold">
                  {formatCurrency(artisan.hourlyRate)}
                </p>
              </div>
            </section>

            {/* Portfolio */}
            <section>
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold">Portfolio</h2>
                </div>

                <span className="text-sm text-white/35">
                  {portfolio.length} item{portfolio.length === 1 ? "" : "s"}
                </span>
              </div>

              {portfolio.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] p-10 text-center">
                  <ImageIcon size={34} className="mx-auto text-white/20" />

                  <p className="mt-4 font-medium">No portfolio work yet</p>

                  <p className="mt-2 text-sm text-white/35">
                    This artisan has not uploaded previous work.
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {portfolio.map((item) => (
                    <PortfolioItem key={item._id} item={item} />
                  ))}
                </div>
              )}
            </section>

            {/* Reviews */}
            <ReviewList
              reviews={reviews}
              rating={reviewSummary.rating}
              totalReviews={reviewSummary.totalReviews}
            />
          </div>

          {/* Booking panel */}
          <aside className="lg:sticky lg:top-28">
            <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-2xl sm:p-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#7C3BFF]/25 bg-[#7C3BFF]/10 px-4 py-2 text-sm text-[#B59AFF]">
                <CalendarDays size={15} />
                Request a booking
              </div>

              <h2 className="mt-5 text-2xl font-semibold">
                Book this professional
              </h2>

              <p className="mt-2 text-sm leading-6 text-white/45">
                Choose your preferred date and time and describe the service you
                need.
              </p>

              {error && artisan && (
                <div className="mt-5 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              <form onSubmit={handleBooking} className="mt-7 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm text-white/55">
                      Preferred date
                    </label>

                    <DatePicker
                      selected={selectedDate}
                      onChange={setSelectedDate}
                      minDate={new Date()}
                      placeholderText="Choose date"
                      wrapperClassName="w-full"
                      className="h-14 w-full rounded-2xl border border-white/10 bg-black/40 px-4 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-white/55">
                      Preferred time
                    </label>

                    <DatePicker
                      selected={selectedTime}
                      onChange={setSelectedTime}
                      showTimeSelect
                      showTimeSelectOnly
                      timeIntervals={30}
                      dateFormat="h:mm aa"
                      placeholderText="Choose time"
                      wrapperClassName="w-full"
                      className="h-14 w-full rounded-2xl border border-white/10 bg-black/40 px-4 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-white/55">
                    Service address
                  </label>

                  <div className="relative">
                    <MapPin
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
                    />

                    <input
                      type="text"
                      required
                      value={form.address}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          address: event.target.value,
                        }))
                      }
                      placeholder="Where should the artisan come?"
                      className="h-14 w-full rounded-2xl border border-white/10 bg-black/40 pl-12 pr-4 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-white/55">
                    Work description
                  </label>

                  <div className="relative">
                    <MessageSquareText
                      size={18}
                      className="absolute left-4 top-4 text-white/30"
                    />

                    <textarea
                      rows={5}
                      value={form.notes}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          notes: event.target.value,
                        }))
                      }
                      placeholder="Describe the work you need..."
                      className="w-full resize-none rounded-2xl border border-white/10 bg-black/40 py-4 pl-12 pr-4 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF]"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-black/30 p-5">
                  <SummaryRow label="Service" value={artisan.category} />
                  <SummaryRow label="Professional" value={user.name} />

                  <SummaryRow
                    label="Availability"
                    value={isAvailable ? "Available" : "Unavailable"}
                    valueClassName={
                      isAvailable ? "text-emerald-300" : "text-white/40"
                    }
                  />
                </div>

                <button
                  type="submit"
                  disabled={booking || !isAvailable}
                  className="flex h-14 w-full cursor-pointer items-center justify-center rounded-2xl bg-[#7C3BFF] font-semibold text-white transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-white/50"
                >
                  {booking ? (
                    <span className="flex items-center gap-3">
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                      Sending request...
                    </span>
                  ) : isAvailable ? (
                    "Request booking"
                  ) : (
                    "Currently unavailable"
                  )}
                </button>
              </form>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}

function ProfileStat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-5">
      <Icon size={20} className="text-[#A98CFF]" />

      <p className="mt-5 text-xs uppercase tracking-wide text-white/30">
        {label}
      </p>

      <p className="mt-2 font-semibold text-white/80">{value}</p>
    </div>
  );
}

function SummaryRow({ label, value, valueClassName = "text-white/80" }) {
  return (
    <div className="flex items-start justify-between gap-5 border-b border-white/10 py-3 first:pt-0 last:border-b-0 last:pb-0">
      <span className="text-sm text-white/40">{label}</span>

      <span
        className={`max-w-[60%] text-right text-sm font-medium ${valueClassName}`}
      >
        {value || "Not provided"}
      </span>
    </div>
  );
}

function PortfolioItem({ item }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035]">
      <div className="aspect-[4/3] bg-black">
        {item.mediaType === "image" && (
          <img
            src={item.url}
            alt={item.title}
            className="h-full w-full object-cover"
          />
        )}

        {item.mediaType === "video" && (
          <video
            src={item.url}
            controls
            preload="metadata"
            className="h-full w-full object-cover"
          />
        )}

        {item.mediaType === "document" && (
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="flex h-full flex-col items-center justify-center gap-3 text-white/50"
          >
            <BriefcaseBusiness size={34} />
            Open document
          </a>
        )}
      </div>

      <div className="p-4">
        <h3 className="truncate font-medium">{item.title}</h3>

        {item.description && (
          <p className="mt-2 line-clamp-2 text-sm leading-5 text-white/40">
            {item.description}
          </p>
        )}
      </div>
    </article>
  );
}
