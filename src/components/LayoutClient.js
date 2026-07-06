"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "./Footer";

export default function LayoutClient({ children }) {
  const pathname = usePathname();

  const hideNavbar =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/comingsoon" ||
    pathname === "/verify-email";
  const hideFooter =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/comingsoon" ||
    pathname === "/verify-email";

  return (
    <>
      {!hideNavbar && <Navbar />}
      {children}
      {!hideFooter && <Footer />}
    </>
  );
}
