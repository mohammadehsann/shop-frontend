import React, { createContext, useContext, useReducer, useEffect } from "react";
import axios from "axios";

const CartContext = createContext();

const cartReducer = (state, action) => {
  switch (action.type) {
    case "SET_CART":
      return {
        ...state,
        items: action.payload.items || [],
        totalAmount: action.payload.totalAmount || 0,
        totalItems: action.payload.totalItems || 0,
        loading: false,
      };
    case "ADD_TO_CART":
      return {
        ...state,
        items: action.payload.items,
        totalAmount: action.payload.totalAmount,
        totalItems: action.payload.totalItems,
      };
    case "UPDATE_CART":
      return {
        ...state,
        items: action.payload.items,
        totalAmount: action.payload.totalAmount,
        totalItems: action.payload.totalItems,
      };
    case "CLEAR_CART":
      return {
        ...state,
        items: [],
        totalAmount: 0,
        totalItems: 0,
        loading: false,
      };
    case "SET_LOADING":
      return {
        ...state,
        loading: action.payload,
      };
    default:
      return state;
  }
};

const initialState = {
  items: [],
  totalAmount: 0,
  totalItems: 0,
  loading: true,
};

export const CartProvider = ({ children }) => {
  const [cartState, dispatch] = useReducer(cartReducer, initialState);

  // Fetch user's cart - automatically handles token changes
  const fetchCart = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        // If no token, user is logged out - clear cart
        dispatch({ type: "CLEAR_CART" });
        return;
      }

      const response = await axios.get(
        "https://shop-backend-seven-rho.vercel.app/cart",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      dispatch({ type: "SET_CART", payload: response.data.data });
    } catch (error) {
      console.error("Error fetching cart:", error);

      // If unauthorized, clear cart (token might be invalid)
      if (error.response?.status === 401) {
        dispatch({ type: "CLEAR_CART" });
      } else {
        dispatch({ type: "SET_LOADING", payload: false });
      }
    }
  };

  // ✅ Listen for authentication changes
  useEffect(() => {
    const checkAuthAndRefreshCart = () => {
      fetchCart();
    };

    // Check on component mount
    checkAuthAndRefreshCart();

    // Listen for storage changes (login/logout in other tabs)
    const handleStorageChange = (e) => {
      if (e.key === "token" || e.key === "user") {
        checkAuthAndRefreshCart();
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // ✅ Clear cart data function
  const clearCartData = () => {
    dispatch({ type: "CLEAR_CART" });
  };

  // ✅ Add to cart
  const addToCart = async (product) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        return {
          success: false,
          message: "Please login to add items to cart",
        };
      }

      const response = await axios.post(
        "https://shop-backend-seven-rho.vercel.app/cart/add",
        { productId: product._id, quantity: 1 },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      dispatch({ type: "ADD_TO_CART", payload: response.data.data });
      return {
        success: true,
        message: response.data.message || "Product added to cart",
      };
    } catch (error) {
      console.error("Error adding to cart:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Error adding to cart",
      };
    }
  };

  // ✅ Update quantity
  const updateQuantity = async (itemId, quantity) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `https://shop-backend-seven-rho.vercel.app/cart/update/${itemId}`,
        { quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      dispatch({ type: "UPDATE_CART", payload: response.data.data });
      return { success: true };
    } catch (error) {
      console.error("Error updating cart:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Error updating cart",
      };
    }
  };

  // ✅ Remove from cart
  const removeFromCart = async (itemId) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(
        `https://shop-backend-seven-rho.vercel.app/cart/remove/${itemId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      dispatch({ type: "UPDATE_CART", payload: response.data.data });
      return { success: true };
    } catch (error) {
      console.error("Error removing from cart:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Error removing from cart",
      };
    }
  };

  // ✅ Clear entire cart
  const clearCart = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(
        "https://shop-backend-seven-rho.vercel.app/cart/clear",
        { headers: { Authorization: `Bearer ${token}` } }
      );

      dispatch({ type: "CLEAR_CART", payload: response.data.data });
      return { success: true };
    } catch (error) {
      console.error("Error clearing cart:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Error clearing cart",
      };
    }
  };

  // ✅ Helper functions
  const getCartItemsCount = () => {
    return cartState.totalItems;
  };

  const getCartTotal = () => {
    return cartState.totalAmount;
  };

  const value = {
    items: cartState.items,
    loading: cartState.loading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    clearCartData,
    getCartTotal,
    getCartItemsCount,
    refreshCart: fetchCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
