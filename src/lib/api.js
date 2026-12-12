import { apiClient, dispatchNotificationsChanged } from "@/lib/apiClient";

export const API_URL =
  process.env.NODE_ENV === "production"
    ? "https://marketplace-backend-wjy0.onrender.com/api"
    : "http://localhost:5000/api";

export const registerUser = async (data) => {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return res.json();
};

export const loginUser = async (data) => {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return res.json();
};

export async function getCurrentUser() {
  const token = localStorage.getItem("token");

  if (!token) {
    return null;
  }

  const res = await fetch(`${API_URL}/users/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return null;
  }

  if (!res.ok) {
    throw new Error("Failed to fetch user");
  }

  return res.json();
}

export const createBooking = async (data, token) => {
  const res = await fetch(`${API_URL}/bookings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  return res.json();
};

export const getMyArtisanProfile = async (token) => {
  const res = await fetch(`${API_URL}/artisans/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return res.json();
};

// ------------------------------------------------------------
// CART
// ------------------------------------------------------------

export async function getCart() {
  const token = localStorage.getItem("token");

  if (!token) {
    return {
      items: [],
    };
  }

  const response = await fetch(`${API_URL}/cart`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  return parseApiResponse(response);
}

export async function addToCart({ productId, quantity = 1 }) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please log in to add products to your cart.");
  }

  const response = await fetch(`${API_URL}/cart/add`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      productId,
      quantity,
    }),
  });

  return parseApiResponse(response);
}

export async function updateCartItem(productId, quantity) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/cart/items/${productId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      quantity,
    }),
  });

  return parseApiResponse(response);
}

export async function removeFromCart(productId) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/cart/items/${productId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return parseApiResponse(response);
}

export async function clearCart() {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/cart/clear`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return parseApiResponse(response);
}

// ============================================================
// ORDERS / CHECKOUT
// ============================================================

export async function createOrder(shippingAddress) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/orders/checkout`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      shippingAddress,
    }),
  });

  return parseApiResponse(response);
}

export async function getMyOrders() {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/orders/my`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  return parseApiResponse(response);
}

export async function getOrderById(orderId) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/orders/${encodeURIComponent(orderId)}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  return parseApiResponse(response);
}

// ============================================================
// Google Login, Account Deletion, Email Verification, and Notifications
// ============================================================

async function requestGoogleAuth(path, body, token) {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    redirect: "error",
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: JSON.stringify(body),
  });

  return res.json();
}

export function googleLogin(body) {
  return requestGoogleAuth("/auth/google", body);
}

export function googleLink(body) {
  const token = localStorage.getItem("token");
  if (!token) return Promise.resolve({ success: false, code: "GOOGLE_SESSION_EXPIRED" });
  return requestGoogleAuth("/auth/google/link", body, token);
}

export async function deleteMyAccount() {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_URL}/users/me`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to delete account");
  }

  return data;
}

export async function verifyEmail(body) {
  const res = await fetch(`${API_URL}/auth/verify-email`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  return res.json();
}

export async function resendVerification(body) {
  const res = await fetch(`${API_URL}/auth/resend-verification`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  return res.json();
}

export async function getNotifications({
  category = "all",
  status = "all",
  page = 1,
  limit = 20,
} = {}) {
  const params = new URLSearchParams({
    category,
    status,
    page: String(page),
    limit: String(limit),
  });

  return apiClient(`${API_URL}/notifications?${params.toString()}`);
}

export async function getUnreadNotificationCount() {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  if (!token) {
    return {
      unreadCount: 0,
    };
  }

  return apiClient(`${API_URL}/notifications/unread-count`);
}

export async function markNotificationAsRead(notificationId) {
  const data = await apiClient(`${API_URL}/notifications/${notificationId}/read`, {
    method: "PATCH",
  });

  dispatchNotificationsChanged();

  return data;
}

export async function markAllNotificationsAsRead() {
  const data = await apiClient(`${API_URL}/notifications/read-all`, {
    method: "PATCH",
  });

  dispatchNotificationsChanged();

  return data;
}

export async function deleteNotification(notificationId) {
  const data = await apiClient(`${API_URL}/notifications/${notificationId}`, {
    method: "DELETE",
  });

  dispatchNotificationsChanged();

  return data;
}

export async function clearReadNotifications() {
  const data = await apiClient(`${API_URL}/notifications/read`, {
    method: "DELETE",
  });

  dispatchNotificationsChanged();

  return data;
}

export async function getNotificationPreferences() {
  return apiClient(`${API_URL}/notifications/preferences/me`);
}

export async function updateNotificationPreferences(updates) {
  return apiClient(`${API_URL}/notifications/preferences/me`, {
    method: "PUT",
    body: updates,
  });
}

export async function updateBookingStatus(bookingId, status) {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const controller = new AbortController();

  const timeoutId = setTimeout(() => {
    controller.abort();
  }, 20000);

  try {
    const response = await fetch(`${API_URL}/bookings/${encodeURIComponent(bookingId)}/status`, {
      method: "PATCH",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({
        status,
      }),

      signal: controller.signal,
    });

    const text = await response.text();

    let data = {};

    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = {
          message: text,
        };
      }
    }

    if (!response.ok) {
      const error = new Error(data?.message || "Unable to update booking status.");

      error.code = data?.code;
      error.status = response.status;
      error.data = data;

      throw error;
    }

    return data;
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new Error("The booking update took too long. Please try again.");
    }

    if (
      error instanceof TypeError &&
      String(error.message || "")
        .toLowerCase()
        .includes("fetch")
    ) {
      throw new Error("Unable to reach the server. Please check your connection and try again.");
    }

    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function sendBookingMessage(bookingId, message) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/bookings/${bookingId}/message`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      message,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to send your message.");
  }

  return data;
}

