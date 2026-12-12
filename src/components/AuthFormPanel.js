"use client";

import { useEffect, useRef, useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import Link from "next/link";

import AuthPolicyLinks from "@/components/AuthPolicyLinks";

export function AuthGoogleButton({ text, onSuccess, onError }) {
  const container = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const element = container.current;
    const updateWidth = () => setWidth(Math.min(element.clientWidth, 380));
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={container} className="mb-5 flex min-h-10 w-full justify-center">
      {width > 0 && (
        <GoogleLogin onSuccess={onSuccess} onError={onError} text={text}
          shape="pill" size="large" width={width} theme="outline" />
      )}
    </div>
  );
}

export default function AuthFormPanel({ children }) {
  return (
    <section className="relative flex min-w-0 items-start justify-center px-5 pt-12 pb-8 sm:items-center sm:px-8 sm:py-8 lg:px-5">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden lg:hidden">
        <div className="absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#6100FF]/20 blur-3xl" />
      </div>
      <div className="relative w-full min-w-0 max-w-md sm:p-6 md:p-8">
        <Link href="/" className="mb-7 flex justify-center lg:hidden">
          <img src="/logo.png" alt="DemandPoint" className="h-7 w-auto object-contain" />
        </Link>
        {children}
        <AuthPolicyLinks />
      </div>
    </section>
  );
}
