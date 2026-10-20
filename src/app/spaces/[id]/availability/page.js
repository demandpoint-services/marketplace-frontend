"use client";

import { use, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Plus,
  Trash2,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { API_URL, getMySpace } from "@/lib/api";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const emptySchedule = () =>
  DAYS.map((_, dayOfWeek) => ({
    dayOfWeek,
    enabled: false,
    windows: [],
  }));

const field =
  "rounded-xl border border-white/15 bg-[#111116] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500";

async function ownerRequest(path, method, payload) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please sign in to manage this space.");
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(payload ? { "Content-Type": "application/json" } : {}),
    },
    ...(payload ? { body: JSON.stringify(payload) } : {}),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok || data?.success === false) {
    throw new Error(data?.message || "Request failed.");
  }

  return data;
}

function normalizeSchedule(schedule) {
  const days = emptySchedule();

  for (const day of Array.isArray(schedule) ? schedule : []) {
    if (Number.isInteger(day.dayOfWeek) && day.dayOfWeek >= 0 && day.dayOfWeek < 7) {
      days[day.dayOfWeek] = {
        dayOfWeek: day.dayOfWeek,
        enabled: Boolean(day.enabled),
        windows: Array.isArray(day.windows)
          ? day.windows.map((w) => ({
              startTime: w.startTime || "09:00",
              endTime: w.endTime || "17:00",
            }))
          : [],
      };
    }
  }

  return days;
}

function validateSchedule(schedule) {
  for (const day of schedule) {
    if (!day.enabled) continue;

    if (!day.windows.length) {
      return `${DAYS[day.dayOfWeek]} needs at least one opening window.`;
    }

    const sorted = [...day.windows].sort((a, b) => a.startTime.localeCompare(b.startTime));

    for (let i = 0; i < sorted.length; i++) {
      const window = sorted[i];

      if (
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(window.startTime) ||
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(window.endTime) ||
        window.startTime >= window.endTime
      ) {
        return `Check the opening and closing times for ${DAYS[day.dayOfWeek]}.`;
      }

      if (i && sorted[i - 1].endTime > window.startTime) {
        return `${DAYS[day.dayOfWeek]} has overlapping windows.`;
      }
    }
  }

  return "";
}

function lagosISO(localValue) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(localValue)) {
    return null;
  }

  // Africa/Lagos is UTC+01:00 year-round.
  const date = new Date(`${localValue}:00+01:00`);

  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function formatLagos(date) {
  if (!date) return "—";

  return new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(date));
}

function to12Hour(time24 = "09:00") {
  const [hourString, minuteString] = time24.split(":");
  const hour = Number(hourString);
  const minute = Number(minuteString);

  if (
    !Number.isInteger(hour) ||
    hour < 0 ||
    hour > 23 ||
    !Number.isInteger(minute) ||
    minute < 0 ||
    minute > 59
  ) {
    return { hour: "9", minute: "00", period: "AM" };
  }

  return {
    hour: String(hour % 12 || 12),
    minute: String(minute).padStart(2, "0"),
    period: hour >= 12 ? "PM" : "AM",
  };
}

function to24Hour(hour12, minute, period) {
  let hour = Number(hour12) % 12;

  if (period === "PM") hour += 12;

  return `${String(hour).padStart(2, "0")}:${minute}`;
}

function Time12Input({ value, onChange, label }) {
  const time = to12Hour(value);

  const selectClass =
    "rounded-lg border border-white/15 bg-[#111116] px-2 py-2.5 text-sm text-white outline-none focus:border-violet-500";

  return (
    <div className="flex items-center gap-1.5" role="group" aria-label={label}>
      <select
        aria-label={`${label} hour`}
        className={selectClass}
        value={time.hour}
        onChange={(e) => onChange(to24Hour(e.target.value, time.minute, time.period))}
      >
        {Array.from({ length: 12 }, (_, i) => String(i + 1)).map((hour) => (
          <option key={hour} value={hour}>
            {hour}
          </option>
        ))}
      </select>

      <span className="text-white/40">:</span>

      <select
        aria-label={`${label} minute`}
        className={selectClass}
        value={time.minute}
        onChange={(e) => onChange(to24Hour(time.hour, e.target.value, time.period))}
      >
        {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0")).map((minute) => (
          <option key={minute} value={minute}>
            {minute}
          </option>
        ))}
      </select>

      <select
        aria-label={`${label} AM or PM`}
        className={selectClass}
        value={time.period}
        onChange={(e) => onChange(to24Hour(time.hour, time.minute, e.target.value))}
      >
        <option value="AM">AM</option>
        <option value="PM">PM</option>
      </select>
    </div>
  );
}