export async function forgotPassword(email) {
  const response = await fetch(`${API_URL}/auth/forgot-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to request password reset.");
  }

  return data;
}

export async function resetPassword({ email, code, password }) {
  const response = await fetch(`${API_URL}/auth/reset-password`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      code,
      password,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Unable to reset password.");
  }

  return data;
}

export async function verifySubscriptionPayment(reference) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/subscriptions/verify/${encodeURIComponent(reference)}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  const contentType = response.headers.get("content-type");

  if (!contentType?.includes("application/json")) {
    throw new Error("The subscription service returned an unexpected response.");
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.message || "Unable to verify subscription payment.");
  }

  return data;
}

export async function cancelSubscriptionRenewal() {
  const token = localStorage.getItem("token");

  if (!token) {
    const error = new Error("You are not logged in.");
    error.status = 401;
    throw error;
  }

  const response = await fetch(`${API_URL}/subscriptions/cancel-renewal`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  const contentType = response.headers.get("content-type");

  if (!contentType?.includes("application/json")) {
    throw new Error("The subscription service returned an unexpected response.");
  }

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data?.message || "Unable to cancel automatic renewal.");

    error.status = response.status;
    error.code = data?.code;

    throw error;
  }

  return data;
}

// ============================================================
// MESSAGING
// ============================================================

function getStoredToken() {
  if (typeof window === "undefined") return null;

  return localStorage.getItem("token");
}

async function parseApiResponse(response) {
  const text = await response.text();

  let data = {};

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = {};
    }
  }

  if (!response.ok) {
    const error = new Error(data?.message || "Something went wrong. Please try again.");

    error.status = response.status;
    error.data = data;

    throw error;
  }

  return data;
}

export async function getConversations() {
  const token = getStoredToken();

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/messages/conversations`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  return parseApiResponse(response);
}

export async function getConversation(conversationId) {
  const token = getStoredToken();

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/messages/conversations/${conversationId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  return parseApiResponse(response);
}

export async function openBookingConversation(bookingId) {
  const token = getStoredToken();

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/messages/bookings/${bookingId}/conversation`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return parseApiResponse(response);
}

export async function getConversationMessages(conversationId, { page = 1, limit = 30 } = {}) {
  const token = getStoredToken();

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  const response = await fetch(
    `${API_URL}/messages/conversations/${conversationId}/messages?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    }
  );

  return parseApiResponse(response);
}

export async function sendConversationMessage(
  conversationId,
  { text = "", attachments = [] } = {}
) {
  const token = getStoredToken();

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/messages/conversations/${conversationId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      attachments,
    }),
  });

  return parseApiResponse(response);
}

