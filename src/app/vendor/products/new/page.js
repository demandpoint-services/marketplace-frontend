"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import {
  AlertTriangle,
  ArrowLeft,
  Box,
  Check,
  ChevronDown,
  CircleAlert,
  ImagePlus,
  Info,
  LoaderCircle,
  Package,
  Plus,
  Save,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";

import { createProduct, getMyVendorProfile } from "@/lib/api";

const MAX_PRODUCT_IMAGES = 8;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const PRODUCT_CATEGORIES = [
  {
    value: "fashion",
    label: "Fashion",
  },
  {
    value: "furniture",
    label: "Furniture",
  },
  {
    value: "electronics",
    label: "Electronics",
  },
  {
    value: "handmade",
    label: "Handmade",
  },
  {
    value: "art",
    label: "Art",
  },
  {
    value: "beauty",
    label: "Beauty",
  },
  {
    value: "home",
    label: "Home & Living",
  },
  {
    value: "other",
    label: "Other",
  },
];

const INITIAL_FORM = {
  title: "",
  description: "",
  category: "other",
  price: "",
  stock: "",
  lowStockThreshold: "3",
};

export default function NewVendorProductPage() {
  const router = useRouter();

  const fileInputRef = useRef(null);

  const [form, setForm] = useState(INITIAL_FORM);

  const [selectedImages, setSelectedImages] = useState([]);

  const [vendorData, setVendorData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [publishMode, setPublishMode] = useState("active");

  const [error, setError] = useState("");

  const loadVendor = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getMyVendorProfile();

      if (!data?.vendorExists || !data?.vendor) {
        router.replace("/vendor/onboarding");
        return;
      }

      setVendorData(data);
    } catch (err) {
      console.error("Load vendor error:", err);

      setError(err?.message || "Unable to verify your vendor account.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadVendor();
  }, [loadVendor]);

  useEffect(() => {
    return () => {
      selectedImages.forEach((image) => {
        if (image.previewUrl) {
          URL.revokeObjectURL(image.previewUrl);
        }
      });
    };
  }, [selectedImages]);

  const vendor = vendorData?.vendor;

  const hasSellingAccess =
    Boolean(vendorData?.eligibleToSell) && vendor?.status === "active";

  const parsedPrice = Number(form.price || 0);

  const parsedStock = Number(form.stock || 0);

  const stockPreview = useMemo(() => {
    if (!form.stock) {
      return {
        label: "Stock not set",
        className: "text-white/30",
      };
    }

    const stock = Number(form.stock);
    const threshold = Number(form.lowStockThreshold || 0);

    if (stock <= 0) {
      return {
        label: "Out of stock",
        className: "text-red-300",
      };
    }

    if (stock <= threshold) {
      return {
        label: `${stock} units · Low stock`,
        className: "text-amber-300",
      };
    }

    return {
      label: `${stock} units available`,
      className: "text-emerald-300",
    };
  }, [form.stock, form.lowStockThreshold]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    let normalizedValue = value;

    if (["price", "stock", "lowStockThreshold"].includes(name)) {
      normalizedValue = value.replace(/[^\d.]/g, "");

      if (["stock", "lowStockThreshold"].includes(name)) {
        normalizedValue = normalizedValue.replace(/\./g, "");
      }
    }

    setForm((current) => ({
      ...current,
      [name]: normalizedValue,
    }));

    setError("");
  };

  const handleImageSelection = (event) => {
    const files = Array.from(event.target.files || []);

    if (!files.length) {
      return;
    }

    setError("");

    const availableSlots = MAX_PRODUCT_IMAGES - selectedImages.length;

    if (availableSlots <= 0) {
      setError(
        `You can upload a maximum of ${MAX_PRODUCT_IMAGES} product images.`,
      );

      event.target.value = "";
      return;
    }

    const acceptedFiles = files.slice(0, availableSlots);

    const nextImages = [];

    for (const file of acceptedFiles) {
      if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
        setError("Only JPG, PNG and WEBP product images are supported.");

        continue;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        setError(`${file.name} exceeds the 5 MB image limit.`);

        continue;
      }

      nextImages.push({
        id: `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`,

        file,

        previewUrl: URL.createObjectURL(file),

        alt: form.title.trim(),
      });
    }

    if (nextImages.length > 0) {
      setSelectedImages((current) => [...current, ...nextImages]);
    }

    event.target.value = "";
  };

  const removeImage = (imageId) => {
    if (submitting) return;

    setSelectedImages((current) => {
      const image = current.find((item) => item.id === imageId);

      if (image?.previewUrl) {
        URL.revokeObjectURL(image.previewUrl);
      }

      return current.filter((item) => item.id !== imageId);
    });
  };

  const updateImageAlt = (imageId, value) => {
    setSelectedImages((current) =>
      current.map((image) =>
        image.id === imageId
          ? {
              ...image,
              alt: value,
            }
          : image,
      ),
    );
  };

  const uploadImageToCloudinary = async (image) => {
    const formData = new FormData();

    formData.append("file", image.file);

    formData.append("upload_preset", "demandpoint_uploads");

    formData.append("folder", "demandpoint/products");

    const response = await fetch(
      "https://api.cloudinary.com/v1_1/drixqvlox/image/upload",
      {
        method: "POST",
        body: formData,
      },
    );

    const data = await response.json();

    if (!response.ok || !data?.secure_url) {
      throw new Error(
        data?.error?.message || `Unable to upload ${image.file.name}.`,
      );
    }

    return {
      url: data.secure_url,

      publicId: data.public_id || "",

      alt: image.alt.trim() || form.title.trim(),
    };
  };

  const validateForm = () => {
    if (!form.title.trim()) {
      return "Please enter a product title.";
    }

    if (form.title.trim().length > 160) {
      return "Product title must not exceed 160 characters.";
    }

    if (form.description.trim().length > 3000) {
      return "Product description must not exceed 3,000 characters.";
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice < 1) {
      return "Please enter a valid product price.";
    }

    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      return "Stock must be a whole number of zero or more.";
    }

    const threshold = Number(form.lowStockThreshold);

    if (!Number.isInteger(threshold) || threshold < 0) {
      return "Low-stock threshold must be a whole number of zero or more.";
    }

    if (!selectedImages.length) {
      return "Please add at least one product image.";
    }

    if (!hasSellingAccess) {
      return "Your marketplace selling access is currently inactive.";
    }

    return "";
  };

  const handleSubmit = async (event, requestedStatus = publishMode) => {
    event.preventDefault();

    if (submitting) return;

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const uploadedImages = [];

      /*
       * Upload sequentially rather than firing all uploads
       * at once. It is slightly slower but reduces the chance
       * of several large browser uploads failing together.
       */
      for (const image of selectedImages) {
        const uploaded = await uploadImageToCloudinary(image);

        uploadedImages.push(uploaded);
      }

      const data = await createProduct({
        title: form.title.trim(),

        description: form.description.trim(),

        category: form.category,

        /*
         * Backend accepts Naira `price` during the
         * transition and converts it to kobo.
         */
        price: parsedPrice,

        images: uploadedImages,

        stock: parsedStock,

        lowStockThreshold: Number(form.lowStockThreshold || 0),

        status: requestedStatus,
      });

      window.dispatchEvent(new CustomEvent("vendor:changed"));

      router.replace("/vendor/products");
    } catch (err) {
      console.error("Create product error:", err);

      setError(err?.message || "Unable to create this product.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <ProductPageLoading />;
  }

  if (!vendor) {
    return (
      <ProductPageError
        message={error || "Unable to retrieve your vendor account."}
        onRetry={loadVendor}
      />
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(124,58,255,0.14),transparent_42%)]" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-32 pt-28 sm:px-6 lg:px-8">
        {/* Back */}
        <button
          type="button"
          onClick={() => router.push("/vendor/products")}
          disabled={submitting}
          className="mb-7 inline-flex cursor-pointer items-center gap-2 text-sm text-white/40 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowLeft size={16} />
          Back to catalogue
        </button>

        {/* Header */}
        <header className="mb-8">
          <p className="mb-3 text-sm font-medium text-[#A98CFF]">
            Product catalogue
          </p>

          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Add product
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/45 sm:text-base">
            Create a product listing for{" "}
            <span className="text-white/65">{vendor.storeName}</span>.
          </p>
        </header>

        {!hasSellingAccess && (
          <div className="mb-7 flex flex-col gap-4 rounded-2xl border border-amber-500/20 bg-amber-500/[0.07] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertTriangle
                size={19}
                className="mt-0.5 shrink-0 text-amber-300"
              />

              <div>
                <p className="text-sm font-medium text-amber-300">
                  Product creation is currently unavailable
                </p>

                <p className="mt-1 text-xs leading-5 text-white/40">
                  Restore your professional subscription or vendor access before
                  publishing new products.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => router.push("/artisan/dashboard?tab=settings")}
              className="h-10 cursor-pointer rounded-xl bg-amber-400 px-4 text-xs font-semibold text-black transition hover:bg-amber-300"
            >
              Manage subscription
            </button>
          </div>
        )}

        {error && (
          <div className="mb-6 flex items-start justify-between gap-4 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3.5 text-sm text-red-300">
            <div className="flex items-start gap-3">
              <CircleAlert size={18} className="mt-0.5 shrink-0" />

              <span>{error}</span>
            </div>

            <button
              type="button"
              onClick={() => setError("")}
              disabled={submitting}
              className="shrink-0 text-red-300/60 transition hover:text-red-200 disabled:opacity-40"
              aria-label="Dismiss error"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <form
          onSubmit={(event) => handleSubmit(event, publishMode)}
          className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_360px]"
        >
          {/* Main */}
          <div className="space-y-8">
            {/* Images */}
            <FormSection
              icon={ImagePlus}
              title="Product images"
              description="Add clear images that help customers understand the product."
            >
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_IMAGE_TYPES.join(",")}
                multiple
                disabled={
                  submitting || selectedImages.length >= MAX_PRODUCT_IMAGES
                }
                onChange={handleImageSelection}
                className="hidden"
              />

              {selectedImages.length === 0 ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={submitting}
                  className="flex min-h-64 w-full cursor-pointer flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-black/25 px-6 text-center transition hover:border-[#7C3BFF]/50 hover:bg-[#7C3BFF]/[0.04] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#7C3BFF]/10 text-[#A98CFF]">
                    <UploadCloud size={25} />
                  </div>

                  <p className="mt-5 font-medium">Add product images</p>

                  <p className="mt-2 max-w-md text-sm leading-6 text-white/35">
                    Upload JPG, PNG or WEBP images up to 5 MB each. You can add
                    up to {MAX_PRODUCT_IMAGES} images.
                  </p>

                  <span className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white/55">
                    Choose images
                  </span>
                </button>
              ) : (
                <>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {selectedImages.map((image, index) => (
                      <ProductImageCard
                        key={image.id}
                        image={image}
                        index={index}
                        disabled={submitting}
                        onRemove={() => removeImage(image.id)}
                        onAltChange={(value) => updateImageAlt(image.id, value)}
                      />
                    ))}

                    {selectedImages.length < MAX_PRODUCT_IMAGES && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={submitting}
                        className="flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-5 text-center transition hover:border-[#7C3BFF]/40 hover:bg-[#7C3BFF]/[0.04] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Plus size={25} className="text-[#A98CFF]" />

                        <p className="mt-3 text-sm font-medium text-white/60">
                          Add more
                        </p>

                        <p className="mt-1 text-xs text-white/25">
                          {selectedImages.length}/{MAX_PRODUCT_IMAGES}
                        </p>
                      </button>
                    )}
                  </div>

                  <div className="mt-4 flex items-start gap-2 text-xs leading-5 text-white/30">
                    <Info size={14} className="mt-0.5 shrink-0" />
                    The first image will be used as the main marketplace image.
                  </div>
                </>
              )}
            </FormSection>

            {/* Basic information */}
            <FormSection
              icon={ShoppingBag}
              title="Product information"
              description="Give customers enough information to understand what you're selling."
            >
              <Field
                label="Product title"
                name="title"
                value={form.title}
                onChange={handleChange}
                maxLength={160}
                placeholder="e.g. Handmade leather travel bag"
                required
                disabled={submitting}
              />

              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between gap-4">
                  <label
                    htmlFor="description"
                    className="text-sm text-white/65"
                  >
                    Description
                  </label>

                  <span className="text-xs text-white/25">
                    {form.description.length}/3000
                  </span>
                </div>

                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  maxLength={3000}
                  rows={7}
                  disabled={submitting}
                  placeholder="Describe the product, materials, size, features, care information and anything else the customer should know..."
                  className="w-full resize-none rounded-2xl border border-white/10 bg-black/30 px-4 py-3.5 text-sm leading-7 text-white outline-none transition placeholder:text-white/20 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              <div className="mt-5">
                <label
                  htmlFor="category"
                  className="mb-2 block text-sm text-white/65"
                >
                  Category
                  <span className="ml-1 text-[#A98CFF]">*</span>
                </label>

                <div className="relative">
                  <select
                    id="category"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    disabled={submitting}
                    className="h-14 w-full cursor-pointer appearance-none rounded-2xl border border-white/10 bg-black/30 px-4 pr-12 text-sm text-white outline-none transition focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {PRODUCT_CATEGORIES.map((category) => (
                      <option
                        key={category.value}
                        value={category.value}
                        className="bg-[#111111]"
                      >
                        {category.label}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={17}
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-white/30"
                  />
                </div>
              </div>
            </FormSection>

            {/* Price */}
            <FormSection
              icon={Store}
              title="Pricing"
              description="Set the selling price customers will see in the marketplace."
            >
              <div>
                <label
                  htmlFor="price"
                  className="mb-2 block text-sm text-white/65"
                >
                  Price
                  <span className="ml-1 text-[#A98CFF]">*</span>
                </label>

                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-white/40">
                    ₦
                  </span>

                  <input
                    id="price"
                    name="price"
                    type="text"
                    inputMode="decimal"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="0"
                    disabled={submitting}
                    className="h-14 w-full rounded-2xl border border-white/10 bg-black/30 pl-10 pr-4 text-white outline-none transition placeholder:text-white/20 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>

                {parsedPrice > 0 && (
                  <p className="mt-2 text-xs text-white/30">
                    Customers will see{" "}
                    <span className="text-white/55">
                      {formatNaira(parsedPrice)}
                    </span>
                    .
                  </p>
                )}
              </div>
            </FormSection>

            {/* Inventory */}
            <FormSection
              icon={Box}
              title="Inventory"
              description="Track how many units are available for customers to purchase."
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Stock quantity"
                  name="stock"
                  type="text"
                  inputMode="numeric"
                  value={form.stock}
                  onChange={handleChange}
                  placeholder="0"
                  required
                  disabled={submitting}
                />

                <Field
                  label="Low-stock alert at"
                  name="lowStockThreshold"
                  type="text"
                  inputMode="numeric"
                  value={form.lowStockThreshold}
                  onChange={handleChange}
                  placeholder="3"
                  disabled={submitting}
                />
              </div>

              <div className="mt-5 rounded-2xl border border-white/[0.07] bg-black/25 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-white/30">Inventory state</p>

                    <p
                      className={`mt-1 text-sm font-medium ${stockPreview.className}`}
                    >
                      {stockPreview.label}
                    </p>
                  </div>

                  <Package size={20} className="text-white/20" />
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2 text-xs leading-5 text-white/30">
                <Info size={14} className="mt-0.5 shrink-0" />
                Products with zero stock remain in your catalogue but cannot be
                purchased.
              </div>
            </FormSection>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5 xl:sticky xl:top-28 xl:self-start">
            {/* Publish */}
            <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-6">
              <h2 className="font-semibold">Publish product</h2>

              <p className="mt-2 text-sm leading-6 text-white/35">
                Choose whether this product should be available immediately or
                saved for later.
              </p>

              <div className="mt-5 space-y-2">
                <PublishOption
                  selected={publishMode === "active"}
                  title="Publish now"
                  description="Make the product visible in the marketplace."
                  onClick={() => setPublishMode("active")}
                  disabled={submitting}
                />

                <PublishOption
                  selected={publishMode === "draft"}
                  title="Save as draft"
                  description="Keep the listing private until you're ready."
                  onClick={() => setPublishMode("draft")}
                  disabled={submitting}
                />
              </div>
            </section>

            {/* Preview */}
            <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-5">
              <p className="text-xs font-medium uppercase tracking-[0.15em] text-white/25">
                Listing preview
              </p>

              <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.07] bg-black/25">
                <div className="aspect-[4/3] bg-white/[0.04]">
                  {selectedImages[0]?.previewUrl ? (
                    <img
                      src={selectedImages[0].previewUrl}
                      alt="Product preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <ImagePlus size={30} className="text-white/15" />
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#A98CFF]/60">
                    {getCategoryLabel(form.category)}
                  </p>

                  <p className="mt-2 line-clamp-2 font-semibold">
                    {form.title.trim() || "Your product title"}
                  </p>

                  <p className="mt-3 text-lg font-semibold">
                    {parsedPrice > 0 ? formatNaira(parsedPrice) : "₦0"}
                  </p>

                  <p className={`mt-2 text-xs ${stockPreview.className}`}>
                    {stockPreview.label}
                  </p>
                </div>
              </div>
            </section>

            {/* Store */}
            <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#7C3BFF]/10 text-[#A98CFF]">
                  <Store size={18} />
                </div>

                <div>
                  <p className="text-sm font-medium">{vendor.storeName}</p>

                  <p className="mt-1 text-xs leading-5 text-white/30">
                    This listing will belong to your DemandPoint vendor store.
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-500/15 bg-emerald-500/[0.05] p-3">
                <ShieldCheck
                  size={15}
                  className="mt-0.5 shrink-0 text-emerald-300"
                />

                <p className="text-xs leading-5 text-white/35">
                  Marketplace selling access verified.
                </p>
              </div>
            </section>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting || !hasSellingAccess}
              className="flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#7C3BFF] px-5 text-sm font-semibold text-white transition hover:bg-[#6A2EE6] disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-white/30"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />

                  {selectedImages.length > 0
                    ? "Uploading & saving..."
                    : "Saving..."}
                </>
              ) : publishMode === "active" ? (
                <>
                  <UploadCloud size={17} />
                  Publish product
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save draft
                </>
              )}
            </button>

            <p className="px-2 text-center text-[11px] leading-5 text-white/25">
              Product information can be edited later from your catalogue.
            </p>
          </aside>
        </form>
      </div>
    </main>
  );
}

