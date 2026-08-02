"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CircleAlert } from "lucide-react";
import { API_URL, getCurrentUser } from "@/lib/api";

import { settingsSections } from "./settingsConfig";

import SettingsSidebar from "@/components/SettingsSidebar";
import SettingsMobileNav from "@/components/SettingsMobileNav";
import PersonalInformation from "@/components/PersonalInformation";
import ProfessionalInformation from "@/components/ProfessionalInformation";
import SubscriptionSettings from "@/components/SubscriptionSettings";
import SecuritySettings from "@/components/SecuritySettings";
import NotificationSettings from "@/components/NotificationSettings";
import PrivacySettings from "@/components/PrivacySettings";
import DeleteAccountSection from "@/components/DeleteAccountSection";

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("personal");
  const [user, setUser] = useState(null);
  const [artisanProfile, setArtisanProfile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        window.location.assign("/login");
        return;
      }

      const currentUser = await getCurrentUser();

      if (!currentUser) {
        throw new Error("Unable to retrieve your account.");
      }

      setUser(currentUser);
      localStorage.setItem("user", JSON.stringify(currentUser));

      if (currentUser.role === "artisan") {
        const response = await fetch(`${API_URL}/artisans/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to retrieve your artisan profile.",
          );
        }

        setArtisanProfile(data);
      }
    } catch (err) {
      console.error("Settings loading error:", err);
      setError(err.message || "Unable to load account settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const visibleSections = useMemo(
    () =>
      settingsSections.filter(
        (section) => !section.artisanOnly || user?.role === "artisan",
      ),
    [user?.role],
  );

  useEffect(() => {
    if (!user || typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const requestedSection = params.get("section");

    const sectionIsAvailable = visibleSections.some(
      (section) => section.id === requestedSection,
    );

    if (requestedSection && sectionIsAvailable) {
      setActiveSection(requestedSection);
    }
  }, [user, visibleSections]);

  const handleSectionChange = (sectionId) => {
    setActiveSection(sectionId);

    const url = new URL(window.location.href);
    url.searchParams.set("section", sectionId);

    window.history.replaceState({}, "", url.toString());
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/10 border-t-[#7C3BFF]" />
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.14),transparent_42%)]" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        <header className="mb-8">
          <p className="mb-3 text-sm font-medium text-[#A98CFF]">
            Account management
          </p>

          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Settings
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-white/45 sm:text-base">
            Manage your personal details, professional profile, subscription,
            security and privacy preferences.
          </p>
        </header>

        {error && (
          <div className="mb-7 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <CircleAlert size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <SettingsMobileNav
          sections={visibleSections}
          activeSection={activeSection}
          onChange={handleSectionChange}
        />

        <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
          <SettingsSidebar
            sections={visibleSections}
            activeSection={activeSection}
            onChange={handleSectionChange}
          />

          <section className="min-w-0">
            {activeSection === "personal" && (
              <PersonalInformation
                user={user}
                onUserUpdated={(updatedUser) => {
                  setUser(updatedUser);
                  localStorage.setItem("user", JSON.stringify(updatedUser));
                }}
              />
            )}

            {activeSection === "professional" && user.role === "artisan" && (
              <ProfessionalInformation
                profile={artisanProfile}
                onProfileUpdated={setArtisanProfile}
              />
            )}

            {activeSection === "subscription" && user.role === "artisan" && (
              <SubscriptionSettings />
            )}

            {activeSection === "security" && <SecuritySettings user={user} />}

            {activeSection === "notifications" && (
              <NotificationSettings user={user} />
            )}

            {activeSection === "privacy" && <PrivacySettings user={user} />}

            {activeSection === "delete" && <DeleteAccountSection user={user} />}
          </section>
        </div>
      </div>
    </main>
  );
}
