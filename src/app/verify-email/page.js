"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  MailCheck,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import OTPInput from "@/components/OTPInput";
import { verifyEmail, resendVerification } from "@/lib/api";

export default function VerifyEmailPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [verified, setVerified] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [timer, setTimer] = useState(30);

  useEffect(() => {
    const savedEmail = localStorage.getItem("pendingVerificationEmail");
    const savedUser = localStorage.getItem("user");

    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);

        if (user?.isVerified === true) {
          localStorage.removeItem("pendingVerificationEmail");

          if (!user.profileCompleted) {
            router.replace("/setup-account");
            return;
          }

          if (user.role === "artisan") {
            router.replace("/artisan/dashboard");
            return;
          }

          router.replace("/dashboard/client");
          return;
        }
      } catch (err) {
        console.error("Failed to parse saved user:", err);
        localStorage.removeItem("user");
      }
    }

    if (!savedEmail) {
      router.replace("/register");
      return;
    }

    setEmail(savedEmail);
  }, [router]);

  useEffect(() => {
    if (timer <= 0) return;

    const timeout = setTimeout(() => {
      setTimer((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearTimeout(timeout);
  }, [timer]);

  const handleVerify = useCallback(async () => {
    if (!email || code.length !== 6 || loading || verified) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const result = await verifyEmail({
        email,
        code,
      });

      if (!result?.success) {
        setError(result?.message || "The verification code is invalid.");
        setCode("");
        return;
      }

      const savedUser = localStorage.getItem("user");

      if (savedUser) {
        const user = JSON.parse(savedUser);

        localStorage.setItem(
          "user",
          JSON.stringify({
            ...user,
            isVerified: true,
          }),
        );
      }

      localStorage.removeItem("pendingVerificationEmail");

      setVerified(true);
      setSuccess("Your email has been verified successfully.");

      setTimeout(() => {
        const savedUser = localStorage.getItem("user");

        if (!savedUser) {
          router.replace("/login");
          return;
        }

        try {
          const user = JSON.parse(savedUser);

          if (!user.profileCompleted) {
            router.replace("/setup-account");
          } else if (user.role === "admin") {
            router.replace("/admin/dashboard");
          } else if (user.role === "artisan") {
            router.replace("/artisan/dashboard");
          } else {
            router.replace("/dashboard/client");
          }
        } catch {
          router.replace("/login");
        }
      }, 1400);
    } catch (err) {
      console.error(err);
      setError("Something went wrong while verifying your email.");
      setCode("");
    } finally {
      setLoading(false);
    }
  }, [code, email, loading, router, verified]);

  useEffect(() => {
    if (code.length === 6 && !loading && !verified) {
      handleVerify();
    }
  }, [code, handleVerify, loading, verified]);

  const handleResend = async () => {
    if (timer > 0 || resending || !email) return;

    setResending(true);
    setError("");
    setSuccess("");
    setCode("");

    try {
      const result = await resendVerification({ email });

      if (!result?.success) {
        const message =
          result?.message || "Unable to resend the verification code.";

        if (message.toLowerCase().includes("already verified")) {
          const savedUser = localStorage.getItem("user");

          if (savedUser) {
            try {
              const user = JSON.parse(savedUser);

              localStorage.setItem(
                "user",
                JSON.stringify({
                  ...user,
                  isVerified: true,
                }),
              );

              localStorage.removeItem("pendingVerificationEmail");

              if (!user.profileCompleted) {
                router.replace("/setup-account");
                return;
              }

              if (user.role === "artisan") {
                router.replace("/artisan/dashboard");
                return;
              }

              router.replace("/dashboard/client");
              return;
            } catch (err) {
              console.error("Failed to update saved user:", err);
            }
          }

          localStorage.removeItem("pendingVerificationEmail");
          router.replace("/login");
          return;
        }

        setError(message);
        return;
      }

      setSuccess("A new verification code has been sent.");
      setTimer(60);
    } catch (err) {
      console.error(err);
      setError("Unable to resend the code. Please try again.");
    } finally {
      setResending(false);
    }
  };

  const handleUseAnotherEmail = () => {
    localStorage.removeItem("pendingVerificationEmail");
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    document.cookie =
      "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; samesite=lax";

    router.push("/register");
  };

  const maskEmail = (value) => {
    if (!value || !value.includes("@")) return value;

    const [username, domain] = value.split("@");

    if (username.length <= 2) {
      return `${username.slice(0, 1)}***@${domain}`;
    }

    return `${username.slice(0, 2)}${"*".repeat(
      Math.min(username.length - 2, 5),
    )}@${domain}`;
  };

  return (
    <main className="relative min-h-[100dvh] overflow-x-hidden bg-black px-4 py-8 text-white sm:px-6">
      {/* Background effects */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-[#6100FF]/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-52 right-0 h-96 w-96 rounded-full bg-[#7C3BFF]/10 blur-3xl" />

      <div className="relative mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-lg flex-col">
        {/* Card */}
        <section className="my-auto w-full overflow-hidden rounded-3xl border border-white/10 bg-white/[0.045] p-5 shadow-2xl shadow-[#6100FF]/10 backdrop-blur-2xl sm:p-8">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#7C3BFF]/25 bg-[#7C3BFF]/15 text-[#A98CFF]">
            {verified ? (
              <Check size={30} strokeWidth={2.5} />
            ) : (
              <MailCheck size={30} />
            )}
          </div>

          <div className="text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/50">
              <ShieldCheck size={14} />
              Email verification
            </div>

            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {verified ? "Email verified" : "Check your inbox"}
            </h1>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-white/50 sm:text-base">
              {verified
                ? "Your account is ready. Redirecting you to profile setup..."
                : "Enter the six-digit verification code we sent to"}
            </p>

            {!verified && (
              <p
                className="mt-3 truncate px-2 text-sm font-semibold text-white sm:text-base"
                title={email}
              >
                {maskEmail(email)}
              </p>
            )}
          </div>

          {!verified && (
            <>
              <div className="mt-8 w-full overflow-hidden">
                <OTPInput
                  value={code}
                  onChange={(value) => {
                    setError("");
                    setSuccess("");
                    setCode(value);
                  }}
                  disabled={loading || resending}
                />
              </div>

              <button
                type="button"
                onClick={handleVerify}
                disabled={loading || code.length !== 6}
                className="mt-6 flex h-14 w-full cursor-pointer items-center justify-center rounded-2xl bg-[#7C3BFF] font-semibold text-white transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-white/50"
              >
                {loading ? (
                  <span className="flex items-center gap-3">
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                    Verifying...
                  </span>
                ) : (
                  "Verify Email"
                )}
              </button>
            </>
          )}

          {error && (
            <div className="mt-5 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-center text-sm text-red-400">
              {error}
            </div>
          )}

          {success && (
            <div className="mt-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-center text-sm text-emerald-400">
              {success}
            </div>
          )}

          {!verified && (
            <div className="mt-7 border-t border-white/10 pt-6 text-center">
              <p className="text-sm text-white/45">
                Didn&apos;t receive the code?
              </p>

              {timer > 0 ? (
                <p className="mt-2 text-sm text-white/40">
                  You can resend it in{" "}
                  <span className="font-semibold text-[#A98CFF]">{timer}s</span>
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resending}
                  className="mt-2 inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#A98CFF] transition hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RefreshCw
                    size={16}
                    className={resending ? "animate-spin" : ""}
                  />

                  {resending ? "Sending code..." : "Resend verification code"}
                </button>
              )}

              <button
                type="button"
                onClick={handleUseAnotherEmail}
                disabled={loading || resending}
                className="mx-auto mt-6 flex cursor-pointer items-center gap-2 text-sm text-white/40 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ArrowLeft size={15} />
                Use another email address
              </button>
            </div>
          )}
        </section>

        <p className="mt-5 text-center text-xs leading-5 text-white/30">
          For your security, verification codes expire after a short period.
        </p>
      </div>
    </main>
  );
}