export default function SpaceAvailabilityPage({ params }) {
  const { id } = use(params);
  const router = useRouter();

  const [space, setSpace] = useState(null);
  const [schedule, setSchedule] = useState(emptySchedule);
  const [interval, setInterval] = useState(30);
  const [blocks, setBlocks] = useState([]);

  const [blockForm, setBlockForm] = useState({
    startAt: "",
    endAt: "",
    reason: "",
  });

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getMySpace(id);
      const item = data?.space;

      if (!item?._id) {
        throw new Error(data?.message || "Unable to load your space.");
      }

      setSpace(item);

      setSchedule(normalizeSchedule(item.availability?.weeklySchedule));

      setInterval(item.availability?.slotIntervalMinutes || 30);

      setBlocks(item.blockedPeriods || []);
    } catch (e) {
      setError(e.message || "Unable to load availability.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const editDay = (index, changes) => {
    setSchedule((current) => current.map((d, i) => (i === index ? { ...d, ...changes } : d)));
  };

  const editWindow = (dayIndex, windowIndex, key, value) => {
    setSchedule((current) =>
      current.map((d, i) =>
        i === dayIndex
          ? {
              ...d,
              windows: d.windows.map((w, j) => (j === windowIndex ? { ...w, [key]: value } : w)),
            }
          : d
      )
    );
  };

  const saveSchedule = async () => {
    const message = validateSchedule(schedule);

    if (message) {
      setError(message);
      return;
    }

    setBusy("schedule");
    setError("");
    setSuccess("");

    try {
      await ownerRequest(`/spaces/${encodeURIComponent(id)}/availability`, "PATCH", {
        slotIntervalMinutes: Number(interval),
        weeklySchedule: schedule.map((d) => ({
          dayOfWeek: d.dayOfWeek,
          enabled: d.enabled,
          windows: d.enabled ? d.windows : [],
        })),
      });

      setSuccess("Weekly availability saved successfully.");
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  };

  const addBlock = async () => {
    const startAt = lagosISO(blockForm.startAt);
    const endAt = lagosISO(blockForm.endAt);

    if (!startAt || !endAt || new Date(endAt) <= new Date(startAt)) {
      setError("Enter valid start and end times. End must be after start (Lagos time).");
      return;
    }

    setBusy("block");
    setError("");
    setSuccess("");

    try {
      await ownerRequest(`/spaces/${encodeURIComponent(id)}/blocked-periods`, "POST", {
        startAt,
        endAt,
        reason: blockForm.reason.trim(),
      });

      setBlockForm({
        startAt: "",
        endAt: "",
        reason: "",
      });

      setSuccess("Unavailable period added.");
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  };

  const removeBlock = async (blockId) => {
    if (!window.confirm("Remove this blocked period?")) {
      return;
    }

    setBusy(blockId);
    setError("");
    setSuccess("");

    try {
      await ownerRequest(
        `/spaces/${encodeURIComponent(id)}/blocked-periods/${encodeURIComponent(blockId)}`,
        "DELETE"
      );

      setSuccess("Blocked period removed.");
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  };

  return (
    <main className="min-h-screen bg-black px-4 pb-24 pt-28 text-white sm:px-6">
      <div className="mx-auto max-w-5xl">
        <button
          onClick={() => router.push("/spaces/dashboard")}
          className="mb-7 flex items-center gap-2 text-sm text-white/50 hover:text-white"
        >
          <ArrowLeft size={16} />
          Space dashboard
        </button>

        <p className="text-sm font-semibold text-violet-400">Demand Point Spaces</p>

        <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Manage availability</h1>

            <p className="mt-3 text-sm text-white/50">
              {space?.name || "Configure your venue"} · All times are in West Africa Time (Lagos,
              UTC+1).
            </p>
          </div>

          <button
            disabled={loading || Boolean(busy)}
            onClick={load}
            className="flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm text-white/70 hover:bg-white/5 disabled:opacity-40"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 flex gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
          >
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-6 flex gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300"
          >
            <CheckCircle2 size={18} />
            {success}
          </div>
        )}

        {loading && !space ? (
          <p className="mt-10 text-white/50">Loading space settings...</p>
        ) : (
          space && (
            <div className="mt-8 space-y-7">
              <section className="rounded-3xl border border-white/10 bg-[#09090d] p-5 sm:p-7">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="flex items-center gap-2 text-xl font-semibold">
                      <Clock3 size={20} className="text-violet-400" />
                      Weekly opening hours
                    </h2>

                    <p className="mt-2 text-sm text-white/45">
                      Set when customers can request bookings. Closed days are unavailable.
                    </p>
                  </div>

                  <label className="flex items-center gap-3 text-sm text-white/65">
                    Booking interval
                    <select
                      className={field}
                      value={interval}
                      onChange={(e) => setInterval(Number(e.target.value))}
                    >
                      <option value={15}>15 minutes</option>
                      <option value={30}>30 minutes</option>
                      <option value={60}>60 minutes</option>
                    </select>
                  </label>
                </div>

                <div className="space-y-3">
                  {schedule.map((day, index) => (
                    <div
                      key={day.dayOfWeek}
                      className="rounded-2xl border border-white/10 bg-white/[0.02] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <label className="flex min-w-36 items-center gap-3 text-sm font-medium">
                          <input
                            type="checkbox"
                            checked={day.enabled}
                            onChange={(e) =>
                              editDay(index, {
                                enabled: e.target.checked,
                                windows:
                                  e.target.checked && !day.windows.length
                                    ? [
                                        {
                                          startTime: "09:00",
                                          endTime: "17:00",
                                        },
                                      ]
                                    : day.windows,
                              })
                            }
                            className="accent-violet-500"
                          />

                          {DAYS[index]}
                        </label>

                        <span className="text-xs text-white/40">
                          {day.enabled ? "Open" : "Closed"}
                        </span>
                      </div>

                      {day.enabled && (
                        <div className="mt-4 space-y-3 sm:pl-7">
                          {day.windows.map((window, wi) => (
                            <div key={wi} className="flex flex-wrap items-center gap-3">
                              <Time12Input
                                label={`${DAYS[index]} opening time ${wi + 1}`}
                                value={window.startTime}
                                onChange={(value) => editWindow(index, wi, "startTime", value)}
                              />

                              <span className="text-white/40">to</span>

                              <Time12Input
                                label={`${DAYS[index]} closing time ${wi + 1}`}
                                value={window.endTime}
                                onChange={(value) => editWindow(index, wi, "endTime", value)}
                              />

                              <button
                                aria-label="Remove time window"
                                onClick={() =>
                                  editDay(index, {
                                    windows: day.windows.filter((_, j) => j !== wi),
                                  })
                                }
                                className="rounded-lg p-2 text-red-300 hover:bg-red-500/10"
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          ))}

                          <button
                            onClick={() =>
                              editDay(index, {
                                windows: [
                                  ...day.windows,
                                  {
                                    startTime: "09:00",
                                    endTime: "17:00",
                                  },
                                ],
                              })
                            }
                            className="flex items-center gap-2 text-sm text-violet-400 hover:text-violet-300"
                          >
                            <Plus size={16} />
                            Add time window
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    disabled={Boolean(busy)}
                    onClick={saveSchedule}
                    className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold hover:bg-violet-500 disabled:opacity-50"
                  >
                    <Save size={17} />
                    {busy === "schedule" ? "Saving..." : "Save weekly schedule"}
                  </button>
                </div>
              </section>

              <section className="rounded-3xl border border-white/10 bg-[#09090d] p-5 sm:p-7">
                <h2 className="flex items-center gap-2 text-xl font-semibold">
                  <CalendarDays size={20} className="text-violet-400" />
                  Block unavailable periods
                </h2>

                <p className="mt-2 text-sm text-white/45">
                  Block holidays, maintenance, private events, or other unavailable periods. Times
                  entered below are Lagos local time.
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm text-white/70">
                    Start date and time
                    <input
                      type="datetime-local"
                      className={`${field} block w-full`}
                      value={blockForm.startAt}
                      onChange={(e) =>
                        setBlockForm((p) => ({
                          ...p,
                          startAt: e.target.value,
                        }))
                      }
                    />
                  </label>

                  <label className="space-y-2 text-sm text-white/70">
                    End date and time
                    <input
                      type="datetime-local"
                      className={`${field} block w-full`}
                      value={blockForm.endAt}
                      onChange={(e) =>
                        setBlockForm((p) => ({
                          ...p,
                          endAt: e.target.value,
                        }))
                      }
                    />
                  </label>

                  <label className="space-y-2 text-sm text-white/70 sm:col-span-2">
                    Reason (optional)
                    <input
                      maxLength={250}
                      className={`${field} block w-full`}
                      value={blockForm.reason}
                      onChange={(e) =>
                        setBlockForm((p) => ({
                          ...p,
                          reason: e.target.value,
                        }))
                      }
                      placeholder="e.g. Venue maintenance"
                    />
                  </label>
                </div>

                <button
                  disabled={Boolean(busy)}
                  onClick={addBlock}
                  className="mt-5 flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold hover:bg-violet-500 disabled:opacity-50"
                >
                  <Plus size={17} />
                  {busy === "block" ? "Adding..." : "Block this period"}
                </button>

                <h3 className="mt-9 border-t border-white/10 pt-6 text-base font-semibold">
                  Existing blocked periods ({blocks.length})
                </h3>

                {blocks.length ? (
                  <div className="mt-4 space-y-3">
                    {blocks.map((block) => (
                      <div
                        key={block._id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 p-4"
                      >
                        <div>
                          <p className="text-sm font-medium">
                            {formatLagos(block.startAt)} — {formatLagos(block.endAt)}
                          </p>

                          {block.reason && (
                            <p className="mt-1 text-xs text-white/45">{block.reason}</p>
                          )}
                        </div>

                        <button
                          disabled={Boolean(busy)}
                          onClick={() => removeBlock(block._id)}
                          className="flex items-center gap-2 rounded-lg border border-red-500/25 px-3 py-2 text-xs text-red-300 hover:bg-red-500/10 disabled:opacity-50"
                        >
                          <Trash2 size={15} />
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-white/45">No blocked periods yet.</p>
                )}
              </section>

              <p className="text-xs leading-6 text-white/40">
                Changing availability does not automatically cancel existing confirmed reservations.
                Review bookings before blocking a period.
              </p>
            </div>
          )
        )}
      </div>
    </main>
  );
}
