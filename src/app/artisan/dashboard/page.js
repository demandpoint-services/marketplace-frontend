"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Building2, CircleAlert, X } from "lucide-react";
import { API_URL, getCurrentUser } from "@/lib/api";
import SpacesTab from "@/components/SpacesTab";

import {
  acceptedFileTypes,
  dashboardTabs,
  getMaximumFileSize,
  getMediaType,
  MAX_PORTFOLIO_ITEMS,
} from "./dashboardConfig";

import ConfirmationModal from "@/components/ConfirmationModal";
import DashboardSettingsTab from "@/components/DashboardSettingsTab";
import DashboardHeader from "@/components/DashboardHeader";
import DashboardNav from "@/components/DashboardNav";
import DashboardSidebar from "@/components/DashboardSidebar";
import OverviewTab from "@/components/OverviewTab";
import BookingsTab from "@/components/BookingsTab";
import PortfolioTab from "@/components/PortfolioTab";
import ProfileTab from "@/components/ProfileTab";
import SubscriptionRestrictionBanner from "@/components/SubscriptionRestrictionBanner";

import UploadPortfolioModal from "@/components/modals/UploadPortfolioModal";
import BookingDetailsModal from "@/components/modals/BookingDetailsModal";
import PortfolioPreviewModal from "@/components/modals/PortfolioPreviewModal";
import DeleteAccountModal from "@/components/modals/DeleteAccountModal";
import SubscriptionStatusCard from "@/components/SubscriptionStatusCard";

const API = API_URL;

