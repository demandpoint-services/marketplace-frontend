"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  BarChart3,
  Box,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Clock3,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  Package,
  Plus,
  RefreshCw,
  Settings,
  ShoppingBag,
  Store,
  WalletCards,
} from "lucide-react";

import { getMyVendorProfile } from "@/lib/api";

function formatMoney(kobo = 0) {
  const amount = Number(kobo || 0) / 100;

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function getVendorStatusStyles(status) {
  switch (status) {
    case "active":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-300";

    case "suspended":
      return "border-red-500/20 bg-red-500/10 text-red-300";

    case "inactive":
      return "border-amber-500/20 bg-amber-500/10 text-amber-300";

    default:
      return "border-white/10 bg-white/5 text-white/45";
  }
}

export default function VendorDashboardPage() {
  const router = useRouter();

  const [vendorData, setVendorData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  const loadDashboard = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const data = await getMyVendorProfile();

        if (!data?.vendorExists || !data?.vendor) {
          router.replace("/vendor/onboarding");
          return;
        }

        setVendorData(data);
      } catch (err) {
        console.error("Vendor dashboard error:", err);

        setError(err?.message || "Unable to load your vendor dashboard.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [router],
  );

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const vendor = vendorData?.vendor;

  const stats = vendor?.stats || {};

  const hasSellingAccess =
    Boolean(vendorData?.eligibleToSell) && vendor?.status === "active";

  const subscriptionStatus = vendorData?.subscription?.status || "unknown";

  const availableBalance = Number(stats.availableBalanceKobo || 0);

  const pendingBalance = Number(stats.pendingBalanceKobo || 0);

  const lockedBalance = Number(stats.lockedBalanceKobo || 0);

  const withdrawn = Number(stats.withdrawnKobo || 0);

  const totalTrackedEarnings = useMemo(
    () => availableBalance + pendingBalance + lockedBalance + withdrawn,
    [availableBalance, pendingBalance, lockedBalance, withdrawn],
  );

  if (loading) {
    return <VendorDashboardLoading />;
  }

  if (!vendor) {
    return (
      <VendorDashboardError
        message={error || "Unable to retrieve your vendor account."}
        onRetry={() => loadDashboard()}
      />
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.14),transparent_42%)]" />

      <div className="pointer-events-none absolute -left-40 top-72 h-96 w-96 rounded-full bg-[#6100FF]/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <p className="text-sm font-medium text-[#A98CFF]">
                Vendor workspace
              </p>

              <span
                className={`rounded-full border px-3 py-1 text-xs capitalize ${getVendorStatusStyles(
                  vendor.status,
                )}`}
              >
                {vendor.status}
              </span>
            </div>

            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {vendor.storeName}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/45 sm:text-base">
              Manage your catalogue, orders, sales and marketplace earnings from
              one place.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() =>
                loadDashboard({
                  silent: true,
                })
              }
              disabled={refreshing}
              className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-5 text-sm font-medium text-white/60 transition hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => router.push("/vendor/products/new")}
              disabled={!hasSellingAccess}
              className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] px-5 text-sm font-semibold transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-white/30"
            >
              <Plus size={17} />
              Add product
            </button>
          </div>
        </header>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <CircleAlert size={18} className="mt-0.5 shrink-0" />

            <span>{error}</span>
          </div>
        )}

        {/* Access state */}
        <SellingAccessBanner
          vendor={vendor}
          subscriptionStatus={subscriptionStatus}
          hasSellingAccess={hasSellingAccess}
          onManageSubscription={() =>
            router.push("/artisan/dashboard?tab=settings")
          }
        />

        {/* Main statistics */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={ShoppingBag}
            label="Products"
            value={stats.totalProducts || 0}
            helper="Catalogue listings"
            accent="purple"
          />

          <StatCard
            icon={Package}
            label="Orders"
            value={stats.totalOrders || 0}
            helper="Marketplace orders"
            accent="blue"
          />

          <StatCard
            icon={BarChart3}
            label="Gross sales"
            value={formatMoney(stats.grossSalesKobo)}
            helper="Before fees and payouts"
            accent="green"
          />

          <StatCard
            icon={WalletCards}
            label="Available balance"
            value={formatMoney(availableBalance)}
            helper="Eligible for withdrawal"
            accent="amber"
          />
        </section>

        {/* Workspace */}
        <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-8">
            {/* Earnings */}
            <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.15em] text-[#A98CFF]">
                    Marketplace earnings
                  </p>

                  <h2 className="mt-2 text-xl font-semibold">
                    Balance overview
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-white/35">
                    Track earnings as orders move through the settlement
                    lifecycle.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => router.push("/vendor/withdrawals")}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm font-medium text-white/55 transition hover:bg-white/[0.08] hover:text-white"
                >
                  Withdrawal history
                  <ChevronRight size={16} />
                </button>
              </div>

              <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <BalanceItem
                  label="Pending"
                  value={formatMoney(pendingBalance)}
                  icon={Clock3}
                />

                <BalanceItem
                  label="Available"
                  value={formatMoney(availableBalance)}
                  icon={CheckCircle2}
                />

                <BalanceItem
                  label="Locked"
                  value={formatMoney(lockedBalance)}
                  icon={CreditCard}
                />

                <BalanceItem
                  label="Withdrawn"
                  value={formatMoney(withdrawn)}
                  icon={Banknote}
                />
              </div>

              <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-white/[0.07] bg-black/25 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs text-white/30">
                    Total tracked earnings
                  </p>

                  <p className="mt-1 text-xl font-semibold">
                    {formatMoney(totalTrackedEarnings)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => router.push("/vendor/withdrawals/new")}
                  disabled={availableBalance <= 0}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/25"
                >
                  <Banknote size={16} />
                  Request withdrawal
                </button>
              </div>
            </section>

            {/* Store management */}
            <section>
              <div className="mb-5">
                <h2 className="text-xl font-semibold">Manage your store</h2>

                <p className="mt-1 text-sm text-white/35">
                  Everything you need to operate your marketplace business.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <WorkspaceCard
                  icon={Box}
                  title="Product catalogue"
                  description="Add products, update pricing and manage inventory."
                  action="Manage products"
                  onClick={() => router.push("/vendor/products")}
                />

                <WorkspaceCard
                  icon={Package}
                  title="Orders"
                  description="Review purchases and manage customer fulfilment."
                  action="View orders"
                  onClick={() => router.push("/vendor/orders")}
                />

                <WorkspaceCard
                  icon={BarChart3}
                  title="Sales & earnings"
                  description="Track revenue, fees and marketplace settlements."
                  action="View sales"
                  onClick={() => router.push("/vendor/sales")}
                />

                <WorkspaceCard
                  icon={Settings}
                  title="Store settings"
                  description="Update your store, location and payout information."
                  action="Manage store"
                  onClick={() => router.push("/vendor/settings")}
                />
              </div>
            </section>

            {/* Empty orders */}
            {Number(stats.totalOrders || 0) === 0 && (
              <section className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-12 text-center">
                <Package size={36} className="mx-auto text-white/20" />

                <h2 className="mt-5 text-xl font-semibold">No sales yet</h2>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/40">
                  Once customers start purchasing your products, orders and
                  earnings will appear here.
                </p>

                <button
                  type="button"
                  onClick={() => router.push("/vendor/products/new")}
                  disabled={!hasSellingAccess}
                  className="mt-6 inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#7C3BFF] px-5 text-sm font-semibold transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-white/30"
                >
                  <Plus size={16} />
                  Add your first product
                </button>
              </section>
            )}
          </div>

          {/* Right sidebar */}
          <aside className="space-y-6">
            {/* Store card */}
            <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035]">
              <div className="relative h-24 bg-[linear-gradient(120deg,rgba(97,0,255,0.7),rgba(124,59,255,0.15),transparent)]">
                {vendor.storeBanner && (
                  <img
                    src={vendor.storeBanner}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover opacity-60"
                  />
                )}
              </div>

              <div className="relative px-5 pb-6">
                <div className="-mt-8 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border-4 border-[#0B0B0D] bg-zinc-900">
                  {vendor.storeLogo ? (
                    <img
                      src={vendor.storeLogo}
                      alt={vendor.storeName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Store size={25} className="text-white/30" />
                  )}
                </div>

                <h2 className="mt-4 text-lg font-semibold">
                  {vendor.storeName}
                </h2>

                <p className="mt-2 line-clamp-3 text-sm leading-6 text-white/40">
                  {vendor.storeDescription ||
                    "No store description has been added yet."}
                </p>

                {(vendor.city || vendor.state) && (
                  <p className="mt-4 text-xs text-white/30">
                    {[vendor.city, vendor.state].filter(Boolean).join(", ")}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => router.push("/vendor/settings")}
                  className="mt-5 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] text-sm font-medium text-white/60 transition hover:bg-white/[0.08] hover:text-white"
                >
                  Edit store
                  <ChevronRight size={16} />
                </button>
              </div>
            </section>

            {/* Payout account */}
            <PayoutAccountCard
              bankAccount={vendor.bankAccount}
              onManage={() => router.push("/vendor/settings?section=payout")}
            />

            {/* Public marketplace */}
            <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-5">
              <div className="flex items-start gap-3">
                <Store size={19} className="mt-0.5 shrink-0 text-[#A98CFF]" />

                <div>
                  <h3 className="font-medium">Customer marketplace</h3>

                  <p className="mt-1 text-sm leading-6 text-white/35">
                    See the marketplace where customers discover products.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => router.push("/marketplace/products")}
                className="mt-5 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white text-sm font-semibold text-black transition hover:bg-white/90"
              >
                Browse marketplace
                <ExternalLink size={15} />
              </button>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}

