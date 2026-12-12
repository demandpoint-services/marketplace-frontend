import Link from "next/link";

export default function AuthPolicyLinks() {
  const linkClass = "text-[#c8adff] underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4";

  return (
    <p className="mt-4 text-center text-sm leading-relaxed text-white/65 [overflow-wrap:anywhere]">
      Read the <Link className={linkClass} href="/terms-of-service">Terms of Service</Link>
      {" and "}<Link className={linkClass} href="/privacy-policy">Privacy Policy</Link>.
    </p>
  );
}
