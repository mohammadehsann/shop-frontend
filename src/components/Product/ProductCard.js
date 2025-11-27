import React, { useState } from "react";
import axios from "axios";
import ProductForm from "./ProductForm";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";

const ProductCard = ({ product, onUpdate, currentUserId }) => {
  const [showEditForm, setShowEditForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const { addToCart, items } = useCart();
  const { user } = useAuth();

  // Clean ownership check
  const isOwner = () => {
    if (!currentUserId) return false;

    const createdById = product.createdBy?._id || product.createdBy;
    return (
      createdById === currentUserId ||
      createdById?.toString() === currentUserId.toString()
    );
  };

  // Simple image URL handling
  const getImageUrl = () => {
    if (product.image && product.image.trim() !== "" && !imageError) {
      if (product.image.startsWith("/uploads/")) {
        return `https://shop-backend-seven-rho.vercel.app/${product.image}`;
      }
      return product.image;
    }

    // Simple gray placeholder
    return 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200"><rect width="300" height="200" fill="%23f7fafc"/><text x="150" y="100" font-family="Arial" font-size="14" fill="%23718096" text-anchor="middle">No Image</text></svg>';
  };

  const handleImageError = () => {
    setImageError(true);
  };

  // ✅ UPDATED: Add to Cart with user authentication check
  const handleAddToCart = async () => {
    // Check if user is logged in
    if (!user) {
      alert("Please login to add items to cart");
      return;
    }

    // Check if product is already in cart (frontend check)
    const isInCart = items.some((item) => item.product?._id === product._id);

    if (isInCart) {
      alert(`${product.name} is already in your cart!`);
      return;
    }

    // Check stock availability
    if (product.stock === 0) {
      alert(`${product.name} is out of stock!`);
      return;
    }

    try {
      const result = await addToCart(product);
      if (result.success) {
        alert(`${product.name} added to cart!`);
      } else {
        alert(result.message);
      }
    } catch (error) {
      console.error("Error adding to cart:", error);
      alert("Failed to add product to cart. Please try again.");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this product?"))
      return;

    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const productId = product._id || product.id;

      await axios.delete(
        `https://shop-backend-seven-rho.vercel.app/products/${productId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      onUpdate();
    } catch (error) {
      console.error("Error deleting product:", error);
      alert(
        error.response?.data?.message ||
          "Error deleting product. Please try again."
      );
    }
    setLoading(false);
  };

  const canEdit = isOwner();
  const isInCart = items.some((item) => item.product?._id === product._id);

  return (
    <>
      <div className="product-card">
        <div className="product-image">
          <img
            src={getImageUrl()}
            alt={product.name}
            onError={handleImageError}
            loading="lazy"
          />
          {/* Stock status badge */}
          {product.stock === 0 && (
            <div className="out-of-stock-badge">Out of Stock</div>
          )}
          {product.stock > 0 && product.stock < 10 && (
            <div className="low-stock-badge">Low Stock</div>
          )}
        </div>

        <div className="product-info">
          <h3 className="product-name">{product.name}</h3>
          <p className="product-description">{product.description}</p>
          <div className="product-meta">
            <span className="product-price">${product.price}</span>
            <span
              className={`product-stock ${
                product.stock === 0 ? "out-of-stock" : ""
              }`}
            >
              {product.stock} in stock
            </span>
          </div>
          <div className="product-category">
            <span>{product.category}</span>
          </div>
          <div className="product-owner">
            <small>Added by: {product.createdBy?.name || "Unknown"}</small>
          </div>
        </div>

        {/* Product Actions */}
        <div className="product-actions">
          {/* Add to Cart Button - Always Visible */}
          <button
            onClick={handleAddToCart}
            className={`btn-add-to-cart ${!user ? "btn-login-required" : ""}`}
            disabled={product.stock === 0 || isInCart || !user}
          >
            {!user
              ? "Login to Add"
              : product.stock === 0
              ? "Out of Stock"
              : isInCart
              ? "Already in Cart"
              : "Add to Cart"}
          </button>

          {/* Show edit/delete buttons only for owner */}
          {canEdit ? (
            <div className="owner-actions">
              <button
                onClick={() => setShowEditForm(true)}
                className="btn-edit"
                disabled={loading}
              >
                Edit
              </button>
              <button
                onClick={handleDelete}
                className="btn-delete"
                disabled={loading}
              >
                {loading ? "Deleting..." : "Delete"}
              </button>
            </div>
          ) : (
            <div className="view-only">
              <small>View Only</small>
            </div>
          )}
        </div>
      </div>

      {showEditForm && (
        <ProductForm
          product={product}
          onSave={() => {
            setShowEditForm(false);
            onUpdate();
          }}
          onCancel={() => setShowEditForm(false)}
        />
      )}
    </>
  );
};

export default ProductCard;
