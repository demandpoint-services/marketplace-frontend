"use client";

import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { googleLink } from "@/lib/api";
import { googleErrorMessage } from "@/lib/googleAuth";

import {
  BadgeCheck,
  KeyRound,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

export default function SecuritySettings({ user }) {
  const isGoogleAccount = user?.provider === "google";
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [linked, setLinked] = useState(false);
  const [linking, setLinking] = useState(false);

  async function linkGoogle({ credential }) {
    if (!credential || !password || linking) return;
    setLinking(true);
    setStatus("");
    try {
      const result = await googleLink({ credential, password });
      if (!result?.success) {
        setStatus(googleErrorMessage(result?.code));
        return;
      }
      setLinked(true);
      setStatus("Google is linked to your DemandPoint account.");
    } catch {
      setStatus("Could not link Google. Please try again.");
    } finally {
      setPassword("");
      setLinking(false);
    }
  }

  return (
    <div className="space-y-7">
      {!isGoogleAccount && process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && (
        <section className="space-y-4 rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
          <h3 className="font-semibold">Link Google</h3>
          {!linked && <>
            <p className="text-sm text-white/60">Enter your current password, then choose the Google account with the same email address.</p>
            <label className="block max-w-sm text-sm">
              Current password
              <input type="password" autoComplete="current-password" value={password}
                disabled={linking} onChange={(event) => setPassword(event.target.value)}
                className="mt-2 block w-full rounded-xl border border-white/15 bg-black/30 px-4 py-3" />
            </label>
            {password && !linking && <GoogleLogin onSuccess={linkGoogle}
              onError={() => setStatus(googleErrorMessage())} />}
          </>}
          {(linking || status) && <p role="status" className="text-sm text-white/70">{linking ? "Linking Google…" : status}</p>}
        </section>
      )}
      <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
        <div className="mb-7">
          <h2 className="text-2xl font-semibold">Security</h2>

          <p className="mt-2 text-sm leading-6 text-white/45">
            Review your sign-in method and account security status.
          </p>
        </div>

        <div className="space-y-4">
          <SecurityRow
            icon={Mail}
            title="Email address"
            description={user?.email || "Email unavailable"}
            status={user?.isVerified ? "Verified" : "Not verified"}
            statusType={user?.isVerified ? "success" : "warning"}
          />

          <SecurityRow
            icon={LockKeyhole}
            title="Authentication provider"
            description={
              isGoogleAccount
                ? "You sign in using your Google account."
                : "You sign in using your email and password."
            }
            status={isGoogleAccount ? "Google" : "Password"}
          />

          <SecurityRow
            icon={ShieldCheck}
            title="Account verification"
            description={
              user?.isVerified
                ? "Your email address has been verified."
                : "Verify your email address to secure your account."
            }
            status={user?.isVerified ? "Protected" : "Action required"}
            statusType={user?.isVerified ? "success" : "warning"}
          />
        </div>
      </section>

      <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#7C3BFF]/10 text-[#A98CFF]">
              <KeyRound size={21} />
            </div>

            <div>
              <h3 className="font-semibold">Change password</h3>

              <p className="mt-1 max-w-lg text-sm leading-6 text-white/40">
                {isGoogleAccount
                  ? "Password management is handled by your Google account."
                  : "Password changes will be available once the password reset API is implemented."}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled
            className="h-11 shrink-0 cursor-not-allowed rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white/30"
          >
            Coming soon
          </button>
        </div>
      </section>
    </div>
  );
}

function SecurityRow({
  icon: Icon,
  title,
  description,
  status,
  statusType = "neutral",
}) {
  const statusStyles = {
    neutral: "border-white/10 bg-white/5 text-white/45",
    success: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
    warning: "border-amber-500/20 bg-amber-500/10 text-amber-300",
  };

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/30 p-4 sm:flex-row sm:items-center">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/5 text-white/40">
        <Icon size={19} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-medium">{title}</p>

        <p className="mt-1 break-words text-sm leading-6 text-white/40">
          {description}
        </p>
      </div>

      <span
        className={`self-start rounded-full border px-3 py-1.5 text-xs font-medium sm:self-auto ${statusStyles[statusType]}`}
      >
        {status}
      </span>
    </div>
  );
}