function SellingAccessBanner({
  vendor,
  subscriptionStatus,
  hasSellingAccess,
  onManageSubscription,
}) {
  if (vendor.status === "suspended") {
    return (
      <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-red-500/20 bg-red-500/[0.07] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertTriangle size={19} className="mt-0.5 shrink-0 text-red-300" />

          <div>
            <p className="text-sm font-medium text-red-300">
              Vendor account suspended
            </p>

            <p className="mt-1 text-xs leading-5 text-white/40">
              New marketplace sales are currently disabled for this store.
            </p>
          </div>
        </div>

        <span className="rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs text-red-300">
          Suspended
        </span>
      </div>
    );
  }

  if (!hasSellingAccess) {
    return (
      <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-amber-500/20 bg-amber-500/[0.07] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <CircleAlert size={19} className="mt-0.5 shrink-0 text-amber-300" />

          <div>
            <p className="text-sm font-medium text-amber-300">
              Selling is currently paused
            </p>

            <p className="mt-1 text-xs leading-5 text-white/40">
              Your professional subscription is{" "}
              <span className="capitalize">{subscriptionStatus}</span>. Renew it
              to list products and receive new orders.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onManageSubscription}
          className="h-10 cursor-pointer rounded-xl bg-amber-400 px-4 text-xs font-semibold text-black transition hover:bg-amber-300"
        >
          Manage subscription
        </button>
      </div>
    );
  }

  return (
    <div className="mb-8 flex items-center gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.055] p-4">
      <CheckCircle2 size={19} className="shrink-0 text-emerald-300" />

      <div>
        <p className="text-sm font-medium text-emerald-300">
          Marketplace selling enabled
        </p>

        <p className="mt-1 text-xs text-white/35">
          Your store can create listings and receive new marketplace orders.
        </p>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, helper, accent = "neutral" }) {
  const styles = {
    neutral: "border-white/10 bg-white/[0.035] text-white/65",

    purple: "border-[#7C3BFF]/20 bg-[#7C3BFF]/[0.07] text-[#B59AFF]",

    blue: "border-blue-500/20 bg-blue-500/[0.07] text-blue-300",

    green: "border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-300",

    amber: "border-amber-500/20 bg-amber-500/[0.07] text-amber-300",
  };

  return (
    <article className={`rounded-2xl border p-5 ${styles[accent]}`}>
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5">
        <Icon size={19} />
      </div>

      <p className="mt-5 text-sm opacity-65">{label}</p>

      <p className="mt-1 text-2xl font-semibold text-white">{value}</p>

      <p className="mt-2 text-xs text-white/25">{helper}</p>
    </article>
  );
}

