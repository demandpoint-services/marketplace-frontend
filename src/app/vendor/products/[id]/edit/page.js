"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Boxes,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  DollarSign,
  Eye,
  ImageIcon,
  LoaderCircle,
  Package,
  Save,
  ShoppingBag,
  Tag,
} from "lucide-react";

import { API_URL } from "@/lib/api";

const API = API_URL;

const CATEGORIES = [
  { value: "fashion", label: "Fashion" },
  { value: "furniture", label: "Furniture" },
  { value: "art", label: "Art" },
  { value: "handmade", label: "Handmade" },
  { value: "electronics", label: "Electronics" },
  { value: "other", label: "Other" },
];

const INITIAL_FORM = {
  title: "",
  description: "",
  price: "",
  stock: "",
  lowStockThreshold: "3",
  category: "other",
  status: "draft",
};

export default function EditProductPage() {
  const { id } = useParams();
  const router = useRouter();

  const [product, setProduct] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchProduct = useCallback(async () => {
    if (!id) return;

    setFetching(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${API}/products/vendor/me/${id}`, {
        headers: token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {},
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Unable to load this product.");
      }

      const productData = data?.product || data;

      setProduct(productData);

      setForm({
        title: productData?.title || "",
        description: productData?.description || "",

        price:
          productData?.price !== undefined && productData?.price !== null
            ? String(productData.price)
            : "",

        stock:
          productData?.stock !== undefined && productData?.stock !== null
            ? String(productData.stock)
            : "",

        lowStockThreshold:
          productData?.lowStockThreshold !== undefined &&
          productData?.lowStockThreshold !== null
            ? String(productData.lowStockThreshold)
            : "3",

        category: productData?.category || "other",
        status: productData?.status || "draft",
      });
    } catch (err) {
      console.error("Fetch product error:", err);

      setError(err?.message || "Unable to load this product.");
    } finally {
      setFetching(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    let normalizedValue = value;

    if (name === "price") {
      normalizedValue = value.replace(/[^\d.]/g, "");
    }

    if (["stock", "lowStockThreshold"].includes(name)) {
      normalizedValue = value.replace(/\D/g, "");
    }

    setForm((current) => ({
      ...current,
      [name]: normalizedValue,
    }));

    setError("");
    setSuccess("");
  };

  const validateForm = () => {
    if (!form.title.trim()) {
      return "Please enter a product title.";
    }

    if (!form.description.trim()) {
      return "Please enter a product description.";
    }

    const price = Number(form.price);

    if (!Number.isFinite(price) || price <= 0) {
      return "Please enter a valid product price.";
    }

    const stock = Number(form.stock);

    if (!Number.isInteger(stock) || stock < 0) {
      return "Stock must be zero or a positive whole number.";
    }

    if (!form.category) {
      return "Please select a product category.";
    }

    const lowStockThreshold = Number(form.lowStockThreshold);

    if (!Number.isInteger(lowStockThreshold) || lowStockThreshold < 0) {
      return "Low-stock threshold must be zero or a positive whole number.";
    }

    return "";
  };

  const handleUpdate = async (event) => {
    event.preventDefault();

    if (saving) return;

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("You are not logged in.");
      }

      const res = await fetch(`${API}/products/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          category: form.category,
          price: Number(form.price),
          stock: Number(form.stock),
          lowStockThreshold: Number(form.lowStockThreshold),
          status: form.status,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Unable to update product.");
      }

      const updatedProduct = data?.product || data;

      setProduct(updatedProduct);

      window.dispatchEvent(new CustomEvent("vendor:product-changed"));

      router.replace("/vendor/products");
    } catch (err) {
      console.error("Update product error:", err);

      setError(err?.message || "Unable to update product.");
    } finally {
      setSaving(false);
    }
  };

  const productImages = useMemo(() => {
    if (!Array.isArray(product?.images)) return [];

    return product.images
      .map((image) => {
        if (typeof image === "string") return image;

        return image?.url || image?.secure_url || image?.secureUrl || "";
      })
      .filter(Boolean);
  }, [product]);

  const numericStock = Number(form.stock || 0);

  const stockStatus =
    numericStock <= 0
      ? {
          label: "Out of stock",
          className: "border-red-500/20 bg-red-500/10 text-red-300",
        }
      : numericStock <= 5
        ? {
            label: "Low stock",
            className: "border-amber-500/20 bg-amber-500/10 text-amber-300",
          }
        : {
            label: "In stock",
            className:
              "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
          };

  if (fetching) {
    return <ProductLoadingState />;
  }

  if (!product && error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black px-5 text-white">
        <div className="w-full max-w-md text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-300">
            <CircleAlert size={23} />
          </div>

          <h1 className="mt-5 text-xl font-semibold">Unable to load product</h1>

          <p className="mt-2 text-sm leading-6 text-white/40">{error}</p>

          <button
            type="button"
            onClick={() => router.push("/vendor/products")}
            className="mt-6 rounded-xl bg-white px-5 py-3 text-sm font-medium text-black"
          >
            Back to products
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.13),transparent_38%)]" />

      <div className="pointer-events-none absolute -right-64 top-64 h-[550px] w-[550px] rounded-full bg-[#6100FF]/8 blur-3xl" />

      <div className="relative mx-auto w-full max-w-6xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        {/* Back navigation */}
        <button
          type="button"
          onClick={() => router.push("/vendor/products")}
          className="mb-7 inline-flex cursor-pointer items-center gap-2 text-sm text-white/35 transition hover:text-white"
        >
          <ArrowLeft size={17} />
          Product catalogue
        </button>

        {/* Header */}
        <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <p className="text-sm font-medium text-[#A98CFF]">
                Vendor catalogue
              </p>

              <span
                className={`rounded-full border px-2.5 py-1 text-[11px] ${stockStatus.className}`}
              >
                {stockStatus.label}
              </span>
            </div>

            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Edit Product
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/40">
              Update your product information, pricing and inventory.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => router.push(`/marketplace/products/${id}`)}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-4 text-sm text-white/60 transition hover:bg-white/[0.07] hover:text-white"
            >
              <Eye size={16} />
              View listing
            </button>

            <button
              type="button"
              onClick={() => router.push("/vendor/products")}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-4 text-sm text-white/60 transition hover:bg-white/[0.07] hover:text-white"
            >
              <Package size={16} />
              All products
            </button>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3.5 text-sm text-red-300">
            <CircleAlert size={18} className="mt-0.5 shrink-0" />

            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3.5 text-sm text-emerald-300">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />

            <span>{success}</span>
          </div>
        )}

        <form
          onSubmit={handleUpdate}
          className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_350px]"
        >
          {/* Main column */}
          <div className="space-y-7">
            {/* Basic information */}
            <FormSection
              icon={Package}
              title="Product information"
              description="The main information customers will see on your marketplace listing."
            >
              <Field
                label="Product title"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter product title"
                required
                disabled={saving}
              />

              <div className="mt-5">
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm text-white/60"
                >
                  Description
                  <span className="ml-1 text-[#A98CFF]">*</span>
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  disabled={saving}
                  rows={7}
                  placeholder="Describe your product..."
                  className="w-full resize-none rounded-2xl border border-white/10 bg-black/30 px-4 py-3.5 text-sm leading-7 text-white outline-none transition placeholder:text-white/20 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              <div className="mt-5">
                <label
                  htmlFor="category"
                  className="mb-2 block text-sm text-white/60"
                >
                  Category
                </label>

                <div className="relative">
                  <Tag
                    size={17}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/25"
                  />

                  <select
                    id="category"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    disabled={saving}
                    className="h-13 w-full cursor-pointer appearance-none rounded-2xl border border-white/10 bg-[#090909] pl-11 pr-11 text-sm text-white outline-none transition focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10"
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>

                  <ChevronRight
                    size={16}
                    className="pointer-events-none absolute right-4 top-1/2 rotate-90 -translate-y-1/2 text-white/30"
                  />
                </div>
              </div>
            </FormSection>

            {/* Pricing and inventory */}
            <FormSection
              icon={Boxes}
              title="Pricing & inventory"
              description="Manage how much the product costs and how many units are available."
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Price"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="0"
                  inputMode="decimal"
                  icon={DollarSign}
                  prefix="₦"
                  required
                  disabled={saving}
                />

                <Field
                  label="Available stock"
                  name="stock"
                  value={form.stock}
                  onChange={handleChange}
                  placeholder="0"
                  inputMode="numeric"
                  icon={Boxes}
                  required
                  disabled={saving}
                />
              </div>

              <div className="mt-5 flex items-center justify-between rounded-2xl border border-white/8 bg-black/25 px-4 py-3.5">
                <div>
                  <p className="text-sm font-medium text-white/65">
                    Inventory status
                  </p>

                  <p className="mt-1 text-xs text-white/30">
                    Automatically determined from available stock.
                  </p>
                </div>

                <span
                  className={`rounded-full border px-3 py-1.5 text-xs ${stockStatus.className}`}
                >
                  {stockStatus.label}
                </span>
              </div>
            </FormSection>

            {/* Product images */}
            <FormSection
              icon={ImageIcon}
              title="Product images"
              description="Images currently attached to this marketplace listing."
            >
              {productImages.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {productImages.map((image, index) => (
                    <div
                      key={`${image}-${index}`}
                      className="group relative aspect-square overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]"
                    >
                      <img
                        src={image}
                        alt={`${form.title || "Product"} ${index + 1}`}
                        className="h-full w-full object-cover"
                      />

                      {index === 0 && (
                        <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/70 px-2.5 py-1 text-[10px] font-medium text-white/70 backdrop-blur-xl">
                          Main image
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex min-h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-black/20 px-5 text-center">
                  <ImageIcon size={25} className="text-white/20" />

                  <p className="mt-3 text-sm text-white/35">
                    No product images available.
                  </p>
                </div>
              )}

              <p className="mt-4 text-xs leading-5 text-white/25">
                Product image management can be added separately so existing
                images aren't accidentally replaced while editing basic product
                information.
              </p>
            </FormSection>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
            {/* Product preview */}
            <section className="overflow-hidden rounded-3xl border border-white/10 bg-[#0B0B0D]">
              <div className="relative aspect-[4/3] bg-white/[0.035]">
                {productImages[0] ? (
                  <img
                    src={productImages[0]}
                    alt={form.title || "Product preview"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <ShoppingBag size={35} className="text-white/15" />
                  </div>
                )}

                <div className="absolute left-4 top-4 rounded-full border border-black/10 bg-black/70 px-3 py-1.5 text-[10px] font-medium text-white/70 backdrop-blur-xl">
                  Marketplace preview
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#A98CFF]">
                  <Tag size={12} />
                  {form.category || "Other"}
                </div>

                <h2 className="mt-3 line-clamp-2 text-lg font-semibold">
                  {form.title || "Product title"}
                </h2>

                <p className="mt-2 line-clamp-3 text-xs leading-5 text-white/35">
                  {form.description ||
                    "Your product description will appear here."}
                </p>

                <div className="mt-5 flex items-end justify-between border-t border-white/8 pt-4">
                  <div>
                    <p className="text-[10px] text-white/25">Price</p>

                    <p className="mt-1 text-xl font-semibold">
                      {formatNaira(form.price)}
                    </p>
                  </div>

                  <span
                    className={`rounded-full border px-2.5 py-1 text-[10px] ${stockStatus.className}`}
                  >
                    {stockStatus.label}
                  </span>
                </div>
              </div>
            </section>

            {/* Product status */}
            <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-300">
                  <BadgeCheck size={19} />
                </div>

                <div>
                  <p className="text-sm font-medium">Marketplace listing</p>

                  <p className="mt-1 text-xs text-white/30">
                    Product ID: {shortId(product?._id)}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3 border-t border-white/8 pt-4">
                <StatusRow
                  label="Status"
                  value={
                    product?.status
                      ? product.status.charAt(0).toUpperCase() +
                        product.status.slice(1)
                      : "Draft"
                  }
                />

                <StatusRow label="Inventory" value={stockStatus.label} />

                <StatusRow
                  label="Images"
                  value={String(productImages.length)}
                />
              </div>
            </section>

            {/* Save */}
            <button
              type="submit"
              disabled={saving}
              className="flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] px-5 text-sm font-semibold text-white transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-white/30"
            >
              {saving ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Saving changes...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save changes
                </>
              )}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => router.push("/vendor/products")}
              className="h-12 w-full cursor-pointer rounded-2xl border border-white/10 bg-white/[0.025] text-sm text-white/45 transition hover:bg-white/[0.05] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
          </aside>
        </form>
      </div>
    </main>
  );
}

function FormSection({ icon: Icon, title, description, children }) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 backdrop-blur-xl sm:p-7">
      <div className="mb-7 flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#7C3BFF]/10 text-[#A98CFF]">
          <Icon size={20} />
        </div>

        <div>
          <h2 className="text-lg font-semibold">{title}</h2>

          <p className="mt-1 text-sm leading-6 text-white/35">{description}</p>
        </div>
      </div>

      {children}
    </section>
  );
}

