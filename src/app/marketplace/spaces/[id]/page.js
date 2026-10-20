"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleAlert,
  Clock3,
  LoaderCircle,
  MapPin,
  ShieldCheck,
  Users,
  X,
  ChevronLeft,
  ChevronRight,
  Expand,
} from "lucide-react";
import {
  checkMarketplaceSpaceAvailability,
  createSpaceBooking,
  getMarketplaceSpace,
  getSpaceBooking,
  initializeSpaceBookingPayment,
} from "@/lib/api";

const PENDING_PAYMENT_KEY = "demandpoint_pending_space_payment";

const money = (kobo) => `₦${Math.round(Number(kobo || 0) / 100).toLocaleString("en-NG")}`;

const label = (v = "") => v.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());

const today = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

const hours12 = Array.from({ length: 12 }, (_, i) => i + 1);

const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));

function to24Hour(hour, minute, period) {
  if (!hour || !minute || !period) return "";

  let h = Number(hour);

  if (period === "AM") {
    if (h === 12) h = 0;
  } else {
    if (h !== 12) h += 12;
  }

  return `${String(h).padStart(2, "0")}:${minute}`;
}

function formatBookingDate(value) {
  if (!value) return "—";

  // Handles YYYY-MM-DD without allowing timezone conversion
  // to shift the displayed date.
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-");

    return new Intl.DateTimeFormat("en-NG", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(Number(year), Number(month) - 1, Number(day)));
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

function formatTime(value) {
  if (!value) return "—";

  const [hourString, minuteString = "00"] = String(value).split(":");
  const hour = Number(hourString);

  if (Number.isNaN(hour)) return value;

  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;

  return `${displayHour}:${minuteString} ${period}`;
}

export default function SpaceDetailsPage() {
  const { id } = useParams();
  const router = useRouter();

  const [space, setSpace] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const [startHour, setStartHour] = useState("");
  const [startMinute, setStartMinute] = useState("00");
  const [startPeriod, setStartPeriod] = useState("AM");

  const [endHour, setEndHour] = useState("");
  const [endMinute, setEndMinute] = useState("00");
  const [endPeriod, setEndPeriod] = useState("AM");

  const [guests, setGuests] = useState(1);
  const [note, setNote] = useState("");

  const [availability, setAvailability] = useState(null);
  const [checking, setChecking] = useState(false);
  const [booking, setBooking] = useState(false);

  const [paymentRecovery, setPaymentRecovery] = useState(null);
  const [recoveringPayment, setRecoveringPayment] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;

    setLoading(true);
    setError("");

    try {
      const data = await getMarketplaceSpace(id);
      setSpace(data?.space || null);
    } catch (e) {
      setError(e?.message || "Unable to load this space.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setAvailability(null);
  }, [date, startTime, endTime]);

  useEffect(() => {
    setStartTime(startHour ? to24Hour(startHour, startMinute, startPeriod) : "");
  }, [startHour, startMinute, startPeriod]);

  useEffect(() => {
    setEndTime(endHour ? to24Hour(endHour, endMinute, endPeriod) : "");
  }, [endHour, endMinute, endPeriod]);

  /*
   * PAYMENT RECOVERY
   *
   * Paystack may return the customer to this page instead of the dedicated
   * verification page when checkout is closed.
   *
   * Before redirecting to Paystack we store the booking ID in localStorage.
   * When this page is shown again, we retrieve the booking from the backend
   * and use MongoDB as the source of truth.
   */
  useEffect(() => {
    if (!id) return;

    let active = true;

    async function recoverPendingPayment() {
      let raw;

      try {
        raw = localStorage.getItem(PENDING_PAYMENT_KEY);
      } catch {
        return;
      }

      if (!raw) {
        if (active) {
          setBooking(false);
          setRecoveringPayment(false);
        }
        return;
      }

      let pending;

      try {
        pending = JSON.parse(raw);
      } catch {
        localStorage.removeItem(PENDING_PAYMENT_KEY);

        if (active) {
          setBooking(false);
          setRecoveringPayment(false);
        }

        return;
      }

      if (!pending?.bookingId || String(pending?.spaceId) !== String(id)) {
        if (active) {
          setBooking(false);
          setRecoveringPayment(false);
        }
        return;
      }

      if (active) {
        setRecoveringPayment(true);
        setError("");
      }

      try {
        const data = await getSpaceBooking(pending.bookingId);
        const recoveredBooking = data?.booking;

        if (!active) return;

        if (!recoveredBooking) {
          throw new Error("The pending booking could not be found.");
        }

        const paymentStatus = recoveredBooking?.payment?.status;
        const bookingStatus = recoveredBooking?.status;

        const paymentConfirmed =
          paymentStatus === "paid" && ["confirmed", "completed"].includes(bookingStatus);

        const bookingEnded = ["cancelled", "declined", "expired"].includes(bookingStatus);

        if (paymentConfirmed) {
          setPaymentRecovery(recoveredBooking);
          setAvailability(null);
          setError("");

          localStorage.removeItem(PENDING_PAYMENT_KEY);
        } else if (bookingEnded) {
          localStorage.removeItem(PENDING_PAYMENT_KEY);

          setError(
            `This reservation is ${label(bookingStatus)}. Please choose another time and try again.`
          );
        }
      } catch (e) {
        console.error("Unable to recover space payment:", e);
      } finally {
        if (active) {
          setRecoveringPayment(false);
          setBooking(false);
        }
      }
    }

    recoverPendingPayment();

    const handlePageShow = () => {
      recoverPendingPayment();
    };

    const handleFocus = () => {
      recoverPendingPayment();
    };

    window.addEventListener("pageshow", handlePageShow);
    window.addEventListener("focus", handleFocus);

    return () => {
      active = false;

      window.removeEventListener("pageshow", handlePageShow);
      window.removeEventListener("focus", handleFocus);
    };
  }, [id]);

  const images = useMemo(
    () => (Array.isArray(space?.media) ? space.media.filter((item) => item?.url) : []),
    [space]
  );

  const galleryImages = useMemo(() => {
    const photos = images.filter((item) => item.type !== "video");

    if (photos.length) return photos;

    return space?.coverImage ? [{ url: space.coverImage, alt: space.name }] : [];
  }, [images, space]);

  const selectedImage = galleryImages[activeImage] || galleryImages[0];

  const previousImage = useCallback(() => {
    setActiveImage((current) => (current - 1 + galleryImages.length) % galleryImages.length);
  }, [galleryImages.length]);

  const nextImage = useCallback(() => {
    setActiveImage((current) => (current + 1) % galleryImages.length);
  }, [galleryImages.length]);

  useEffect(() => {
    if (!galleryOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setGalleryOpen(false);

      if (event.key === "ArrowLeft" && galleryImages.length > 1) {
        previousImage();
      }

      if (event.key === "ArrowRight" && galleryImages.length > 1) {
        nextImage();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [galleryOpen, galleryImages.length, previousImage, nextImage]);

  async function check() {
    if (!date || !startTime || !endTime) {
      setError("Choose a date, start time and end time first.");
      return;
    }

    setChecking(true);
    setError("");
    setPaymentRecovery(null);

    try {
      const result = await checkMarketplaceSpaceAvailability(id, {
        date,
        startTime,
        endTime,
      });

      setAvailability(result);
    } catch (e) {
      setAvailability(null);
      setError(e?.message || "Unable to check availability.");
    } finally {
      setChecking(false);
    }
  }

  async function reserve() {
    if (!availability?.available) return;

    if (!localStorage.getItem("token")) {
      router.push(`/login?next=${encodeURIComponent(`/marketplace/spaces/${id}`)}`);
      return;
    }

    if (Number(guests) < 1 || Number(guests) > Number(space.capacity)) {
      setError(`Guests must be between 1 and ${space.capacity}.`);
      return;
    }

    setBooking(true);
    setError("");

    try {
      const held = await createSpaceBooking({
        spaceId: id,
        date,
        startTime,
        endTime,
        guests: Number(guests),
        customerNote: note.trim(),
      });

      const bookingId = held?.booking?._id;

      if (!bookingId) {
        throw new Error("Reservation was created but no booking ID was returned.");
      }

      const payment = await initializeSpaceBookingPayment(bookingId);

      const url = payment?.payment?.authorizationUrl;

      if (!url) {
        throw new Error("Payment checkout URL was not returned.");
      }

      /*
       * Save the booking BEFORE leaving Demand Point.
       *
       * This allows the page to recover the booking if Paystack checkout
       * returns the customer here instead of the callback page.
       */
      localStorage.setItem(
        PENDING_PAYMENT_KEY,
        JSON.stringify({
          bookingId,
          spaceId: id,
          reference: payment?.payment?.reference || "",
          createdAt: Date.now(),
        })
      );

      window.location.assign(url);
    } catch (e) {
      setError(e?.message || "Unable to reserve this space.");
      setBooking(false);
    }
  }

  if (loading) {
    return <State text="Loading space…" />;
  }

  if (!space) {
    return <State text={error || "Space not found."} error onAction={load} />;
  }

  const hero = space.coverImage || images[0]?.url;

  const recoveredTotal =
    paymentRecovery?.payment?.amountPaidKobo || paymentRecovery?.pricingSnapshot?.totalKobo || 0;

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(124,58,255,.13),transparent_38%)]" />

      <div className="relative mx-auto max-w-7xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => router.push("/marketplace/spaces")}
          className="mb-7 inline-flex items-center gap-2 text-sm text-white/45 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          Back to spaces
        </button>

        {error && (
          <div className="mb-6 flex gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            <CircleAlert size={18} className="shrink-0" />
            {error}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_420px] xl:gap-12">
          {/* LEFT SIDE */}
          <div>
            <div className="relative overflow-hidden rounded-[30px] border border-white/10 bg-white/[.035]">
              <div className="relative aspect-[16/10] bg-white/[.03]">
                {selectedImage?.url ? (
                  <>
                    <img
                      src={selectedImage.url}
                      alt={selectedImage.alt || space.name}
                      className="h-full w-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => setGalleryOpen(true)}
                      aria-label="View photo fullscreen"
                      className="absolute right-4 top-4 rounded-xl border border-white/20 bg-black/65 p-3 text-white backdrop-blur-md transition hover:bg-black/85"
                    >
                      <Expand size={19} />
                    </button>

                    {galleryImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={previousImage}
                          aria-label="Previous photo"
                          className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-black/65 p-3 text-white transition hover:bg-[#6100FF]"
                        >
                          <ChevronLeft size={23} />
                        </button>

                        <button
                          type="button"
                          onClick={nextImage}
                          aria-label="Next photo"
                          className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-black/65 p-3 text-white transition hover:bg-[#6100FF]"
                        >
                          <ChevronRight size={23} />
                        </button>

                        <div className="absolute bottom-4 right-4 rounded-full bg-black/70 px-4 py-2 text-xs text-white backdrop-blur-md">
                          {activeImage + 1} / {galleryImages.length}
                        </div>
                      </>
                    )}
                  </>
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Building2 size={64} className="text-white/15" />
                  </div>
                )}
              </div>
            </div>

            {galleryImages.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
                {galleryImages.map((photo, index) => (
                  <button
                    key={photo.publicId || photo.url || index}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={`View photo ${index + 1}`}
                    aria-pressed={activeImage === index}
                    className={`relative h-24 w-32 shrink-0 overflow-hidden rounded-2xl border-2 transition ${
                      activeImage === index
                        ? "border-[#8B5CF6]"
                        : "border-white/10 hover:border-white/40"
                    }`}
                  >
                    <img
                      src={photo.url}
                      alt={photo.alt || `${space.name} photo ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="mt-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#7C3BFF]/25 bg-[#7C3BFF]/10 px-3 py-1.5 text-xs text-[#B49DFF]">
                  {label(space.category)}
                </span>

                {space.verified && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs text-emerald-300">
                    <ShieldCheck size={13} />
                    Verified
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                {space.name}
              </h1>

              <p className="mt-4 flex items-center gap-2 text-sm text-white/45">
                <MapPin size={16} />

                {[space.location?.address, space.location?.city, space.location?.state]
                  .filter(Boolean)
                  .join(", ")}
              </p>

              <p className="mt-7 max-w-3xl whitespace-pre-line text-sm leading-7 text-white/60 sm:text-base">
                {space.description || "More information about this space will be available soon."}
              </p>
            </div>

            <div className="mt-9 grid gap-4 sm:grid-cols-2">
              <Info
                icon={Users}
                title={`Up to ${space.capacity} guests`}
                text="Maximum space capacity"
              />

              <Info
                icon={Clock3}
                title={`${money(space.pricing?.amountKobo)} / ${
                  space.pricing?.type === "daily"
                    ? "day"
                    : space.pricing?.type === "fixed"
                      ? "booking"
                      : "hour"
                }`}
                text={
                  space.pricing?.minimumHours > 1
                    ? `Minimum ${space.pricing.minimumHours} hours`
                    : "Flexible reservation"
                }
              />
            </div>

            {space.amenities?.length > 0 && (
              <section className="mt-10">
                <h2 className="text-xl font-semibold">Amenities</h2>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {space.amenities.map((a) => (
                    <div
                      key={a}
                      className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[.025] px-4 py-3 text-sm text-white/65"
                    >
                      <Check size={15} className="text-[#9C7BFF]" />
                      {a}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {space.rules?.length > 0 && (
              <section className="mt-10">
                <h2 className="text-xl font-semibold">Space rules</h2>

                <div className="mt-4 space-y-2">
                  {space.rules.map((r) => (
                    <p key={r} className="flex gap-3 text-sm leading-6 text-white/50">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-white/30" />
                      {r}
                    </p>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* RIGHT SIDE */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[30px] border border-white/10 bg-[#090909]/95 p-5 shadow-2xl sm:p-6">
              {recoveringPayment && !paymentRecovery ? (
                /*
                 * We deliberately hide the reservation form while checking
                 * the previous Paystack transaction. This prevents the user
                 * from accidentally creating another booking.
                 */
                <div className="py-8">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#7C3BFF]/20 bg-[#7C3BFF]/10">
                    <LoaderCircle size={24} className="animate-spin text-[#A98BFF]" />
                  </div>

                  <div className="mt-5 text-center">
                    <h2 className="text-lg font-semibold">Checking your payment</h2>

                    <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-white/45">
                      We're confirming the status of your recent reservation. This should only take
                      a moment.
                    </p>
                  </div>
                </div>
              ) : paymentRecovery ? (
                /*
                 * CONFIRMED BOOKING
                 */
                <div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/10">
                    <CheckCircle2 size={27} className="text-emerald-300" />
                  </div>

                  <p className="mt-5 text-xs uppercase tracking-[.2em] text-emerald-300/70">
                    Payment successful
                  </p>

                  <h2 className="mt-2 text-2xl font-semibold">Booking confirmed</h2>

                  <p className="mt-3 text-sm leading-6 text-white/50">
                    Your payment was received and your reservation for{" "}
                    <span className="font-medium text-white">{space.name}</span> has been confirmed.
                  </p>

                  <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-white/[.025]">
                    <BookingRow
                      label="Date"
                      value={formatBookingDate(paymentRecovery.bookingDate || paymentRecovery.date)}
                    />

                    <BookingRow
                      label="Time"
                      value={`${formatTime(
                        paymentRecovery.startTime
                      )} – ${formatTime(paymentRecovery.endTime)}`}
                    />

                    <BookingRow label="Guests" value={`${paymentRecovery.guests || 1}`} />

                    {paymentRecovery?.payment?.reference && (
                      <BookingRow
                        label="Reference"
                        value={paymentRecovery.payment.reference}
                        small
                      />
                    )}

                    <div className="flex items-center justify-between gap-4 border-t border-white/10 px-4 py-4">
                      <span className="text-sm text-white/40">Amount paid</span>

                      <span className="text-lg font-semibold text-white">
                        {money(recoveredTotal)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 rounded-2xl border border-emerald-400/15 bg-emerald-400/[.06] p-4">
                    <div className="flex gap-3">
                      <ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-300" />

                      <p className="text-xs leading-5 text-emerald-100/65">
                        Your reservation is secured. You can view the full booking details and
                        status from your bookings page.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => router.push("/space-bookings")}
                    className="mt-5 inline-flex h-13 w-full items-center justify-center rounded-2xl bg-[#6100FF] px-5 text-sm font-semibold shadow-[0_10px_35px_rgba(97,0,255,.25)] transition hover:bg-[#7119FF]"
                  >
                    View my booking
                  </button>

                  <button
                    type="button"
                    onClick={() => router.push("/marketplace/spaces")}
                    className="mt-3 inline-flex h-12 w-full items-center justify-center rounded-2xl border border-white/10 bg-white/[.04] px-5 text-sm font-medium text-white/70 transition hover:bg-white/[.08] hover:text-white"
                  >
                    Browse more spaces
                  </button>
                </div>
              ) : (
                /*
                 * NORMAL RESERVATION FORM
                 */
                <>
                  <p className="text-xs uppercase tracking-[.2em] text-white/35">
                    Reserve this space
                  </p>

                  <div className="mt-3 flex items-end gap-2">
                    <span className="text-3xl font-semibold">
                      {money(space.pricing?.amountKobo)}
                    </span>

                    <span className="pb-1 text-sm text-white/35">
                      /
                      {space.pricing?.type === "daily"
                        ? "day"
                        : space.pricing?.type === "fixed"
                          ? "booking"
                          : "hour"}
                    </span>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <Field label="Date">
                      <input
                        type="date"
                        min={today()}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="input"
                      />
                    </Field>

                    <Field label="Guests">
                      <input
                        type="number"
                        min="1"
                        max={space.capacity}
                        value={guests}
                        onChange={(e) => setGuests(e.target.value)}
                        className="input"
                      />
                    </Field>

                    <TimePicker
                      label="Start time"
                      hour={startHour}
                      minute={startMinute}
                      period={startPeriod}
                      setHour={setStartHour}
                      setMinute={setStartMinute}
                      setPeriod={setStartPeriod}
                    />

                    <TimePicker
                      label="End time"
                      hour={endHour}
                      minute={endMinute}
                      period={endPeriod}
                      setHour={setEndHour}
                      setMinute={setEndMinute}
                      setPeriod={setEndPeriod}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={check}
                    disabled={checking || booking}
                    className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[.06] text-sm font-medium transition hover:bg-white/[.1] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {checking ? (
                      <LoaderCircle size={17} className="animate-spin" />
                    ) : (
                      <CalendarDays size={17} />
                    )}

                    {checking ? "Checking availability…" : "Check availability"}
                  </button>

                  {availability && (
                    <div
                      className={`mt-4 rounded-2xl border p-4 ${
                        availability.available
                          ? "border-emerald-400/20 bg-emerald-400/[.08]"
                          : "border-red-400/20 bg-red-400/[.08]"
                      }`}
                    >
                      <div className="flex gap-3">
                        {availability.available ? (
                          <CheckCircle2 size={19} className="shrink-0 text-emerald-300" />
                        ) : (
                          <X size={19} className="shrink-0 text-red-300" />
                        )}

                        <div>
                          <p
                            className={`text-sm font-medium ${
                              availability.available ? "text-emerald-200" : "text-red-200"
                            }`}
                          >
                            {availability.message}
                          </p>

                          {availability.available && availability.quote && (
                            <p className="mt-2 text-2xl font-semibold">
                              {money(availability.quote.totalKobo)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {availability?.available && (
                    <>
                      <Field label="Note to space owner" extra="mt-4">
                        <textarea
                          value={note}
                          onChange={(e) => setNote(e.target.value.slice(0, 500))}
                          rows={5}
                          maxLength={500}
                          placeholder="Add any instructions, setup requirements, event details or other information for the space owner..."
                          className="input min-h-[140px] h-auto resize-y py-3 leading-6"
                        />

                        <div className="mt-1.5 text-right text-[11px] text-white/25">
                          {note.length}/500
                        </div>
                      </Field>

                      <button
                        type="button"
                        onClick={reserve}
                        disabled={booking}
                        className="mt-4 inline-flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[#6100FF] px-5 text-sm font-semibold shadow-[0_10px_35px_rgba(97,0,255,.25)] transition hover:bg-[#7119FF] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {booking && <LoaderCircle size={17} className="animate-spin" />}

                        {booking ? "Preparing checkout…" : "Reserve & continue to payment"}
                      </button>

                      <p className="mt-3 text-center text-[11px] leading-5 text-white/30">
                        Your reservation is held temporarily while you complete payment. Final
                        availability is checked again before the hold is created.
                      </p>
                    </>
                  )}
                </>
              )}
            </div>
          </aside>
        </div>
      </div>

      {galleryOpen && selectedImage?.url && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Space photo gallery"
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 p-4"
        >
          <button
            type="button"
            onClick={() => setGalleryOpen(false)}
            aria-label="Close gallery"
            className="absolute right-5 top-5 z-20 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
          >
            <X size={23} />
          </button>

          <img
            src={selectedImage.url}
            alt={selectedImage.alt || space.name}
            className="max-h-[85vh] max-w-full object-contain"
          />

          {galleryImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={previousImage}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-[#6100FF] sm:left-8"
              >
                <ChevronLeft size={26} />
              </button>

              <button
                type="button"
                onClick={nextImage}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-[#6100FF] sm:right-8"
              >
                <ChevronRight size={26} />
              </button>
            </>
          )}

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-5 py-2 text-sm text-white">
            {activeImage + 1} of {galleryImages.length}
          </div>
        </div>
      )}

      <style jsx>{`
        .input {
          height: 48px;
          width: 100%;
          border-radius: 14px;
          border: 1px solid rgba(255, 255, 255, 0.1);
          background: rgba(255, 255, 255, 0.035);
          padding: 0 12px;
          color: white;
          font-size: 14px;
          outline: none;
        }

        .input:focus {
          border-color: rgba(124, 59, 255, 0.55);
        }

        .input:disabled {
          cursor: not-allowed;
          opacity: 0.5;
        }
      `}</style>
    </main>
  );
}

function BookingRow({ label: rowLabel, value, small = false }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3.5 last:border-b-0">
      <span className="shrink-0 text-sm text-white/40">{rowLabel}</span>

      <span
        className={`text-right text-white/80 ${
          small ? "max-w-[220px] break-all text-[11px]" : "text-sm font-medium"
        }`}
      >
        {value || "—"}
      </span>
    </div>
  );
}

function Field({ label: fieldLabel, children, extra = "" }) {
  return (
    <label className={`block ${extra}`}>
      <span className="mb-2 block text-xs text-white/40">{fieldLabel}</span>

      {children}
    </label>
  );
}

function TimePicker({ label: pickerLabel, hour, minute, period, setHour, setMinute, setPeriod }) {
  return (
    <Field label={pickerLabel}>
      <div className="grid grid-cols-[1fr_1fr_1.15fr] gap-1.5">
        <select
          value={hour}
          onChange={(e) => setHour(e.target.value)}
          className="input appearance-none px-2"
          aria-label={`${pickerLabel} hour`}
        >
          <option value="" className="bg-[#111]">
            --
          </option>

          {hours12.map((h) => (
            <option key={h} value={h} className="bg-[#111]">
              {h}
            </option>
          ))}
        </select>

        <select
          value={minute}
          onChange={(e) => setMinute(e.target.value)}
          className="input appearance-none px-2"
          aria-label={`${pickerLabel} minute`}
        >
          {minutes.map((m) => (
            <option key={m} value={m} className="bg-[#111]">
              {m}
            </option>
          ))}
        </select>

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="input appearance-none px-2"
          aria-label={`${pickerLabel} AM or PM`}
        >
          <option value="AM" className="bg-[#111]">
            AM
          </option>

          <option value="PM" className="bg-[#111]">
            PM
          </option>
        </select>
      </div>
    </Field>
  );
}

function Info({ icon: Icon, title, text }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[.025] p-5">
      <Icon size={20} className="mb-4 text-[#A98CFF]" />

      <p className="font-medium">{title}</p>

      <p className="mt-1 text-xs text-white/35">{text}</p>
    </div>
  );
}

function State({ text, error, onAction }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-5 text-white">
      <div className="text-center">
        {error ? (
          <CircleAlert className="mx-auto mb-4 text-red-300" />
        ) : (
          <LoaderCircle className="mx-auto mb-4 animate-spin text-[#8B63FF]" />
        )}

        <p className="text-white/60">{text}</p>

        {onAction && (
          <button
            type="button"
            onClick={onAction}
            className="mt-5 rounded-xl bg-white px-4 py-2 text-sm text-black"
          >
            Try again
          </button>
        )}
      </div>
    </main>
  );
}
