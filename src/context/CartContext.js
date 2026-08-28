"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  addToCart,
  clearCart as clearCartRequest,
  getCart,
  removeFromCart,
  updateCartItem,
} from "@/lib/api";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);

  const [loading, setLoading] = useState(true);

  const [updatingProductId, setUpdatingProductId] = useState("");

  const [error, setError] = useState("");

  const getToken = () =>
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const applyCartResponse = useCallback((data) => {
    const items = Array.isArray(data?.items) ? data.items : [];

    setCart(items);

    window.dispatchEvent(
      new CustomEvent("cart:changed", {
        detail: {
          items,
        },
      }),
    );

    return items;
  }, []);

  const fetchCart = useCallback(
    async ({ silent = false } = {}) => {
      const token = getToken();

      if (!token) {
        setCart([]);
        setLoading(false);

        return [];
      }

      if (!silent) {
        setLoading(true);
      }

      setError("");

      try {
        const data = await getCart(token);

        return applyCartResponse(data);
      } catch (err) {
        console.error("Fetch cart error:", err);

        setError(err?.message || "Unable to load your cart.");

        return [];
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [applyCartResponse],
  );

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addItem = async (productId, quantity = 1) => {
    if (!productId) return;

    setUpdatingProductId(productId);
    setError("");

    try {
      const token = getToken();

      if (!token) {
        setError("You must be logged in to add items to your cart.");
        return;
      }

      const data = await addToCart(
        {
          productId,
          quantity,
        },
        token,
      );

      applyCartResponse(data);

      return data;
    } catch (err) {
      console.error("Add to cart error:", err);

      setError(err?.message || "Unable to add this product to your cart.");

      throw err;
    } finally {
      setUpdatingProductId("");
    }
  };

  const updateItemQuantity = async (productId, quantity) => {
    if (!productId) return;

    setUpdatingProductId(productId);
    setError("");

    try {
      const token = getToken();

      if (!token) {
        setError("You must be logged in to update your cart.");
        return;
      }

      const data = await updateCartItem(productId, quantity, token);

      applyCartResponse(data);

      return data;
    } catch (err) {
      console.error("Update cart item error:", err);

      setError(err?.message || "Unable to update this cart item.");

      throw err;
    } finally {
      setUpdatingProductId("");
    }
  };

  const removeItem = async (productId) => {
    if (!productId) return;

    setUpdatingProductId(productId);
    setError("");

    try {
      const token = getToken();

      if (!token) {
        setError("You must be logged in to modify your cart.");
        return;
      }

      const data = await removeFromCart(productId, token);

      applyCartResponse(data);

      return data;
    } catch (err) {
      console.error("Remove cart item error:", err);

      setError(err?.message || "Unable to remove this product.");

      throw err;
    } finally {
      setUpdatingProductId("");
    }
  };

  const clearCart = async () => {
    setUpdatingProductId("__clear__");
    setError("");

    try {
      const token = getToken();

      if (!token) {
        setError("You must be logged in to clear your cart.");
        return;
      }

      const data = await clearCartRequest(token);

      applyCartResponse(data);

      return data;
    } catch (err) {
      console.error("Clear cart error:", err);

      setError(err?.message || "Unable to clear your cart.");

      throw err;
    } finally {
      setUpdatingProductId("");
    }
  };

  const itemCount = useMemo(
    () => cart.reduce((total, item) => total + Number(item.quantity || 0), 0),
    [cart],
  );

  const subtotalKobo = useMemo(
    () =>
      cart.reduce((total, item) => {
        const priceKobo =
          Number(item.priceKobo) || Math.round(Number(item.price || 0) * 100);

        return total + priceKobo * Number(item.quantity || 0);
      }, 0),
    [cart],
  );

  const subtotal = subtotalKobo / 100;

  const value = {
    cart,
    setCart,

    loading,
    error,
    setError,

    updatingProductId,

    itemCount,
    subtotal,
    subtotalKobo,

    fetchCart,
    addItem,
    updateItemQuantity,
    removeItem,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider.");
  }

  return context;
}
