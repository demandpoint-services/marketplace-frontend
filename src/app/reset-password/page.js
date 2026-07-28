"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  MailCheck,
  ShieldCheck,
} from "lucide-react";

import { resetPassword } from "@/lib/api";

const PASSWORD_MINIMUM_LENGTH = 6;

export default function ResetPasswordPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const storedEmail = sessionStorage.getItem("passwordResetEmail");

    if (!storedEmail) {
      router.replace("/forgot-password");
      return;
    }

    setEmail(storedEmail);
  }, [router]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading || success) return;

    setError("");
    setSuccess("");

    const normalizedCode = code.trim();

    if (!/^\d{6}$/.test(normalizedCode)) {
      setError("Enter the six-digit reset code.");
      return;
    }

    if (password.length < PASSWORD_MINIMUM_LENGTH) {
      setError(
        `Password must be at least ${PASSWORD_MINIMUM_LENGTH} characters.`,
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const data = await resetPassword({
        email,
        code: normalizedCode,
        password,
      });

      sessionStorage.removeItem("passwordResetEmail");

      setSuccess(data?.message || "Your password has been reset successfully.");

      window.setTimeout(() => {
        router.replace("/login");
      }, 1500);
    } catch (err) {
      console.error("Reset password error:", err);

      setError(
        err?.message || "Unable to reset your password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="h-screen overflow-hidden bg-black text-white">
      <div className="grid h-full lg:grid-cols-[0.95fr_1.05fr]">
        {/* ================= LEFT PANEL ================= */}
        <section className="relative hidden h-full overflow-hidden border-r border-white/10 bg-[#050505] px-10 py-10 lg:flex lg:flex-col">
          {/* Grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:64px_64px]" />

          {/* Glows */}
          <div className="absolute -left-40 top-24 h-96 w-96 rounded-full bg-[#6100FF]/20 blur-3xl" />

          <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-[#7C3BFF]/10 blur-3xl" />

          {/* Logo */}
          <Link href="/" className="relative z-10 flex items-center">
            <img
              src="/logo.png"
              alt="Demand Point Logo"
              className="h-6 w-auto object-contain sm:h-7"
            />
          </Link>

          {/* Content */}
          <div className="relative z-10 my-auto max-w-xl">
            <div className="mb-5 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/60">
              Final step
            </div>

            <h1 className="text-5xl font-semibold leading-tight tracking-tight">
              Secure your account with a new password.
            </h1>

            <p className="mt-5 max-w-md text-lg leading-8 text-white/55">
              Verify the reset code sent to your email and create a new password
              to regain access to your DemandPoint account.
            </p>

            <div className="mt-10 grid gap-5">
              <Feature
                icon={<MailCheck size={19} />}
                title="Verify your reset code"
                description="Enter the six-digit code sent to your registered email address."
              />

              <Feature
                icon={<LockKeyhole size={19} />}
                title="Create a new password"
                description="Choose a new password that you can remember and keep secure."
              />

              <Feature
                icon={<ShieldCheck size={19} />}
                title="Reset code protection"
                description="The reset code expires after 10 minutes and cannot be reused after a successful password change."
              />
            </div>
          </div>

          <p className="relative z-10 text-sm text-white/30">
            © {new Date().getFullYear()} DemandPoint. All rights reserved.
          </p>
        </section>

        {/* ================= RIGHT PANEL ================= */}
        <section className="relative flex h-full items-center justify-center overflow-y-auto px-5 py-8">
          {/* Mobile glow */}
          <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#6100FF]/20 blur-3xl lg:hidden" />

          <div className="relative w-full max-w-md p-6 shadow-2xl shadow-black/10 backdrop-blur-2xl md:p-8">
            {/* Mobile logo */}
            <Link href="/" className="mb-8 inline-flex lg:hidden">
              <img
                src="/logo.png"
                alt="Demand Point Logo"
                className="h-7 w-auto object-contain"
              />
            </Link>

            <h2 className="text-3xl font-semibold tracking-tight">
              Create new password
            </h2>

            <p className="mt-3 text-sm leading-6 text-white/45">
              Enter the six-digit code sent to{" "}
              <span className="font-medium text-white/70">
                {email || "your email"}
              </span>{" "}
              and choose a new password.
            </p>

            {/* Error */}
            {error && (
              <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm leading-6 text-red-400">
                {error}
              </div>
            )}

            {/* Success */}
            {success && (
              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm leading-6 text-emerald-300">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />

                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              {/* Reset code */}
              <div>
                <div className="mb-3 flex items-center justify-between gap-4">
                  <label
                    htmlFor="reset-code"
                    className="text-sm font-medium text-white/70"
                  >
                    Reset code
                  </label>

                  <span className="text-xs text-white/30">6 digits</span>
                </div>

                <div className="relative">
                  <input
                    id="reset-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={code}
                    disabled={loading || Boolean(success)}
                    onChange={(event) => {
                      setCode(event.target.value.replace(/\D/g, ""));
                      setError("");
                    }}
                    className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0 disabled:cursor-not-allowed"
                    aria-label="Enter six-digit reset code"
                  />

                  <div
                    className={`grid grid-cols-6 gap-2 rounded-2xl transition ${
                      code.length > 0 ? "ring-4 ring-[#7C3BFF]/5" : ""
                    }`}
                  >
                    {Array.from({ length: 6 }).map((_, index) => {
                      const digit = code[index] || "";
                      const isActive =
                        !success &&
                        !loading &&
                        index === Math.min(code.length, 5);

                      return (
                        <div
                          key={index}
                          className={`flex h-14 items-center justify-center rounded-xl border bg-black/40 text-xl font-semibold transition sm:h-16 ${
                            digit
                              ? "border-[#7C3BFF]/50 bg-[#7C3BFF]/10 text-white"
                              : isActive
                                ? "border-[#7C3BFF] ring-4 ring-[#7C3BFF]/10"
                                : "border-white/10 text-white/20"
                          } ${
                            success
                              ? "border-emerald-500/30 bg-emerald-500/10"
                              : ""
                          }`}
                        >
                          {digit || "•"}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* New password */}
              <PasswordField
                id="new-password"
                label="New password"
                value={password}
                onChange={(value) => {
                  setPassword(value);
                  setError("");
                }}
                show={showPassword}
                onToggle={() => setShowPassword((current) => !current)}
                disabled={loading || Boolean(success)}
              />

              {/* Confirm password */}
              <PasswordField
                id="confirm-password"
                label="Confirm new password"
                value={confirmPassword}
                onChange={(value) => {
                  setConfirmPassword(value);
                  setError("");
                }}
                show={showConfirmPassword}
                onToggle={() => setShowConfirmPassword((current) => !current)}
                disabled={loading || Boolean(success)}
              />

              <p className="text-xs leading-5 text-white/30">
                Use at least {PASSWORD_MINIMUM_LENGTH} characters.
              </p>

              <button
                type="submit"
                disabled={loading || Boolean(success)}
                className="mt-2 inline-flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] font-semibold text-white transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />
                    Resetting password...
                  </>
                ) : success ? (
                  <>
                    <CheckCircle2 size={18} />
                    Password updated
                  </>
                ) : (
                  "Reset password"
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-white/45">
              Remember your password?{" "}
              <Link
                href="/login"
                className="font-medium text-white transition hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  show,
  onToggle,
  disabled,
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm text-white/70">
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Enter password"
          autoComplete="new-password"
          className="h-14 w-full rounded-2xl border border-white/10 bg-black/40 px-4 pr-12 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10 disabled:cursor-not-allowed disabled:opacity-60"
        />

        <button
          type="button"
          onClick={onToggle}
          disabled={disabled}
          aria-label={show ? `Hide ${label}` : `Show ${label}`}
          className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-white/35 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {show ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
    </div>
  );
}

function Feature({ icon, title, description }) {
  return (
    <div className="flex gap-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-white/70">
        {icon}
      </div>

      <div>
        <h3 className="font-semibold">{title}</h3>

        <p className="mt-1 text-sm leading-6 text-white/45">{description}</p>
      </div>
    </div>
  );
}
