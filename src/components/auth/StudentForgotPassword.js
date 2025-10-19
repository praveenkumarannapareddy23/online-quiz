import React, { useState } from "react";
import axios from "axios";
import "./ForgotPassword.css";

const StudentForgotPassword = ({ onBack }) => {
  const [step, setStep] = useState(1); // 1: enter email, 2: enter otp, 3: reset password
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");

  // Step 1 → Send OTP
  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!email) return setMessage("Please enter your email");

    try {
      const response = await axios.post(
        "http://localhost:8081/api/auth/student/forgot-password",
        { email }
      );
      if (response.data.success) {
        setMessage("OTP sent to your email");
        setStep(2);
      } else {
        setMessage(response.data.message || "Failed to send OTP");
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to send OTP");
    }
  };

  // Step 2 → Verify OTP (mock, local)
  const handleVerifyOTP = (e) => {
    e.preventDefault();
    if (otp.length === 6) {
      setMessage("OTP verified. You can reset your password.");
      setStep(3);
    } else {
      setMessage("Please enter a valid 6-digit OTP");
    }
  };

  // Step 3 → Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword)
      return setMessage("Passwords do not match");
    if (newPassword.length < 8)
      return setMessage("Password must be at least 8 characters long");

    try {
      const response = await axios.post(
        "http://localhost:8081/api/auth/student/reset-password",
        { email, otp, newPassword }
      );
      if (response.data.success) {
        setMessage("Password reset successful! Redirecting...");
        setTimeout(() => onBack(), 2000);
      } else {
        setMessage(response.data.message || "Failed to reset password");
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to reset password");
    }
  };

  return (
    <div className="forgot-password-container">
      <div className="forgot-password-form">
        <h2>Forgot Password</h2>

        {step === 1 && (
          <form onSubmit={handleSendOTP}>
            <input
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <button type="submit">Send OTP</button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOTP}>
            <p>OTP sent to: {email}</p>
            <input
              type="text"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              maxLength="6"
              required
            />
            <button type="submit">Verify OTP</button>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleResetPassword}>
            <input
              type="password"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <button type="submit">Update Password</button>
          </form>
        )}

        {message && <p className="message">{message}</p>}

        <button className="back-btn" onClick={onBack}>
          Back to Login
        </button>
      </div>
    </div>
  );
};

export default StudentForgotPassword;