function ProductImageCard({ image, index, disabled, onRemove, onAltChange }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-white/10 bg-black/25">
      <div className="relative aspect-[4/3] overflow-hidden bg-white/[0.04]">
        <img
          src={image.previewUrl}
          alt={image.alt || `Product ${index + 1}`}
          className="h-full w-full object-cover"
        />

        {index === 0 && (
          <span className="absolute left-3 top-3 rounded-full border border-[#7C3BFF]/30 bg-black/65 px-2.5 py-1 text-[10px] font-medium text-[#B59AFF] backdrop-blur-md">
            Main image
          </span>
        )}

        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-black/65 text-white/55 backdrop-blur-md transition hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Remove product image"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div className="p-3">
        <p className="truncate text-xs text-white/40">{image.file.name}</p>

        <input
          type="text"
          value={image.alt}
          onChange={(event) => onAltChange(event.target.value)}
          maxLength={180}
          disabled={disabled}
          placeholder="Image description"
          className="mt-3 h-10 w-full rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 text-xs text-white outline-none transition placeholder:text-white/20 focus:border-[#7C3BFF]/50 disabled:opacity-50"
        />
      </div>
    </article>
  );
}

function PublishOption({ selected, title, description, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex w-full cursor-pointer items-start gap-3 rounded-2xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${
        selected
          ? "border-[#7C3BFF]/40 bg-[#7C3BFF]/10"
          : "border-white/[0.08] bg-black/20 hover:border-white/15"
      }`}
    >
      <span
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
          selected ? "border-[#8B5CF6] bg-[#7C3BFF]" : "border-white/15"
        }`}
      >
        {selected && <Check size={11} strokeWidth={3} />}
      </span>

      <span>
        <span
          className={`block text-sm font-medium ${
            selected ? "text-white" : "text-white/60"
          }`}
        >
          {title}
        </span>

        <span className="mt-1 block text-xs leading-5 text-white/30">
          {description}
        </span>
      </span>
    </button>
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

function Field({ label, required = false, ...props }) {
  return (
    <div>
      <label htmlFor={props.name} className="mb-2 block text-sm text-white/65">
        {label}

        {required && <span className="ml-1 text-[#A98CFF]">*</span>}
      </label>

      <input
        id={props.name}
        required={required}
        {...props}
        className="h-14 w-full rounded-2xl border border-white/10 bg-black/30 px-4 text-sm text-white outline-none transition placeholder:text-white/20 focus:border-[#7C3BFF] focus:ring-4 focus:ring-[#7C3BFF]/10 disabled:cursor-not-allowed disabled:opacity-60"
      />
    </div>
  );
}

function getCategoryLabel(value) {
  return (
    PRODUCT_CATEGORIES.find((category) => category.value === value)?.label ||
    "Other"
  );
}

function formatNaira(value) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

function ProductPageLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black text-white">
      <div className="text-center">
        <LoaderCircle
          size={40}
          className="mx-auto animate-spin text-[#7C3BFF]"
        />

        <p className="mt-4 text-sm text-white/35">
          Preparing product editor...
        </p>
      </div>
    </main>
  );
}

function ProductPageError({ message, onRetry }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-5 text-white">
      <div className="w-full max-w-md rounded-3xl border border-red-500/20 bg-red-500/[0.06] p-7 text-center">
        <CircleAlert size={38} className="mx-auto text-red-400" />

        <h1 className="mt-5 text-xl font-semibold">Unable to create product</h1>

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
