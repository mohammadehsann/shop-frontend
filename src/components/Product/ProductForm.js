import React, { useState, useEffect } from "react";
import axios from "axios";

const ProductForm = ({ product, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    image: "", // For URL input
    category: "",
    stock: "",
  });
  const [imageFile, setImageFile] = useState(null); // For file upload
  const [loading, setLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || "",
        description: product.description || "",
        price: product.price || "",
        image: product.image || "",
        category: product.category || "",
        stock: product.stock || "",
      });
      if (product.image) {
        setPreviewUrl(product.image);
      }
    }
  }, [product]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        setErrors((prev) => ({
          ...prev,
          image: "Please select an image file (JPEG, PNG, etc.)",
        }));
        return;
      }

      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({
          ...prev,
          image: "Image size should be less than 5MB",
        }));
        return;
      }

      setImageFile(file);
      setErrors((prev) => ({ ...prev, image: "" }));

      // Create preview
      const reader = new FileReader();
      reader.onload = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);

      // Clear URL input when file is selected
      setFormData((prev) => ({ ...prev, image: "" }));
    }
  };

  const handleUrlChange = (e) => {
    const url = e.target.value;
    setFormData((prev) => ({
      ...prev,
      image: url,
    }));

    if (url) {
      setPreviewUrl(url);
      setImageFile(null); // Clear file when URL is entered
    }

    // Clear error when user starts typing
    if (errors.image) {
      setErrors((prev) => ({
        ...prev,
        image: "",
      }));
    }
  };

  const clearImage = () => {
    setImageFile(null);
    setFormData((prev) => ({ ...prev, image: "" }));
    setPreviewUrl("");
    setErrors((prev) => ({ ...prev, image: "" }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Product name is required";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    }

    if (!formData.price || formData.price <= 0) {
      newErrors.price = "Valid price is required";
    }

    if (!formData.category.trim()) {
      newErrors.category = "Category is required";
    }

    if (!formData.stock || formData.stock < 0) {
      newErrors.stock = "Valid stock quantity is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      const token = localStorage.getItem("token");

      // Create FormData for file upload
      const submitData = new FormData();
      submitData.append("name", formData.name);
      submitData.append("description", formData.description);
      submitData.append("price", formData.price);
      submitData.append("category", formData.category);
      submitData.append("stock", formData.stock);

      // Add image (file or URL)
      if (imageFile) {
        submitData.append("image", imageFile);
      } else if (formData.image) {
        submitData.append("image", formData.image); // URL fallback
      } else {
        submitData.append("image", ""); // Empty if no image
      }

      let response;
      if (product) {
        // Update existing product
        const productId = product._id || product.id;
        response = await axios.put(
          `https://shop-backend-seven-rho.vercel.app/dashboard/${productId}`,
          submitData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );
      } else {
        // Create new product
        response = await axios.post(
          "https://shop-backend-seven-rho.vercel.app/products",
          submitData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );
      }

      console.log("Product saved successfully:", response.data);
      onSave();
    } catch (error) {
      console.error("Error saving product:", error);
      const errorMessage =
        error.response?.data?.message ||
        "Error saving product. Please try again.";
      setErrors((prev) => ({ ...prev, submit: errorMessage }));
      alert(errorMessage);
    }
    setLoading(false);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{product ? "Edit Product" : "Add New Product"}</h2>
          <button
            type="button"
            className="close-btn"
            onClick={onCancel}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {errors.submit && (
          <div className="error-message full-width">{errors.submit}</div>
        )}

        <form onSubmit={handleSubmit} className="product-form">
          <div className="form-group">
            <label htmlFor="name">Product Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Enter product name"
              className={errors.name ? "error" : ""}
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              required
              placeholder="Enter product description"
              className={errors.description ? "error" : ""}
            />
            {errors.description && (
              <span className="field-error">{errors.description}</span>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="price">Price ($) *</label>
              <input
                type="number"
                id="price"
                name="price"
                value={formData.price}
                onChange={handleChange}
                step="0.01"
                min="0"
                required
                placeholder="0.00"
                className={errors.price ? "error" : ""}
              />
              {errors.price && (
                <span className="field-error">{errors.price}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="stock">Stock *</label>
              <input
                type="number"
                id="stock"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                min="0"
                required
                placeholder="0"
                className={errors.stock ? "error" : ""}
              />
              {errors.stock && (
                <span className="field-error">{errors.stock}</span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="category">Category *</label>
            <input
              type="text"
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              placeholder="e.g., Electronics, Clothing, Food"
              className={errors.category ? "error" : ""}
            />
            {errors.category && (
              <span className="field-error">{errors.category}</span>
            )}
          </div>

          {/* ✅ IMAGE UPLOAD SECTION */}
          <div className="form-group">
            <label>Product Image</label>

            {/* File Upload */}
            <div className="file-upload-section">
              <label className="file-upload-label">
                📁 Choose Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="file-input"
                />
              </label>
              <span className="file-upload-hint">
                Max 5MB • JPEG, PNG, WebP
              </span>
            </div>

            {/* URL Input */}
            <div className="url-input-section">
              <span className="url-divider">OR</span>
              <input
                type="url"
                name="image"
                value={formData.image}
                onChange={handleUrlChange}
                placeholder="https://example.com/image.jpg"
                className="url-input"
              />
            </div>

            {errors.image && (
              <span className="field-error">{errors.image}</span>
            )}

            {/* Image Preview & Controls */}
            {previewUrl && (
              <div className="image-preview-section">
                <div className="image-preview">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    onError={() => setPreviewUrl("")}
                  />
                  <div className="preview-controls">
                    <button
                      type="button"
                      className="btn-remove-image"
                      onClick={clearImage}
                    >
                      Remove Image
                    </button>
                  </div>
                </div>
                <small className="preview-label">Image Preview</small>
              </div>
            )}

            {!previewUrl && (
              <div className="no-image-placeholder">
                <div className="placeholder-icon">🖼️</div>
                <small>No image selected</small>
              </div>
            )}
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={onCancel}
              className="btn-secondary"
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <span className="loading-spinner"></span>
                  {product ? "Updating..." : "Creating..."}
                </>
              ) : product ? (
                "Update Product"
              ) : (
                "Create Product"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductForm;