function BalanceItem({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-black/25 p-4">
      <Icon size={17} className="text-white/30" />

      <p className="mt-4 text-xs text-white/30">{label}</p>

      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}

function WorkspaceCard({ icon: Icon, title, description, action, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex cursor-pointer items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.035] p-5 text-left transition hover:border-[#7C3BFF]/30 hover:bg-white/[0.055]"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#7C3BFF]/10 text-[#A98CFF]">
        <Icon size={20} />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="font-semibold">{title}</h3>

        <p className="mt-1 text-sm leading-6 text-white/35">{description}</p>

        <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#A98CFF]">
          {action}

          <ArrowRight
            size={13}
            className="transition group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </button>
  );
}

function PayoutAccountCard({ bankAccount, onManage }) {
  const hasAccount =
    Boolean(bankAccount?.bankName) && Boolean(bankAccount?.accountNumber);

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/5 text-white/40">
          <CreditCard size={19} />
        </div>

        {hasAccount && (
          <span
            className={`rounded-full border px-2.5 py-1 text-[10px] ${
              bankAccount?.verified
                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                : "border-amber-500/20 bg-amber-500/10 text-amber-300"
            }`}
          >
            {bankAccount?.verified ? "Verified" : "Verification pending"}
          </span>
        )}
      </div>

      <h3 className="mt-5 font-semibold">Payout account</h3>

      {hasAccount ? (
        <>
          <p className="mt-2 text-sm text-white/50">{bankAccount.bankName}</p>

          <p className="mt-1 text-sm text-white/35">
            ••••••
            {String(bankAccount.accountNumber).slice(-4)}
          </p>

          {bankAccount.accountName && (
            <p className="mt-1 text-xs text-white/25">
              {bankAccount.accountName}
            </p>
          )}
        </>
      ) : (
        <p className="mt-2 text-sm leading-6 text-white/35">
          Add a bank account before requesting withdrawals.
        </p>
      )}

      <button
        type="button"
        onClick={onManage}
        className="mt-5 flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs font-medium text-white/50 transition hover:bg-white/[0.08] hover:text-white"
      >
        {hasAccount ? "Manage payout details" : "Add payout account"}

        <ChevronRight size={14} />
      </button>
    </section>
  );
}

function VendorDashboardLoading() {
  return (
    <main className="min-h-screen bg-black px-5 pb-32 pt-28 text-white">
      <div className="mx-auto w-full max-w-7xl">
        <div className="animate-pulse">
          <div className="h-4 w-32 rounded bg-white/10" />

          <div className="mt-4 h-10 w-64 rounded bg-white/10" />

          <div className="mt-3 h-4 w-96 max-w-full rounded bg-white/5" />

          <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({
              length: 4,
            }).map((_, index) => (
              <div
                key={index}
                className="h-40 rounded-2xl border border-white/10 bg-white/[0.025]"
              />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

function VendorDashboardError({ message, onRetry }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-5 text-white">
      <div className="w-full max-w-md rounded-3xl border border-red-500/20 bg-red-500/[0.06] p-7 text-center">
        <CircleAlert size={38} className="mx-auto text-red-400" />

        <h1 className="mt-5 text-xl font-semibold">
          Unable to load vendor dashboard
        </h1>

        <p className="mt-3 text-sm leading-6 text-white/45">{message}</p>

        <button
          type="button"
          onClick={onRetry}
          className="mt-6 h-11 cursor-pointer rounded-xl bg-white px-5 text-sm font-semibold text-black"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