export async function markConversationAsRead(conversationId) {
  const token = getStoredToken();

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/messages/conversations/${conversationId}/read`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return parseApiResponse(response);
}

export async function getUnreadMessageCount() {
  const token = getStoredToken();

  if (!token) {
    return {
      success: true,
      unreadCount: 0,
    };
  }

  const response = await fetch(`${API_URL}/messages/unread-count`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  return parseApiResponse(response);
}

// ============================================================
// REVIEWS
// ============================================================

export async function createReview({ bookingId, rating, comment = "" }) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/reviews`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      bookingId,
      rating,
      comment,
    }),
  });

  return parseApiResponse(response);
}

export async function getBookingReview(bookingId) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/reviews/booking/${bookingId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  return parseApiResponse(response);
}

export async function getArtisanReviews(artisanId, { page = 1, limit = 10 } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  const response = await fetch(`${API_URL}/reviews/artisan/${artisanId}?${params.toString()}`, {
    cache: "no-store",
  });

  return parseApiResponse(response);
}

export async function reportReview(reviewId, { reason, details = "" }) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/reviews/${reviewId}/report`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      reason,
      details,
    }),
  });

  return parseApiResponse(response);
}

// ============================================================
// VENDOR
// ============================================================

export async function getMyVendorProfile() {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/vendors/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },

    cache: "no-store",
  });

  return parseApiResponse(response);
}

export async function createVendorProfile(payload) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/vendors/onboard`, {
    method: "POST",

    headers: {
      Authorization: `Bearer ${token}`,

      "Content-Type": "application/json",
    },

    body: JSON.stringify(payload),
  });

  return parseApiResponse(response);
}

export async function updateVendorProfile(payload) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/vendors/me`, {
    method: "PATCH",

    headers: {
      Authorization: `Bearer ${token}`,

      "Content-Type": "application/json",
    },

    body: JSON.stringify(payload),
  });

  return parseApiResponse(response);
}

// ============================================================
// PRODUCTS
// ============================================================

export async function getVendorProducts() {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/products/vendor/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  return parseApiResponse(response);
}

export async function getVendorProduct(productId) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/products/vendor/me/${encodeURIComponent(productId)}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  return parseApiResponse(response);
}

export async function createProduct(payload) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/products`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return parseApiResponse(response);
}

export async function updateProduct(productId, payload) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/products/${encodeURIComponent(productId)}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return parseApiResponse(response);
}

export async function archiveProduct(productId) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/products/${encodeURIComponent(productId)}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return parseApiResponse(response);
}

export async function getMarketplaceProducts({
  category = "",
  search = "",
  vendor = "",
  sort = "newest",
} = {}) {
  const params = new URLSearchParams();

  if (category && category !== "all") {
    params.set("category", category);
  }

  if (search) {
    params.set("search", search);
  }

  if (vendor) {
    params.set("vendor", vendor);
  }

  if (sort) {
    params.set("sort", sort);
  }

  const query = params.toString();

  const response = await fetch(`${API_URL}/products${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });

  return parseApiResponse(response);
}

export async function getMarketplaceProduct(productId) {
  const response = await fetch(`${API_URL}/products/${encodeURIComponent(productId)}`, {
    cache: "no-store",
  });

  return parseApiResponse(response);
}

export async function initializeOrderPayment(orderId) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You must be logged in to make a payment.");
  }

  const response = await fetch(`${API_URL}/payments/initialize`, {
    method: "POST",

    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      orderId,
    }),
  });

  return parseApiResponse(response);
}

export async function verifyOrderPayment(reference) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You must be logged in to verify a payment.");
  }

  const response = await fetch(`${API_URL}/payments/verify/${encodeURIComponent(reference)}`, {
    method: "GET",

    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  return parseApiResponse(response);
}

// ============================================================
// SPACES
// ============================================================

export async function getMarketplaceSpaces({
  category = "",
  search = "",
  city = "",
  state = "",
  minCapacity = "",
  minPrice = "",
  maxPrice = "",
  verified = false,
  sort = "newest",
} = {}) {
  const params = new URLSearchParams();

  if (category && category !== "all") {
    params.set("category", category);
  }

  if (search) {
    params.set("search", search);
  }

  if (city) {
    params.set("city", city);
  }

  if (state) {
    params.set("state", state);
  }

  if (minCapacity) {
    params.set("minCapacity", String(minCapacity));
  }

  if (minPrice) {
    params.set("minPrice", String(minPrice));
  }

  if (maxPrice) {
    params.set("maxPrice", String(maxPrice));
  }

  if (verified) {
    params.set("verified", "true");
  }

  if (sort) {
    params.set("sort", sort);
  }

  const query = params.toString();

  const response = await fetch(`${API_URL}/spaces${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });

  return parseApiResponse(response);
}

