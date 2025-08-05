import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Signup.css";

const Signup = () => {
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle signup logic here
    // Navigate to OTP page with phone number
    navigate("/verifyotp", { state: { phoneNumber } });
  };

  return (
    <div className="signup-container">
      <div className="logo-container">
        <img src="/logo.png" alt="Fozzil Logo" className="logo" />
      </div>
      <form className="signup-form" onSubmit={handleSubmit}>
        <h1 className="welcome-heading">Welcome!</h1>
        <h1 className="form-title">Create an Account</h1>
        <div className="form-container">
          <div className="name-row">
            <div className="input-group">
              <input
                type="text"
                id="firstName"
                className="signup-input"
                placeholder="Enter your first name"
                required
              />
            </div>

            <div className="input-group">
              <input
                type="text"
                id="lastName"
                className="signup-input"
                placeholder="Enter your last name"
                required
              />
            </div>
          </div>

          <div className="contact-row">
            <div className="input-group">
              <input
                type="email"
                id="email"
                className="signup-input"
                placeholder="Enter your email address"
                required
              />
            </div>
            <div className="input-group">
              <input
                type="tel"
                id="phone"
                className="signup-input"
                placeholder="Enter your phone number"
                pattern="[0-9]{10}"
                maxLength={10}
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="dob-row">
            <div className="input-group">
              <input type="date" id="dob" className="signup-input" required />
            </div>
          </div>

          <div className="password-row">
            <div className="input-group">
              <input
                type="password"
                id="password"
                className="signup-input"
                placeholder="Create a password"
                required
              />
            </div>
            <div className="input-group">
              <input
                type="password"
                id="confirmPassword"
                className="signup-input"
                placeholder="Confirm your password"
                required
              />
            </div>
          </div>

          <div className="options-container">
            <div className="checkbox-container">
              <input
                type="checkbox"
                id="rememberMe"
                className="checkbox-input"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <label htmlFor="rememberMe" className="checkbox-label">
                Remember Me
              </label>
            </div>
            <div className="checkbox-container">
              <input
                type="checkbox"
                id="agreeToTerms"
                className="checkbox-input"
                checked={agreeToTerms}
                onChange={(e) => setAgreeToTerms(e.target.checked)}
                required
              />
              <label htmlFor="agreeToTerms" className="checkbox-label">
                I agree to the{" "}
                <a
                  href="https://fozzil.in/terms-of-use"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="terms-link"
                >
                  Terms of Service
                </a>{" "}
                and{" "}
                <a
                  href="https://fozzil.in/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="terms-link"
                >
                  Privacy Policy
                </a>
              </label>
            </div>
          </div>

          <div className="buttons-row">
            <button type="submit" className="create-account-button">
              Create Account
            </button>

            <div className="divider"></div>

            <button type="button" className="google-signup">
              <img
                src="/google-icon.png"
                alt="Google Icon"
                className="google-icon"
              />
              <span className="google-text">Google</span>
            </button>

            <button type="button" className="google-signup">
              <img
                src="/microsoft.png"
                alt="Microsoft Icon"
                className="google-icon"
              />
              <span className="google-text">Microsoft</span>
            </button>

            <button type="button" className="apple-signup">
              <span className="google-text">Apple</span>
            </button>
          </div>

          <div className="login-link">
            Already have an account?{" "}
            <Link to="/" className="terms-link">
              Log in
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Signup;