function Field({ label, icon: Icon, prefix, required = false, ...props }) {
  return (
    <div>
      <label htmlFor={props.name} className="mb-2 block text-sm text-white/60">
        {label}

        {required && <span className="ml-1 text-[#A98CFF]">*</span>}
      </label>

      <div className="relative">
        {prefix ? (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-white/35">
            {prefix}
          </span>
        ) : (
          Icon && (
            <Icon
              size={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/25"
            />
          )
        )}

        <input
          id={props.name}
          required={required}
          {...props}
          className={`h-13 w-full rounded-2xl border border-white/10 bg-black/30 ${
            Icon || prefix ? "pl-11" : "pl-4"
          } pr-4 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10 disabled:cursor-not-allowed disabled:opacity-60`}
        />
      </div>
    </div>
  );
}

function StatusRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-xs text-white/30">{label}</span>

      <span className="text-xs font-medium text-white/60">{value}</span>
    </div>
  );
}

function ProductLoadingState() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black text-white">
      <div className="text-center">
        <div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-white/10 border-t-[#7C3BFF]" />

        <p className="mt-4 text-sm text-white/35">Loading product...</p>
      </div>
    </main>
  );
}

function formatNaira(value) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "₦0";
  }

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

function shortId(value) {
  if (!value) return "—";

  const stringValue = String(value);

  if (stringValue.length <= 10) {
    return stringValue;
  }

  return `${stringValue.slice(0, 6)}...${stringValue.slice(-4)}`;
}
