"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  House,
  ShoppingBag,
  ShoppingCart,
  UserRoundSearch,
  CircleUserRound,
  Bell,
  MessageCircle,
} from "lucide-react";

import { usePathname } from "next/navigation";
import { getCurrentUser } from "@/lib/api";
import useNotificationCount from "@/hooks/useNotificationCount";
import { useCart } from "@/context/CartContext";

export default function Navbar() {
  const [scrollState, setScrollState] = useState("top");
  const [user, setUser] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [greeting, setGreeting] = useState("");
  const [activeMenu, setActiveMenu] = useState(null);

  const pathname = usePathname();
  const timeoutRef = useRef(null);

  /*
   * =========================================================
   * CART
   * =========================================================
   */

  const { itemCount = 0 } = useCart();

  /*
   * =========================================================
   * USER
   * =========================================================
   */

  useEffect(() => {
    /*
     * Load the cached user immediately.
     *
     * This prevents authenticated navbar actions from
     * disappearing while /me is loading.
     */
    try {
      const storedUser = localStorage.getItem("user");
      const token = localStorage.getItem("token");

      if (storedUser && token) {
        const parsedUser = JSON.parse(storedUser);

        if (parsedUser) {
          setUser(parsedUser);
        }
      }
    } catch (error) {
      console.warn("Unable to restore cached user:", error);
    }

    async function loadUser() {
      try {
        const currentUser = await getCurrentUser();

        if (!currentUser) {
          setUser(null);
          localStorage.removeItem("user");
          return;
        }

        setUser(currentUser);

        localStorage.setItem("user", JSON.stringify(currentUser));
      } catch (err) {
        /*
         * Do not immediately destroy the cached authenticated
         * navbar state because a temporary network/Render
         * timeout should not make navigation controls vanish.
         */
        console.error("Navbar user refresh error:", err);

        const token = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");

        if (!token || !storedUser) {
          setUser(null);
        }
      } finally {
        setMounted(true);
      }
    }

    loadUser();
  }, []);

  /*
   * =========================================================
   * MEGA MENU
   * =========================================================
   */

  const handleEnter = (menu) => {
    clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => {
      setActiveMenu(menu);
    }, 120);
  };

  const handleLeave = () => {
    clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 150);
  };

  /*
   * =========================================================
   * SCROLL
   * =========================================================
   */

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;

      if (y < 20) {
        setScrollState("top");
      } else if (y < 80) {
        setScrollState("mid");
      } else {
        setScrollState("scrolled");
      }
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  /*
   * =========================================================
   * LOGOUT
   * =========================================================
   */

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    document.cookie = "token=; Max-Age=0; path=/";

    window.location.href = "/";
  };

  const styles = {
    top: "bg-transparent border-transparent",
    mid: "bg-white/5 backdrop-blur-md",
    scrolled: "bg-black/80 backdrop-blur-lg",
  };

  /*
   * =========================================================
   * NOTIFICATIONS
   * =========================================================
   */

  const { unreadCount } = useNotificationCount({
    enabled: Boolean(user),
  });

  /*
   * =========================================================
   * GREETING
   * =========================================================
   */

  useEffect(() => {
    const updateGreeting = () => {
      const hour = new Date().getHours();

      if (hour >= 5 && hour < 12) {
        setGreeting("Good morning");
      } else if (hour >= 12 && hour < 18) {
        setGreeting("Good afternoon");
      } else {
        setGreeting("Good evening");
      }
    };

    updateGreeting();

    const interval = window.setInterval(updateGreeting, 60 * 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  const cartHref = user ? "/cart" : "/login";
  const notificationHref = user ? "/notifications" : "/login";
  const messagesHref = user ? "/messages" : "/login";

  return (
    <>
      {/* ================================================= */}
      {/* DESKTOP NAVBAR */}
      {/* ================================================= */}

      <header
        className={`fixed top-0 z-[120] hidden w-full transition-all duration-300 md:block ${styles[scrollState]}`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-14">
          {/* LOGO */}

          <Link href="/" className="flex items-center">
            <img src="/logo.png" alt="Demand Point Logo" className="h-6 w-auto object-contain" />
          </Link>

          {/* ================================================= */}
          {/* DESKTOP NAVIGATION */}
          {/* ================================================= */}

          <div
            className="relative hidden md:flex"
            onMouseEnter={() => clearTimeout(timeoutRef.current)}
            onMouseLeave={handleLeave}
          >
            <nav className="flex gap-8 text-sm font-medium text-white">
              <div
                onMouseEnter={() => handleEnter("services")}
                className="cursor-pointer hover:text-white/80"
              >
                Hire a Professional
              </div>

              <div
                onMouseEnter={() => handleEnter("products")}
                className="cursor-pointer hover:text-white/80"
              >
                Shop Products
              </div>

              <div
                onMouseEnter={() => handleEnter("spaces")}
                className="cursor-pointer hover:text-white/80"
              >
                Book a Space
              </div>

              <div
                onMouseEnter={() => handleEnter("explore")}
                className="cursor-pointer hover:text-white/80"
              >
                Explore
              </div>
            </nav>

            {/* ================================================= */}
            {/* MEGA MENU */}
            {/* ================================================= */}

            <div
              className={`absolute left-0 top-full mt-2 w-[700px] transition-all duration-300 ${
                activeMenu
                  ? "pointer-events-auto translate-y-0 opacity-100"
                  : "pointer-events-none translate-y-2 opacity-0"
              }`}
            >
              <div className="rounded-2xl border border-white/10 bg-black/90 p-6 shadow-2xl backdrop-blur-xl">
                {activeMenu === "services" && (
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="mb-3 text-xs text-gray-400">Categories</p>

                      <ul className="space-y-2 text-sm">
                        <li>
                          <Link href="/services">Plumbing</Link>
                        </li>

                        <li>
                          <Link href="/services">Electrical</Link>
                        </li>

                        <li>
                          <Link href="/services">Cleaning</Link>
                        </li>

                        <li>
                          <Link href="/services">Repairs</Link>
                        </li>
                      </ul>
                    </div>

                    <div>
                      <p className="mb-3 text-xs text-gray-400">Top Artisans</p>

                      <ul className="space-y-2 text-sm">
                        <li>Elite Repairs ⭐</li>
                        <li>FixPro Services ⭐</li>
                      </ul>
                    </div>
                  </div>
                )}

                {activeMenu === "products" && (
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="mb-3 text-xs text-gray-400">Shop</p>

                      <ul className="space-y-2 text-sm">
                        <li>
                          <Link href="/marketplace">Handmade</Link>
                        </li>

                        <li>
                          <Link href="/marketplace">Fashion</Link>
                        </li>

                        <li>
                          <Link href="/marketplace">Furniture</Link>
                        </li>

                        <li>
                          <Link href="/marketplace">Gifts</Link>
                        </li>
                      </ul>
                    </div>

                    <div>
                      <p className="mb-3 text-xs text-gray-400">Trending</p>

                      <ul className="space-y-2 text-sm">
                        <li>Custom Bags</li>
                        <li>Wooden Decor</li>
                      </ul>
                    </div>
                  </div>
                )}

                {activeMenu === "spaces" && (
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="mb-3 text-xs text-gray-400">Spaces</p>

                      <ul className="space-y-2 text-sm">
                        <li>
                          <Link href="/marketplace/spaces?category=event_center">Event Centers</Link>
                        </li>

                        <li>
                          <Link href="/marketplace/spaces?category=studio">Studios</Link>
                        </li>

                        <li>
                          <Link href="/marketplace/spaces?category=workspace">Co-working</Link>
                        </li>
                      </ul>
                    </div>

                    <div>
                      <p className="mb-3 text-xs text-gray-400">Popular</p>

                      <ul className="space-y-2 text-sm">
                        <li><Link href="/marketplace/spaces">Explore all spaces</Link></li>
                        <li><Link href="/space-bookings">My space bookings</Link></li>
                      </ul>
                    </div>
                  </div>
                )}

                {activeMenu === "explore" && (
                  <div className="grid gap-3 text-sm">
                    <Link href="/how-it-works">How it works</Link>
                    <Link href="/pricing">Pricing</Link>
                    <Link href="/top-vendors">Top Vendors</Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ================================================= */}
          {/* DESKTOP RIGHT SIDE */}
          {/* ================================================= */}

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-3 md:flex">
              {/* ================================================= */}
              {/* CART - ALWAYS VISIBLE */}
              {/* ================================================= */}

              <Link
                href={cartHref}
                className={`relative flex h-10 w-10 items-center justify-center rounded-full border transition ${
                  pathname.startsWith("/cart")
                    ? "border-[#7C3BFF]/40 bg-[#7C3BFF]/15 text-white"
                    : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
                }`}
                aria-label={`Cart${
                  itemCount ? ` with ${itemCount} item${itemCount === 1 ? "" : "s"}` : ""
                }`}
                title="Cart"
              >
                <ShoppingCart size={18} />

                {user && <CartBadge count={itemCount} />}
              </Link>

              {!user ? (
                <>
                  <Link href="/login" className="text-sm font-medium text-white/80">
                    Sign in
                  </Link>

                  <Link
                    href="/register"
                    className="rounded-2xl bg-[#6100FF] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[#5000CC]"
                  >
                    Join Now
                  </Link>
                </>
              ) : (
                <>
                  {/* NOTIFICATIONS */}

                  <Link
                    href="/notifications"
                    className={`relative flex h-10 w-10 items-center justify-center rounded-full border transition ${
                      pathname.startsWith("/notifications")
                        ? "border-[#7C3BFF]/40 bg-[#7C3BFF]/15 text-white"
                        : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
                    }`}
                    aria-label="Notifications"
                    title="Notifications"
                  >
                    <Bell size={18} />

                    <NotificationBadge count={unreadCount} />
                  </Link>

                  <Link
                    href="/dashboard"
                    className="rounded-2xl px-4 py-1.5 text-sm font-semibold text-white hover:text-white/80"
                  >
                    Dashboard
                  </Link>

                  <button
                    onClick={logout}
                    className="cursor-pointer rounded-2xl bg-[rgb(207,0,0)] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[rgb(189,0,0)]"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ================================================= */}
      {/* MOBILE TOP BAR */}
      {/* ================================================= */}

      {mounted && (
        <div className="fixed left-1/2 top-3 z-[999] w-[92vw] max-w-md -translate-x-1/2 md:hidden">
          <div className="flex items-center justify-between rounded-full border border-white/10 bg-black/80 px-4 py-3 shadow-2xl backdrop-blur-xl">
            {/* USER */}

            <Link
              href={user ? "/dashboard" : "/login"}
              className="flex min-w-0 items-center gap-3 transition-transform duration-150 active:scale-95"
            >
              <div className="relative shrink-0">
                <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[#6100FF]">
                  {user?.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt={user.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <CircleUserRound size={22} />
                  )}
                </div>

                {user && (
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-black bg-green-500" />
                )}
              </div>

              <div className="min-w-0 leading-tight">
                <p className="text-[11px] text-gray-500">{greeting} 👋</p>

                <h3 className="max-w-[130px] truncate text-sm font-semibold text-white sm:max-w-[150px]">
                  {user?.name || "Guest"}
                </h3>
              </div>
            </Link>

            {/* MOBILE ACTIONS */}

            <div className="flex shrink-0 items-center gap-1">
              {/* CART */}

              <Link
                href={cartHref}
                className={`relative flex h-11 w-11 items-center justify-center rounded-full transition-all duration-150 active:scale-95 ${
                  pathname.startsWith("/cart") ? "bg-[#6100FF] text-white" : "text-white/75"
                }`}
                aria-label={`Cart${
                  itemCount ? ` with ${itemCount} item${itemCount === 1 ? "" : "s"}` : ""
                }`}
              >
                <ShoppingCart size={20} />

                {user && <CartBadge count={itemCount} />}
              </Link>

              {/* NOTIFICATIONS */}

              <Link
                href={notificationHref}
                className={`relative flex h-11 w-11 items-center justify-center rounded-full transition-all duration-150 active:scale-95 ${
                  pathname.startsWith("/notifications")
                    ? "bg-[#6100FF] text-white"
                    : "text-white/75"
                }`}
                aria-label="Notifications"
              >
                <Bell size={20} />

                <NotificationBadge count={unreadCount} />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ================================================= */}
      {/* MOBILE BOTTOM NAV */}
      {/* ================================================= */}

      <div className="fixed bottom-5 left-1/2 z-[999] -translate-x-1/2 md:hidden">
        <div className="flex w-[92vw] max-w-sm items-center justify-between rounded-full border border-white/10 bg-black/80 px-2 py-2 shadow-2xl backdrop-blur-xl">
          {/* HOME */}

          <MobileNavItem href="/" active={pathname === "/"} label="Home" icon={House} />

          {/* ================================================= */}
          {/* MESSAGES */}
          {/* ================================================= */}

          <MobileNavItem
            href={messagesHref}
            active={pathname.startsWith("/messages") || pathname.startsWith("/conversations")}
            label="Chat"
            icon={MessageCircle}
          />

          {/* HIRE */}

          <MobileNavItem
            href="/services"
            active={pathname.startsWith("/services")}
            label="Hire"
            icon={UserRoundSearch}
          />

          {/* SHOP */}

          <MobileNavItem
            href="/marketplace"
            active={
              pathname === "/marketplace" ||
              pathname.startsWith("/marketplace/products") ||
              pathname.startsWith("/marketplace/product/")
            }
            label="Shop"
            icon={ShoppingBag}
          />

          {/* PROFILE */}

          <MobileNavItem
            href={user ? "/profile" : "/login"}
            active={pathname.startsWith("/profile")}
            label="Profile"
            icon={CircleUserRound}
          />
        </div>
      </div>
    </>
  );
}

/*
 * =========================================================
 * MOBILE NAV ITEM
 * =========================================================
 */

function MobileNavItem({ href, active, label, icon: Icon }) {
  return (
    <Link
      href={href}
      className="flex flex-1 flex-col items-center gap-1 transition-transform duration-150 active:scale-95"
    >
      <div
        className={`relative flex h-11 w-11 items-center justify-center rounded-full transition-all duration-300 ${
          active
            ? "scale-110 bg-[#6100FF] text-white shadow-[0_0_25px_rgba(97,0,255,.45)]"
            : "text-gray-400"
        }`}
      >
        <Icon size={20} />
      </div>

      <span className={`text-[11px] ${active ? "text-white" : "text-gray-400"}`}>{label}</span>
    </Link>
  );
}

/*
 * =========================================================
 * CART BADGE
 * =========================================================
 */

function CartBadge({ count }) {
  const safeCount = Number(count || 0);

  if (safeCount <= 0) {
    return null;
  }

  return (
    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-black bg-[#7C3BFF] px-1 text-[10px] font-bold leading-none text-white">
      {safeCount > 99 ? "99+" : safeCount}
    </span>
  );
}

/*
 * =========================================================
 * NOTIFICATION BADGE
 * =========================================================
 */

function NotificationBadge({ count }) {
  const safeCount = Number(count || 0);

  if (safeCount <= 0) {
    return null;
  }

  return (
    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-black bg-red-500 px-1 text-[10px] font-bold leading-none text-white">
      {safeCount > 99 ? "99+" : safeCount}
    </span>
  );
}
