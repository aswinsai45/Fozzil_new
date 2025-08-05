import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./OTPPage.css";

const OTPPage = () => {
  const [otp, setOtp] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  // Get phone number from navigation state
  const phoneNumber = location.state?.phoneNumber || "";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle OTP verification logic here
    // For now, redirect to chatbot page
    navigate("/chatbot");
  };

  const handleResendOTP = () => {
    // Handle resend OTP logic here
    console.log("Resending OTP to:", phoneNumber);
    // You can add actual OTP resend logic here
  };

  return (
    <div className="otp-container">
      <div className="logo-container">
        <img src="/logo.png" alt="Fozzil Logo" className="logo" />
      </div>

      <div className="otp-form">
        <h1 className="otp-heading">Verify Your Phone Number</h1>

        <div className="phone-display">
          We've sent a verification code to:
          <span className="phone-number">{phoneNumber}</span>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="otp-input-container">
            <input
              type="text"
              id="otp"
              className="otp-input"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              maxLength={6}
              pattern="[0-9]{6}"
              required
            />
            <button
              type="button"
              className="resend-button"
              onClick={handleResendOTP}
            >
              Resend OTP
            </button>
          </div>

          <button type="submit" className="verify-button">
            Verify & Continue
          </button>
        </form>
      </div>
    </div>
  );
};

export default OTPPage;
