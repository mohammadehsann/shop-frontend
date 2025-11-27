import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import CartIcon from "../Cart/CartIcon";

const Header = () => {
  const { user, logout } = useAuth();
  const { getCartItemsCount } = useCart();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
    setIsMenuOpen(false);
  };

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="header">
      <div className="container">
        <Link to="/" className="logo" onClick={closeMenu}>
          🛍️ ShopApp
        </Link>

        <nav className={`nav ${isMenuOpen ? "nav-open" : ""}`}>
          <Link to="/" className="nav-link" onClick={closeMenu}>
            Home
          </Link>

          {/* ✅ ALWAYS SHOW PRODUCTS LINK */}
          <Link to="/products" className="nav-link" onClick={closeMenu}>
            Products
          </Link>

          {/* ✅ ONLY SHOW CART ICON WHEN USER IS LOGGED IN */}
          {user && (
            <Link to="/cart" className="nav-link cart-link" onClick={closeMenu}>
              <CartIcon />
            </Link>
          )}

          {user ? (
            <>
              <Link to="/dashboard" className="nav-link" onClick={closeMenu}>
                Dashboard
              </Link>
              <button onClick={handleLogout} className="nav-link btn-logout">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link" onClick={closeMenu}>
                Login
              </Link>
              <Link
                to="/register"
                className="nav-link btn-register"
                onClick={closeMenu}
              >
                Sign Up
              </Link>
            </>
          )}
        </nav>

        <button
          className="menu-toggle"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          ☰
        </button>
      </div>
    </header>
  );
};

export default Header;
