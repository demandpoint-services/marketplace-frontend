"use client";

import AuthPolicyLinks from "@/components/AuthPolicyLinks";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { registerUser } from "@/lib/api";
import { handleGoogleLogin } from "@/lib/googleAuth";
import { redirectAuthenticatedUser } from "@/lib/authRedirect";
import { GoogleLogin } from "@react-oauth/google";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validateForm = () => {
    if (!form.name.trim()) return "Full name is required";
    if (!form.email.trim()) return "Email is required";
    if (!/\S+@\S+\.\S+/.test(form.email)) return "Enter a valid email";
    if (form.password.length < 6) {
      return "Password must be at least 6 characters";
    }
    if (form.password !== form.confirmPassword) {
      return "Passwords do not match";
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError("");

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      const data = await registerUser({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      if (!data?.token || !data?.user) {
        setError(data?.message || "Registration failed");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("pendingVerificationEmail", data.user.email);

      document.cookie = `token=${data.token}; path=/; max-age=604800; samesite=lax`;

      await redirectAuthenticatedUser(data.user, data.token, router);
    } catch (err) {
      console.error(err);
      setError("Unable to create account");
    } finally {
      setLoading(false);
    }
  };

  const Spinner = () => (
    <div className="h-5 w-5 rounded-full border-2 border-white/20 border-t-white animate-spin" />
  );

  const GoogleButton = () => {
    const [buttonWidth, setButtonWidth] = useState(320);

    return (
      <div
        ref={(element) => {
          if (!element) return;
          setButtonWidth(Math.min(element.offsetWidth, 380));
        }}
        className="mb-5 w-full overflow-hidden rounded-full"
      >
        <GoogleLogin
          onSuccess={(credentialResponse) =>
            handleGoogleLogin(credentialResponse, router, setError)
          }
          onError={() => setError("Google authentication failed")}
          text="signup_with"
          shape="pill"
          size="large"
          width={buttonWidth}
          theme="outline"
        />
      </div>
    );
  };

  return (
    <main className="min-h-dvh bg-black text-white">
      <div className="grid min-h-dvh lg:h-dvh lg:grid-cols-[0.95fr_1.05fr]">
        {/* LEFT PANEL */}
        <section className="relative hidden h-full overflow-hidden border-r border-white/10 bg-[#050505] px-10 py-10 lg:flex lg:flex-col">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:64px_64px]" />
          <div className="absolute -left-40 top-24 h-96 w-96 rounded-full bg-[#6100FF]/20 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-[#7C3BFF]/10 blur-3xl" />

          <Link href="/" className="relative z-10 flex items-center">
            <img
              src="/logo.png"
              alt="Demand Point Logo"
              className="h-6 sm:h-7 w-auto object-contain"
            />
          </Link>

          <div className="relative z-10 my-auto max-w-xl">
            <div className="mb-5 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/60">
              Trusted skills, services and marketplace
            </div>

            <h1 className="text-5xl font-semibold leading-tight tracking-tight">
              Create your account and connect with trusted professionals.
            </h1>

            <p className="mt-5 max-w-md text-lg leading-8 text-white/55">
              Hire artisans, book services, discover vendors, and manage your
              requests from one secure DemandPoint account.
            </p>

            <div className="mt-10 grid gap-5">
              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
                  ✓
                </div>
                <div>
                  <h3 className="font-semibold">Verified profiles</h3>
                  <p className="mt-1 text-sm text-white/45">
                    Build trust with clients, artisans, vendors, and service
                    providers.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
                  ↗
                </div>
                <div>
                  <h3 className="font-semibold">One marketplace ecosystem</h3>
                  <p className="mt-1 text-sm text-white/45">
                    Access services, products, bookings, and opportunities in
                    one place.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
                  🔒
                </div>
                <div>
                  <h3 className="font-semibold">Secure experience</h3>
                  <p className="mt-1 text-sm text-white/45">
                    Designed around trust, reliability, reviews, and safer
                    transactions.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-sm text-white/30">
            © {new Date().getFullYear()} DemandPoint. All rights reserved.
          </p>
        </section>

        {/* RIGHT PANEL */}
        <section className="relative flex min-h-dvh items-start justify-center overflow-hidden px-5 py-8 lg:h-full lg:items-center">
          <div className="absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#6100FF]/20 blur-3xl lg:hidden" />

          <div className="relative w-full max-w-md">
            <form
              onSubmit={handleSubmit}
              className="relative w-full p-6 shadow-2xl shadow-[#000]/10 backdrop-blur-2xl md:p-8"
            >
            {/* <div className="mb-8">
              <div className="mb-4 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-white/50">
                Create your DemandPoint account
              </div>

              <h2 className="text-3xl font-semibold tracking-tight text-white">
                Get started
              </h2>

              <p className="mt-2 text-white/50">
                Join the marketplace for trusted skills, services, and vendors.
              </p>
            </div> */}

            {error && (
              <div className="mb-5 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <GoogleButton />

            <div className="mb-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-xs text-white/35">
                or sign up with email
              </span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm text-white/70">
                  Full Name
                </label>
                <input
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                  className="h-14 w-full rounded-2xl border border-white/10 bg-black/40 px-4 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-white/70">
                  Email Address
                </label>
                <input
                  name="email"
                  type="email"
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={handleChange}
                  className="h-14 w-full rounded-2xl border border-white/10 bg-black/40 px-4 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-white/70">
                  Password
                </label>

                <div className="relative">
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Minimum 6 characters"
                    value={form.password}
                    onChange={handleChange}
                    className="h-14 w-full rounded-2xl border border-white/10 bg-black/40 px-4 pr-12 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 transition hover:text-white"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-white/70">
                  Confirm Password
                </label>

                <div className="relative">
                  <input
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Repeat your password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    className="h-14 w-full rounded-2xl border border-white/10 bg-black/40 px-4 pr-12 text-white outline-none transition placeholder:text-white/25 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 transition hover:text-white"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={20} />
                    ) : (
                      <Eye size={20} />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <button
              disabled={loading}
              className="mt-6 flex h-14 w-full cursor-pointer items-center justify-center rounded-2xl bg-[#7C3BFF] font-semibold text-white transition hover:bg-[#6a2ee6] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? <Spinner /> : "Create Account"}
            </button>

            <p className="mt-6 text-center text-sm text-white/45">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => router.push("/login")}
                className="cursor-pointer font-medium text-white hover:underline"
              >
                Login
              </button>
            </p>
            </form>
            <AuthPolicyLinks />
          </div>
        </section>
      </div>
    </main>
  );
}