export default function ArtisanDashboard() {
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState("overview");

  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [portfolio, setPortfolio] = useState([]);

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [selectedPortfolioItem, setSelectedPortfolioItem] = useState(null);

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState("");

  const [portfolioForm, setPortfolioForm] = useState({
    title: "",
    description: "",
  });
  const [subscription, setSubscription] = useState(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [refreshingSubscription, setRefreshingSubscription] = useState(false);
  const [deletingItemId, setDeletingItemId] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);

  const [portfolioItemToDelete, setPortfolioItemToDelete] = useState(null);

  const [error, setError] = useState("");

  const pendingCount = useMemo(
    () => bookings.filter((booking) => booking.status === "pending").length,
    [bookings]
  );

  const hasProfessionalAccess =
    subscription?.access?.hasAccess ?? ["trialing", "active"].includes(subscription?.status);

  const completedCount = useMemo(
    () => bookings.filter((booking) => booking.status === "completed").length,
    [bookings]
  );

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("You are not logged in.");
      }

      const [currentUser, bookingsResponse, portfolioResponse, subscriptionResponse] =
        await Promise.all([
          getCurrentUser(),

          fetch(`${API}/bookings/artisan`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),

          fetch(`${API}/portfolio`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),

          fetch(`${API}/subscriptions/me`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);

      const bookingsData = await bookingsResponse.json();
      const portfolioData = await portfolioResponse.json();
      const subscriptionData = await subscriptionResponse.json();

      if (!bookingsResponse.ok) {
        console.error("Bookings error:", bookingsData.message || "Unable to load bookings.");
      }

      if (!portfolioResponse.ok) {
        console.error("Portfolio error:", portfolioData.message || "Unable to load portfolio.");
      }

      if (!subscriptionResponse.ok) {
        console.error(
          "Subscription error:",
          subscriptionData.message || "Unable to load subscription."
        );

        setSubscription(null);
      } else {
        setSubscription(subscriptionData?.subscription || null);
      }

      setUser(currentUser);

      setBookings(bookingsResponse.ok && Array.isArray(bookingsData) ? bookingsData : []);

      setPortfolio(portfolioResponse.ok && Array.isArray(portfolioData) ? portfolioData : []);

      localStorage.setItem("user", JSON.stringify(currentUser));
    } catch (err) {
      console.error("Dashboard loading error:", err);

      setError(err.message || "Unable to load your dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    return () => {
      if (filePreview) {
        URL.revokeObjectURL(filePreview);
      }
    };
  }, [filePreview]);

  const clearError = () => {
    setError("");
  };

  const refreshSubscription = async () => {
    if (refreshingSubscription) return;

    setRefreshingSubscription(true);

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("You are not logged in.");
      }

      const response = await fetch(`${API}/subscriptions/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to refresh subscription status.");
      }

      setSubscription(data?.subscription || null);

      window.dispatchEvent(new CustomEvent("subscription:changed"));
    } catch (err) {
      console.error("Refresh subscription error:", err);

      setError(err.message || "Unable to refresh your subscription status.");
    } finally {
      setRefreshingSubscription(false);
    }
  };

  const resetUploadForm = () => {
    if (filePreview) {
      URL.revokeObjectURL(filePreview);
    }

    setSelectedFile(null);
    setFilePreview("");

    setPortfolioForm({
      title: "",
      description: "",
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const openUploadModal = () => {
    if (!hasProfessionalAccess) {
      setError(
        "Your professional subscription is inactive. Renew your subscription to upload portfolio work."
      );

      setActiveTab("settings");
      return;
    }

    if (portfolio.length >= MAX_PORTFOLIO_ITEMS) {
      setError(`You can upload a maximum of ${MAX_PORTFOLIO_ITEMS} portfolio items.`);
      return;
    }

    setError("");
    setShowUploadModal(true);
  };

  const closeUploadModal = () => {
    if (uploading) return;

    resetUploadForm();
    setShowUploadModal(false);
  };

  const handleFileSelection = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");

    if (!acceptedFileTypes.includes(file.type)) {
      setError("Unsupported file type. Upload JPG, PNG, WEBP, MP4, WEBM, MOV, PDF, DOC or DOCX.");

      event.target.value = "";
      return;
    }

    const mediaType = getMediaType(file);
    const maximumFileSize = getMaximumFileSize(mediaType);

    if (file.size > maximumFileSize) {
      const readableLimit =
        mediaType === "image" ? "5 MB" : mediaType === "video" ? "50 MB" : "10 MB";

      setError(`${mediaType} files must not exceed ${readableLimit}.`);

      event.target.value = "";
      return;
    }

    if (portfolio.length >= MAX_PORTFOLIO_ITEMS) {
      setError(`You can upload a maximum of ${MAX_PORTFOLIO_ITEMS} portfolio items.`);

      event.target.value = "";
      return;
    }

    if (filePreview) {
      URL.revokeObjectURL(filePreview);
    }

    setSelectedFile(file);
    setFilePreview(URL.createObjectURL(file));
  };

  const uploadToCloudinary = async (file) => {
    const mediaType = getMediaType(file);

    const resourceType =
      mediaType === "video" ? "video" : mediaType === "document" ? "raw" : "image";

    const formData = new FormData();

    formData.append("file", file);
    formData.append("upload_preset", "demandpoint_uploads");
    formData.append("folder", "demandpoint/portfolio");

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/drixqvlox/${resourceType}/upload`,
      {
        method: "POST",
        body: formData,
      }
    );

    const data = await response.json();

    if (!response.ok || !data.secure_url) {
      throw new Error(data?.error?.message || "File upload failed.");
    }

    let thumbnailUrl = "";

    if (mediaType === "video" && data.public_id) {
      thumbnailUrl = `https://res.cloudinary.com/drixqvlox/video/upload/so_0/${data.public_id}.jpg`;
    }

    return {
      url: data.secure_url,
      publicId: data.public_id,
      thumbnailUrl,
    };
  };

  const handlePortfolioUpload = async (event) => {
    event.preventDefault();

    if (uploading) return;

    setError("");

    if (!selectedFile) {
      setError("Please select a portfolio file.");
      return;
    }

    if (!portfolioForm.title.trim()) {
      setError("Please enter a project title.");
      return;
    }

    if (portfolio.length >= MAX_PORTFOLIO_ITEMS) {
      setError(`You can upload a maximum of ${MAX_PORTFOLIO_ITEMS} portfolio items.`);
      return;
    }

    setUploading(true);

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("You are not logged in.");
      }

      const mediaType = getMediaType(selectedFile);

      const uploadedAsset = await uploadToCloudinary(selectedFile);

      const response = await fetch(`${API}/portfolio`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: portfolioForm.title.trim(),
          description: portfolioForm.description.trim(),
          mediaType,
          url: uploadedAsset.url,
          publicId: uploadedAsset.publicId,
          thumbnailUrl: uploadedAsset.thumbnailUrl,
          originalName: selectedFile.name,
          mimeType: selectedFile.type,
          size: selectedFile.size,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save portfolio item.");
      }

      setPortfolio((currentPortfolio) => [data, ...currentPortfolio]);

      resetUploadForm();
      setShowUploadModal(false);
    } catch (err) {
      console.error("Portfolio upload error:", err);

      setError(err.message || "Unable to upload portfolio item.");
    } finally {
      setUploading(false);
    }
  };

  const handleDeletePortfolioItem = (itemId) => {
    if (deletingItemId) return;

    const item = portfolio.find((portfolioItem) => portfolioItem._id === itemId);

    if (!item) {
      setError("Portfolio item not found.");
      return;
    }

    setError("");
    setPortfolioItemToDelete(item);
  };

  const confirmDeletePortfolioItem = async () => {
    const itemId = portfolioItemToDelete?._id;

    if (!itemId || deletingItemId) return;

    setDeletingItemId(itemId);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("You are not logged in.");
      }

      const response = await fetch(`${API}/portfolio/${itemId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to remove portfolio item.");
      }

      setPortfolio((items) => items.filter((item) => item._id !== itemId));

      if (selectedPortfolioItem?._id === itemId) {
        setSelectedPortfolioItem(null);
      }

      setPortfolioItemToDelete(null);
    } catch (err) {
      console.error("Portfolio deletion error:", err);

      setError(err.message || "Unable to remove portfolio item.");
    } finally {
      setDeletingItemId("");
    }
  };

  const handleBookingUpdated = useCallback((updatedBooking) => {
    if (!updatedBooking?._id) return;

    setBookings((currentBookings) =>
      currentBookings.map((booking) =>
        booking._id === updatedBooking._id
          ? {
              ...booking,
              ...updatedBooking,
            }
          : booking
      )
    );

    setSelectedBooking((currentBooking) => {
      if (!currentBooking || currentBooking._id !== updatedBooking._id) {
        return currentBooking;
      }

      return {
        ...currentBooking,
        ...updatedBooking,
      };
    });
  }, []);

  const handleDeleteAccount = async () => {
    if (deletingAccount) return;

    setDeletingAccount(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("You are not logged in.");
      }

      const response = await fetch(`${API}/users/me`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete account.");
      }

      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("pendingVerificationEmail");

      document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; samesite=lax";

      window.location.href = "/";
    } catch (err) {
      console.error("Account deletion error:", err);

      setError(err.message || "Unable to delete account.");
    } finally {
      setDeletingAccount(false);
      setShowDeleteModal(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-white/10 border-t-[#7C3BFF]" />
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.14),transparent_42%)]" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        <DashboardHeader
          user={user}
          onAddPortfolio={openUploadModal}
          uploadDisabled={portfolio.length >= MAX_PORTFOLIO_ITEMS}
        />
        <SubscriptionRestrictionBanner subscription={subscription} />

        <SubscriptionStatusCard subscription={subscription} />

        {error && (
          <div className="mb-6 flex items-start justify-between gap-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <div className="flex items-start gap-3">
              <CircleAlert className="mt-0.5 shrink-0" size={18} />
              <span>{error}</span>
            </div>

            <button
              type="button"
              onClick={clearError}
              className="shrink-0 text-red-300/60 transition hover:text-red-200"
              aria-label="Dismiss error"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <DashboardNav tabs={dashboardTabs} activeTab={activeTab} onChange={setActiveTab} />

        <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
          <DashboardSidebar tabs={dashboardTabs} activeTab={activeTab} onChange={setActiveTab} />

          <section className="min-w-0">
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="flex flex-col gap-4 rounded-[24px] border border-[#7C3BFF]/25 bg-[linear-gradient(110deg,rgba(97,0,255,.15),rgba(255,255,255,.02))] p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#6100FF]/20">
                      <Building2 size={22} className="text-[#B49DFF]" />
                    </div>

                    <div>
                      <h3 className="font-semibold">Have a space to rent out?</h3>

                      <p className="mt-1 text-xs leading-5 text-white/45">
                        Create listings and manage your space reservations.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab("spaces")}
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#6100FF] px-5 text-sm font-semibold text-white transition hover:bg-[#7119FF]"
                  >
                    Manage spaces
                    <ArrowRight size={16} />
                  </button>
                </div>

                <OverviewTab
                  user={user}
                  bookings={bookings}
                  portfolio={portfolio}
                  subscription={subscription}
                  pendingCount={pendingCount}
                  completedCount={completedCount}
                  onChangeTab={setActiveTab}
                  onSelectBooking={setSelectedBooking}
                  onSelectPortfolio={setSelectedPortfolioItem}
                  onUpload={openUploadModal}
                />
              </div>
            )}

            {activeTab === "bookings" && (
              <BookingsTab bookings={bookings} onSelect={setSelectedBooking} />
            )}

            {activeTab === "portfolio" && (
              <PortfolioTab
                portfolio={portfolio}
                maxItems={MAX_PORTFOLIO_ITEMS}
                onUpload={openUploadModal}
                onOpen={setSelectedPortfolioItem}
                onDelete={handleDeletePortfolioItem}
                deletingItemId={deletingItemId}
              />
            )}

            {activeTab === "spaces" && <SpacesTab />}

            {activeTab === "profile" && (
              <ProfileTab user={user} onDeleteAccount={() => setShowDeleteModal(true)} />
            )}

            {activeTab === "settings" && <DashboardSettingsTab />}
          </section>
        </div>
      </div>

      <UploadPortfolioModal
        open={showUploadModal}
        fileInputRef={fileInputRef}
        selectedFile={selectedFile}
        filePreview={filePreview}
        form={portfolioForm}
        uploading={uploading}
        acceptedFileTypes={acceptedFileTypes}
        onFileSelect={handleFileSelection}
        onFormChange={setPortfolioForm}
        onClose={closeUploadModal}
        onSubmit={handlePortfolioUpload}
      />

      <BookingDetailsModal
        booking={selectedBooking}
        onClose={() => setSelectedBooking(null)}
        onBookingUpdated={handleBookingUpdated}
      />

      <PortfolioPreviewModal
        item={selectedPortfolioItem}
        onClose={() => setSelectedPortfolioItem(null)}
      />

      <DeleteAccountModal
        open={showDeleteModal}
        deleting={deletingAccount}
        onClose={() => {
          if (!deletingAccount) {
            setShowDeleteModal(false);
          }
        }}
        onConfirm={handleDeleteAccount}
      />

      <ConfirmationModal
        open={Boolean(portfolioItemToDelete)}
        title="Remove portfolio item?"
        description={
          portfolioItemToDelete?.title
            ? `You're about to remove "${portfolioItemToDelete.title}" from your portfolio. This action cannot be undone.`
            : "You're about to remove this item from your portfolio. This action cannot be undone."
        }
        confirmLabel="Yes, remove item"
        cancelLabel="Keep item"
        variant="danger"
        loading={Boolean(deletingItemId)}
        onConfirm={confirmDeletePortfolioItem}
        onCancel={() => {
          if (!deletingItemId) {
            setPortfolioItemToDelete(null);
          }
        }}
      />
    </main>
  );
}
