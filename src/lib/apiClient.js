export class ApiError extends Error {
  constructor(message, status = 500, data = null) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

function getStoredToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem("token");
}

function clearAuthentication() {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("pendingVerificationEmail");

  document.cookie = "token=; Max-Age=0; path=/; samesite=lax";
}

async function parseResponseBody(response) {
  const contentType = response.headers.get("content-type") || "";

  if (response.status === 204) {
    return null;
  }

  if (contentType.includes("application/json")) {
    return response.json();
  }

  const text = await response.text();

  return text ? { message: text } : null;
}

/**
 * Shared API request utility.
 *
 * @param {string} url
 * @param {{
 *   method?: string;
 *   body?: any;
 *   headers?: Record<string, string>;
 *   auth?: boolean;
 *   timeout?: number;
 *   cache?: RequestCache;
 *   signal?: AbortSignal;
 * }} options
 */
export async function apiClient(
  url,
  {
    method = "GET",
    body,
    headers = {},
    auth = true,
    timeout = 15000,
    cache = "no-store",
    signal,
  } = {},
) {
  const controller = new AbortController();

  const timeoutId = setTimeout(() => {
    controller.abort();
  }, timeout);

  const abortRequest = () => controller.abort();

  if (signal) {
    if (signal.aborted) {
      controller.abort();
    } else {
      signal.addEventListener("abort", abortRequest, {
        once: true,
      });
    }
  }

  try {
    const token = auth ? getStoredToken() : null;

    const requestHeaders = {
      Accept: "application/json",
      ...headers,
    };

    const isFormData =
      typeof FormData !== "undefined" && body instanceof FormData;

    if (body !== undefined && body !== null && !isFormData) {
      requestHeaders["Content-Type"] =
        requestHeaders["Content-Type"] || "application/json";
    }

    if (auth && token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      method,
      headers: requestHeaders,
      body:
        body === undefined || body === null
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
      cache,
      signal: controller.signal,
    });

    const data = await parseResponseBody(response);

    if (response.status === 401) {
      clearAuthentication();
    }

    if (!response.ok) {
      throw new ApiError(
        data?.message || `Request failed with status ${response.status}.`,
        response.status,
        data,
      );
    }

    return data;
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new ApiError(
        "The request took too long. Please check your connection and try again.",
        408,
      );
    }

    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(
      error?.message || "Unable to connect to the server.",
      500,
    );
  } finally {
    clearTimeout(timeoutId);

    if (signal) {
      signal.removeEventListener("abort", abortRequest);
    }
  }
}

export function dispatchNotificationsChanged() {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(new Event("notifications:changed"));
}
