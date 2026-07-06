"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { verifyEmail, resendVerification } from "@/lib/api";

export default function VerifyEmailPage() {
  const router = useRouter();

  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const savedEmail = localStorage.getItem("pendingVerificationEmail");

    if (!savedEmail) {
      router.replace("/register");
      return;
    }

    setEmail(savedEmail);
  }, [router]);

  const handleVerify = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (code.length !== 6) {
      return setError("Enter the 6-digit verification code.");
    }

    setLoading(true);

    try {
      const result = await verifyEmail({
        email,
        code,
      });

      if (!result.success) {
        setError(result.message || "Verification failed");
        return;
      }

      const user = JSON.parse(localStorage.getItem("user"));

      if (user) {
        user.isVerified = true;
        localStorage.setItem("user", JSON.stringify(user));
      }

      localStorage.removeItem("pendingVerificationEmail");

      setSuccess("Email verified successfully!");

      router.push("/setup-account");
    } catch (err) {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError("");

    try {
      const result = await resendVerification({ email });

      if (result.success) {
        setSuccess("A new verification code has been sent.");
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
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-8">
        <h1 className="text-3xl font-bold mb-3">Verify your email</h1>

        <p className="text-white/60 mb-6">
          We've sent a 6-digit code to
          <br />
          <span className="text-white">{email}</span>
        </p>

        {error && (
          <div className="mb-4 rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-red-400">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-lg bg-green-500/10 border border-green-500/20 p-3 text-green-400">
            {success}
          </div>
        )}

        <form onSubmit={handleVerify}>
          <input
            type="text"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            placeholder="______"
            className="w-full mb-5 px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-center text-2xl tracking-[10px] outline-none focus:border-[#7C3BFF]"
          />

          <button
            disabled={loading}
            className="cursor-pointer w-full py-3 rounded-xl bg-[#7C3BFF] hover:bg-[#6a2ee6]"
          >
            {loading ? "Verifying..." : "Verify Email"}
          </button>
        </form>

        <button
          onClick={handleResend}
          disabled={resending}
          className="cursor-pointer mt-5 w-full text-[#9F79FF] hover:underline"
        >
          {resending ? "Sending..." : "Resend Code"}
        </button>
      </div>
    </div>
  );
}
