import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";

const Login: React.FC = () => {
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const toggleRememberMe = () => {
    setRememberMe(!rememberMe);
  };

  const toggleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle login logic here
    // For now, we'll just redirect to the chatbot page
    navigate("/chatbot");
  };

  return (
    <div className="login-container">
      <div className="logo-container">
        <img src="/logo.png" alt="Fozzil Logo" className="logo" />
      </div>

      <form className="login-form" onSubmit={handleSubmit}>
        <h1 className="welcome-heading">Welcome Back!</h1>
        <div className="input-group">
          <input
            type="email"
            placeholder="Email"
            className="login-input"
            required
          />
        </div>

        <div className="input-group">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            className="login-input"
            required
          />
        </div>

        <div className="show-password-container">
          <div className="toggle-container" onClick={toggleShowPassword}>
            <div className={`toggle ${showPassword ? "active" : ""}`}>
              <div className="toggle-handle"></div>
            </div>
            <span className="toggle-label">Show Password</span>
          </div>
        </div>

        <div className="login-options">
          <div className="toggle-container" onClick={toggleRememberMe}>
            <div className={`toggle ${rememberMe ? "active" : ""}`}>
              <div className="toggle-handle"></div>
            </div>
            <span className="toggle-label">Remember me</span>
          </div>
          <Link to="/forgot-password" className="forgot-password">
            Forgot Password?
          </Link>
        </div>

        <button type="submit" className="login-button">
          Login
        </button>

        <div className="divider"></div>

        <button type="button" className="google-login">
          <img src="/google-icon.png" alt="Google" className="google-icon" />
          <span className="google-text">Google</span>
        </button>

        <button type="button" className="microsoft-login">
          <img
            src="/microsoft.png"
            alt="Microsoft"
            className="microsoft-icon"
          />
          <span className="microsoft-text">Microsoft</span>
        </button>

        <button type="button" className="apple-login">
          <span className="apple-text">Apple</span>
        </button>

        <div className="signup-link">
          Don't have an account? <Link to="/signup">Sign up</Link>
        </div>

        <div className="privacypolicy_tos">
          <Link
            to="https://www.fozzil.in/terms-of-use"
            target="_blank"
            rel="noopener noreferrer"
          >
            Terms of Service
          </Link>
          |{" "}
          <Link
            to="https://www.fozzil.in/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
          >
            Privacy Policy
          </Link>
        </div>
      </form>
    </div>
  );
};

export default Login;
