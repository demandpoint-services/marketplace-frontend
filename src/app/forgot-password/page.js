"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  ArrowLeft,
  KeyRound,
  LoaderCircle,
  Mail,
  ShieldCheck,
} from "lucide-react";

import { forgotPassword } from "@/lib/api";

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Email address is required.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const data = await forgotPassword(normalizedEmail);

      sessionStorage.setItem("passwordResetEmail", normalizedEmail);

      setSuccess(
        data?.message || "A password reset code has been sent to your email.",
      );

      window.setTimeout(() => {
        router.push("/reset-password");
      }, 1500);
    } catch (err) {
      console.error("Forgot password error:", err);

      setError(
        err?.message || "Unable to request password reset. Please try again.",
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
              Secure account recovery
            </div>

            <h1 className="text-5xl font-semibold leading-tight tracking-tight">
              Get back into your DemandPoint account.
            </h1>

            <p className="mt-5 max-w-md text-lg leading-8 text-white/55">
              Forgot your password? We&apos;ll verify your email address and
              help you securely create a new one.
            </p>

            <div className="mt-10 grid gap-5">
              <Feature
                icon={<Mail size={19} />}
                title="Email verification"
                description="We'll send a secure six-digit reset code to your registered email."
              />

              <Feature
                icon={<KeyRound size={19} />}
                title="Secure password reset"
                description="Your reset code expires after 10 minutes and can only be used once."
              />

              <Feature
                icon={<ShieldCheck size={19} />}
                title="Protected account"
                description="Your existing password stays unchanged until the reset is successfully completed."
              />
            </div>
          </div>

          <p className="relative z-10 text-sm text-white/30">
            © {new Date().getFullYear()} DemandPoint. All rights reserved.
          </p>
        </section>

        {/* ================= RIGHT PANEL ================= */}
        <section className="relative flex h-full items-center justify-center overflow-hidden px-5 py-8">
          {/* Mobile glow */}
          <div className="absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#6100FF]/20 blur-3xl lg:hidden" />

          <div className="relative w-full max-w-md p-6 shadow-2xl shadow-black/10 backdrop-blur-2xl md:p-8">
            {/* Mobile logo */}
            <Link href="/" className="mb-10 inline-flex lg:hidden">
              <img
                src="/logo.png"
                alt="Demand Point Logo"
                className="h-7 w-auto object-contain"
              />
            </Link>

            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#7C3BFF]/20 bg-[#7C3BFF]/10 text-[#B59AFF]">
              <KeyRound size={21} />
            </div>

            <h2 className="text-3xl font-semibold tracking-tight">
              Forgot your password?
            </h2>

            <p className="mt-3 text-sm leading-6 text-white/45">
              Enter the email associated with your DemandPoint account and
              we&apos;ll send you a six-digit password reset code.
            </p>

            {/* Error */}
            {error && (
              <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm leading-6 text-red-400">
                {error}
              </div>
            )}

            {/* Success */}
            {success && (
              <div className="mt-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm leading-6 text-emerald-300">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm text-white/70"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/25"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setError("");
                      setSuccess("");
                    }}
                    autoComplete="email"
                    placeholder="name@example.com"
                    disabled={loading}
                    className="h-14 w-full rounded-2xl border border-white/10 bg-black/40 pl-12 pr-4 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-6 flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] font-semibold text-white transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" />

                    <span>Sending code...</span>
                  </>
                ) : (
                  "Send reset code"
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
