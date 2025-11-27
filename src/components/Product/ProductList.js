import React, { useState, useEffect } from "react";
import ProductCard from "./ProductCard";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const { user } = useAuth();

  useEffect(() => {
    fetchProducts(1);
  }, []);

  const fetchProducts = async (page = 1, limit = 3) => {
    try {
      setLoading(true);
      setError("");
      const response = await axios.get(
        `https://shop-backend-seven-rho.vercel.app/products?page=${page}&limit=${limit}`
      );

      console.log("API Response:", response.data);

      // Handle paginated response
      if (response.data.data && response.data.pagination) {
        setProducts(response.data.data);
        setPagination(response.data.pagination);
      } else {
        // Fallback if response format is different
        setProducts(response.data);
        setPagination({
          currentPage: 1,
          totalPages: 1,
          totalItems: response.data.length,
          hasNextPage: false,
          hasPrevPage: false,
        });
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      setError("Failed to load products. Please check if backend is running.");
    }
    setLoading(false);
  };

  if (loading) {
    return <div className="loading">Loading products...</div>;
  }

  if (error) {
    return (
      <div className="error-state">
        <h3>Error Loading Products</h3>
        <p>{error}</p>
        <button onClick={() => fetchProducts(1)} className="btn-primary">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="product-list">
      <div className="products-header">
        <h2>All Products ({pagination.totalItems || products.length})</h2>
        <p>
          Showing {products.length} of {pagination.totalItems} products
          {pagination.totalPages > 1 &&
            ` - Page ${pagination.currentPage} of ${pagination.totalPages}`}
        </p>
      </div>

      <div className="products-grid">
        {products.map((product) => (
          <ProductCard
            key={product._id}
            product={product}
            onUpdate={() => fetchProducts(pagination.currentPage)}
            currentUserId={user?._id}
          />
        ))}
      </div>

      {/* Pagination Controls */}
      {pagination.totalPages > 1 && (
        <div
          className="pagination-controls"
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "20px",
            marginTop: "30px",
            padding: "20px",
          }}
        >
          <button
            disabled={!pagination.hasPrevPage}
            onClick={() => fetchProducts(pagination.currentPage - 1)}
            className="btn-secondary"
            style={{
              padding: "10px 20px",
              backgroundColor: pagination.hasPrevPage ? "#007bff" : "#ccc",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: pagination.hasPrevPage ? "pointer" : "not-allowed",
            }}
          >
            ← Previous
          </button>

          <div
            className="page-numbers"
            style={{ display: "flex", gap: "10px" }}
          >
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(
              (pageNum) => (
                <button
                  key={pageNum}
                  onClick={() => fetchProducts(pageNum)}
                  style={{
                    padding: "8px 12px",
                    backgroundColor:
                      pageNum === pagination.currentPage ? "#007bff" : "white",
                    color:
                      pageNum === pagination.currentPage ? "white" : "#007bff",
                    border: "1px solid #007bff",
                    borderRadius: "5px",
                    cursor: "pointer",
                  }}
                >
                  {pageNum}
                </button>
              )
            )}
          </div>

          <button
            disabled={!pagination.hasNextPage}
            onClick={() => fetchProducts(pagination.currentPage + 1)}
            className="btn-secondary"
            style={{
              padding: "10px 20px",
              backgroundColor: pagination.hasNextPage ? "#007bff" : "#ccc",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: pagination.hasNextPage ? "pointer" : "not-allowed",
            }}
          >
            Next →
          </button>
        </div>
      )}

      {products.length === 0 && (
        <div className="empty-state">
          <h3>No products found</h3>
          <p>Be the first to add a product!</p>
        </div>
      )}
    </div>
  );
};

export default ProductList;
