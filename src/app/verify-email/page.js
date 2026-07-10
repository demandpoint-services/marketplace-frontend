"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import OTPInput from "@/components/OTPInput";
import { verifyEmail, resendVerification } from "@/lib/api";

export default function VerifyEmailPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [timer, setTimer] = useState(30);

  useEffect(() => {
    const savedEmail = localStorage.getItem("pendingVerificationEmail");

    if (!savedEmail) {
      router.replace("/register");
      return;
    }

    setEmail(savedEmail);
  }, [router]);

  // Countdown
  useEffect(() => {
    if (timer <= 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  // Auto verify once 6 digits entered
  useEffect(() => {
    if (code.length === 6 && !loading) {
      handleVerify();
    }
  }, [code]);

  const handleVerify = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const result = await verifyEmail({
        email,
        code,
      });

      if (!result.success) {
        setError(result.message || "Verification failed.");
        return;
      }

      const user = JSON.parse(localStorage.getItem("user"));

      if (user) {
        user.isVerified = true;
        localStorage.setItem("user", JSON.stringify(user));
      }

      localStorage.removeItem("pendingVerificationEmail");

      setSuccess("Email verified successfully!");

      setTimeout(() => {
        router.push("/setup-account");
      }, 1200);
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (timer > 0) return;

    setResending(true);
    setError("");
    setSuccess("");

    try {
      const result = await resendVerification({
        email,
      });

      if (result.success) {
        setSuccess("A new verification code has been sent.");
        setTimer(60);
      } else {
        setError(result.message);
      }
    } catch {
      setError("Unable to resend code.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-black flex items-center justify-center overflow-hidden px-6">
      {/* Background Glow */}
      <div className="absolute w-[500px] h-[500px] bg-[#7C3BFF]/20 blur-3xl rounded-full" />
      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-2xl p-8 shadow-xl">
        {" "}
        {/* Icon */}
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-[#7C3BFF]/15 border border-[#7C3BFF]/20">
          {" "}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-7 w-7 text-[#9F79FF]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 6h16v12H4z"
            />
            <path
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M22 6l-10 7L2 6"
            />
          </svg>
        </div>
        <h1 className="text-3xl font-semibold text-white text-center">
          {" "}
          Verify your email
        </h1>
        <p className="mt-4 text-center text-white/60 leading-7">
          Enter the 6-digit verification code we sent to
        </p>
        <p className="mt-3 text-center">
          <span className="text-white font-medium font-bold">{email}</span>
        </p>
        <div className="mt-6">
          <OTPInput value={code} onChange={setCode} disabled={loading} />
        </div>
        {error && (
          <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-400 text-center">
            {error}
          </div>
        )}
        {success && (
          <div className="mt-6 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-green-400 text-center">
            {success}
          </div>
        )}
        {loading && (
          <div className="mt-6 flex items-center justify-center gap-2 text-white/70">
            <div className="h-4 w-4 rounded-full border-2 border-white/20 border-t-white animate-spin" />
            <span>Verifying...</span>
          </div>
        )}
        <div className="mt-8 text-center">
          {timer > 0 ? (
            <p className="text-white/40">
              Resend code in{" "}
              <span className=" text-[#9F79FF] font-semibold">{timer}s</span>
            </p>
          ) : (
            <button
              onClick={handleResend}
              disabled={resending}
              className="cursor-pointer font-medium text-[#9F79FF] hover:text-white transition"
            >
              {resending ? "Sending..." : "Resend Code"}
            </button>
          )}
        </div>
        <button
          onClick={() => router.push("/register")}
          className="cursor-pointer mt-6 w-full text-sm text-white/40 hover:text-white transition"
        >
          Use another email
        </button>
      </div>
    </div>
  );
}
