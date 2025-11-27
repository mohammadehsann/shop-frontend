import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-background">
          <div className="hero-overlay"></div>
        </div>
        <div className="hero-content">
          <div className="hero-text">
            <h1 className="hero-title">
              Welcome to <span className="brand-gradient">ShopApp</span>
            </h1>
            <p className="hero-subtitle">
              Discover the ultimate e-commerce solution. Manage products, engage
              customers, and grow your business with our powerful and intuitive
              platform.
            </p>
            <div className="hero-buttons">
              {user ? (
                <>
                  <Link to="/products" className="btn btn-primary btn-large">
                    Browse Products
                  </Link>
                  <Link to="/dashboard" className="btn btn-secondary btn-large">
                    🚀 Go to Dashboard
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary btn-large">
                    Get Started Free
                  </Link>
                  <Link to="/products" className="btn btn-secondary btn-large">
                    Browse Products
                  </Link>
                  <Link to="/login" className="btn btn-outline btn-large">
                    Sign In
                  </Link>
                </>
              )}
            </div>
            <div className="hero-stats">
              <div className="stat">
                <span className="stat-number">500+</span>
                <span className="stat-label">Active Stores</span>
              </div>
              <div className="stat">
                <span className="stat-number">10K+</span>
                <span className="stat-label">Products</span>
              </div>
              <div className="stat">
                <span className="stat-number">99%</span>
                <span className="stat-label">Satisfaction</span>
              </div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="floating-card card-1">
              <div className="card-content">
                <div className="product-demo">
                  <div className="product-image"></div>
                  <div className="product-info">
                    <h4>Wireless Headphones</h4>
                    <p>$199.99</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="floating-card card-2">
              <div className="card-content">
                <div className="product-demo">
                  <div className="product-image"></div>
                  <div className="product-info">
                    <h4>Smart Watch</h4>
                    <p>$299.99</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2>Why Choose ShopApp?</h2>
            <p>Everything you need to build and grow your online store</p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🛒</div>
              <h3>Easy Product Management</h3>
              <p>
                Add, edit, and organize your products with our intuitive
                dashboard. Bulk operations and smart categorization make
                management effortless.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📱</div>
              <h3>Mobile-First Design</h3>
              <p>
                Your store looks amazing on any device. Our responsive design
                ensures perfect shopping experience on desktop, tablet, and
                mobile.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Lightning Fast</h3>
              <p>
                Built with modern React technology for blazing fast performance.
                Your customers will love the smooth, responsive interface.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>Secure & Reliable</h3>
              <p>
                Enterprise-grade security with encrypted data and secure
                authentication. Your business data is always protected.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🎨</div>
              <h3>Beautiful UI</h3>
              <p>
                Modern, clean design that converts visitors into customers.
                Customizable themes to match your brand identity.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Analytics Ready</h3>
              <p>
                Track your store performance with built-in analytics. Make
                data-driven decisions to grow your business.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Start Your Online Store?</h2>
            <p>
              Join thousands of successful merchants who trust ShopApp for their
              e-commerce needs.
            </p>
            {!user && (
              <div className="cta-buttons">
                <Link to="/register" className="btn btn-primary btn-large">
                  Start Free Trial
                </Link>
                <Link to="/login" className="btn btn-outline btn-large">
                  View Demo
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
