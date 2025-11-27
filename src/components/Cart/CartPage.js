import React from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import "./CartPage.css";

const CartPage = () => {
  const { user } = useAuth();
  const {
    items,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    loading,
  } = useCart();

  // ✅ REDIRECT IF NOT LOGGED IN
  if (!user) {
    return <Navigate to="/login" />;
  }

  const handleQuantityChange = async (itemId, newQuantity) => {
    if (newQuantity < 1) {
      await removeFromCart(itemId);
    } else {
      await updateQuantity(itemId, newQuantity);
    }
  };

  const handleRemoveItem = async (itemId) => {
    if (
      window.confirm(
        "Are you sure you want to remove this item from your cart?"
      )
    ) {
      await removeFromCart(itemId);
    }
  };

  const handleClearCart = async () => {
    if (window.confirm("Are you sure you want to clear your entire cart?")) {
      await clearCart();
    }
  };

  if (loading) {
    return (
      <div className="cart-page">
        <div className="loading">Loading your cart...</div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="cart-page">
        <div className="cart-header">
          <h2>Shopping Cart</h2>
        </div>
        <div className="empty-cart">
          <div className="empty-cart-icon">🛒</div>
          <h3>Your cart is empty</h3>
          <p>Looks like you haven't added any products to your cart yet.</p>
          <Link to="/products" className="btn btn-primary">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-header">
        <h2>
          Shopping Cart ({items.length} {items.length === 1 ? "item" : "items"})
        </h2>
        <button onClick={handleClearCart} className="btn-clear">
          Clear Cart
        </button>
      </div>

      <div className="cart-items">
        {items.map((item) => (
          <div key={item._id} className="cart-item">
            <div className="item-image">
              <img
                src={item.product?.image || item.image}
                alt={item.product?.name || item.name}
                onError={(e) => {
                  e.target.src =
                    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23f7fafc"/><text x="50" y="50" font-family="Arial" font-size="12" fill="%23718096" text-anchor="middle">No Image</text></svg>';
                }}
              />
            </div>

            <div className="item-details">
              <h3 className="item-name">{item.product?.name || item.name}</h3>
              <p className="item-price">${item.price}</p>
              {item.product?.stock !== undefined && (
                <p className="item-stock">
                  {item.product.stock > 0
                    ? `${item.product.stock} in stock`
                    : "Out of stock"}
                </p>
              )}
            </div>

            <div className="quantity-controls">
              <button
                onClick={() =>
                  handleQuantityChange(item._id, item.quantity - 1)
                }
                className="btn-quantity"
                disabled={item.quantity <= 1}
              >
                -
              </button>
              <span className="quantity">{item.quantity}</span>
              <button
                onClick={() =>
                  handleQuantityChange(item._id, item.quantity + 1)
                }
                className="btn-quantity"
                disabled={
                  item.product?.stock && item.quantity >= item.product.stock
                }
              >
                +
              </button>
            </div>

            <div className="item-total">
              ${(item.price * item.quantity).toFixed(2)}
            </div>

            <button
              onClick={() => handleRemoveItem(item._id)}
              className="btn-remove"
              title="Remove item"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div className="cart-summary">
        <div className="summary-row">
          <span>
            Subtotal ({items.reduce((total, item) => total + item.quantity, 0)}{" "}
            items):
          </span>
          <span>${getCartTotal().toFixed(2)}</span>
        </div>
        <div className="summary-row">
          <span>Shipping:</span>
          <span>Free</span>
        </div>
        <div className="summary-row total">
          <span>Total:</span>
          <span>${getCartTotal().toFixed(2)}</span>
        </div>

        <div className="checkout-actions">
          <Link to="/products" className="btn btn-outline">
            Continue Shopping
          </Link>
          <button className="btn btn-primary btn-checkout">
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
