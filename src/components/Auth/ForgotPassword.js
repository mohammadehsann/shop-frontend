import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [resetUrl, setResetUrl] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    setResetUrl("");

    try {
      const response = await axios.post(
        "https://shop-backend-seven-rho.vercel.app/auth/forgot-password",
        {
          email,
        }
      );

      setMessage(response.data.message);

      // ✅ Show reset link for development
      if (response.data.resetUrl) {
        setResetUrl(response.data.resetUrl);
      }

      setEmail("");
    } catch (err) {
      console.error("Forgot password error:", err);
      setError(err.response?.data?.message || "Something went wrong");
    }
    setLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Reset Your Password</h2>
        <p className="auth-subtitle">Enter your email to get a reset link</p>

        {error && <div className="error-message">{error}</div>}

        {message && (
          <div className="success-message">
            {message}
            {/* ✅ Development: Show reset link */}
            {resetUrl && (
              <div
                style={{
                  marginTop: "15px",
                  padding: "10px",
                  background: "#f0f8ff",
                  borderRadius: "8px",
                }}
              >
                <p style={{ margin: "0 0 8px 0", fontWeight: "bold" }}>
                  Development Mode:
                </p>
                <a
                  href={resetUrl}
                  style={{
                    color: "#667eea",
                    wordBreak: "break-all",
                    textDecoration: "underline",
                  }}
                >
                  Click here to reset password
                </a>
                <p
                  style={{
                    fontSize: "12px",
                    color: "#666",
                    margin: "8px 0 0 0",
                  }}
                >
                  (In production, this would be sent via email)
                </p>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your email"
            />
          </div>

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <div className="auth-links">
          <Link to="/login">← Back to Login</Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