export async function getMarketplaceSpace(spaceId) {
  const response = await fetch(`${API_URL}/spaces/${encodeURIComponent(spaceId)}`, {
    cache: "no-store",
  });

  return parseApiResponse(response);
}

export async function getMySpaces() {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/spaces/owner/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },

    cache: "no-store",
  });

  return parseApiResponse(response);
}

export async function getMySpace(spaceId) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/spaces/owner/me/${encodeURIComponent(spaceId)}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },

    cache: "no-store",
  });

  return parseApiResponse(response);
}

export async function createSpace(payload) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/spaces`, {
    method: "POST",

    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },

    body: JSON.stringify(payload),
  });

  return parseApiResponse(response);
}

export async function updateSpace(spaceId, payload) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/spaces/${encodeURIComponent(spaceId)}`, {
    method: "PATCH",

    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },

    body: JSON.stringify(payload),
  });

  return parseApiResponse(response);
}

export async function archiveSpace(spaceId) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/spaces/${encodeURIComponent(spaceId)}`, {
    method: "DELETE",

    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return parseApiResponse(response);
}

// Statistics
export async function getPlatformStats() {
  const response = await fetch(`${API_URL}/platform/stats`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "Unable to load platform statistics.");
  }

  return data;
}

// ============================================================
// SPACE AVAILABILITY + BOOKINGS
// ============================================================

export async function checkMarketplaceSpaceAvailability(spaceId, { date, startTime, endTime }) {
  const params = new URLSearchParams({ date, startTime, endTime });
  const response = await fetch(
    `${API_URL}/spaces/${encodeURIComponent(spaceId)}/availability?${params.toString()}`,
    { cache: "no-store" }
  );
  return parseApiResponse(response);
}

export async function createSpaceBooking(payload) {
  const token = getStoredToken();
  if (!token) throw new Error("Please log in to reserve this space.");

  const response = await fetch(`${API_URL}/space-bookings`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return parseApiResponse(response);
}

export async function initializeSpaceBookingPayment(bookingId) {
  const token = getStoredToken();
  if (!token) throw new Error("Please log in to continue to payment.");

  const response = await fetch(
    `${API_URL}/space-bookings/${encodeURIComponent(bookingId)}/payment/initialize`,
    { method: "POST", headers: { Authorization: `Bearer ${token}` } }
  );
  return parseApiResponse(response);
}

export async function verifySpaceBookingPayment(reference) {
  const token = getStoredToken();
  if (!token) throw new Error("Please log in to verify this payment.");

  const response = await fetch(
    `${API_URL}/space-bookings/payment/verify/${encodeURIComponent(reference)}`,
    { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }
  );
  return parseApiResponse(response);
}

export async function getMySpaceBookings({ status = "", upcoming = false } = {}) {
  const token = getStoredToken();
  if (!token) throw new Error("Please log in to view your space bookings.");

  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (upcoming) params.set("upcoming", "true");
  const query = params.toString();

  const response = await fetch(`${API_URL}/space-bookings/me${query ? `?${query}` : ""}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  return parseApiResponse(response);
}

export async function getSpaceBooking(bookingId) {
  const token = getStoredToken();

  if (!token) {
    throw new Error("Please log in to view this booking.");
  }

  const response = await fetch(`${API_URL}/space-bookings/${encodeURIComponent(bookingId)}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  return parseApiResponse(response);
}

export async function cancelMySpaceBooking(bookingId, reason = "") {
  const token = getStoredToken();
  if (!token) throw new Error("Please log in to manage this booking.");

  const response = await fetch(
    `${API_URL}/space-bookings/${encodeURIComponent(bookingId)}/cancel`,
    {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    }
  );
  return parseApiResponse(response);
}

// ============================================================
// SPACE OWNER RESERVATIONS
// ============================================================

export async function getOwnerSpaceBookings() {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  if (!token) {
    throw new Error("You are not logged in.");
  }

  const response = await fetch(`${API_URL}/space-bookings/owner/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  return parseApiResponse(response);
}
