import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App";
import { toast } from "react-toastify";
import { ClipLoader } from "react-spinners";

function ForgetPassword() {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [conPassword, setConPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // for step 1
  const sendOtp = async () => {
    if (!email) {
      toast.error("Email is required");
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${serverUrl}/auth/sendotp`,
        { email },
        { withCredentials: true }
      );
      setStep(2);
      toast.success("OTP sent successfully");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  // for step 2
  const verifyOtp = async () => {
    if (otp.length !== 4) {
      toast.error("OTP must be 4 digits");
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${serverUrl}/auth/verifyotp`,
        { email, otp },
        { withCredentials: true }
      );
      setStep(3);
      toast.success("OTP verified successfully");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  // for step 3
  const resetPassword = async () => {
    if (newPassword !== conPassword) {
      toast.error("Password is not matched");
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${serverUrl}/auth/resetpassword`,
        { email, password: newPassword },
        { withCredentials: true }
      );
      toast.success("Password reset successfully");
      navigate("/login");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Password reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      {/* step 1 */}
      {step == 1 && (
        <div className="bg-white shadow-md rounded-xl p-8 max-w-md w-full">
          <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
            Forget Your Password
          </h2>
          <form
            onSubmit={(e) => e.preventDefault()}
            action=""
            className="space-y-4"
          >
            {" "}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                Enter your email address
              </label>
              <input
                className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="your@example.com"
                id="id"
                onChange={(e) => setEmail(e.target.value)}
                value={email}
                type="text"
                required
              />
            </div>
            <button
              onClick={sendOtp}
              className="w-full bg-black hover:bg-[#4b4b4b] text-white py-2 px-4 rounded-md font-medium cursor-pointer"
              disabled={loading}
            >
              {loading ? <ClipLoader size={30} color="white" /> : " Send OTP"}
            </button>
          </form>
          <div
            onClick={() => navigate("/login")}
            className="text-sm text-center mt-4 hover:text-blue-500 hover:underline cursor-pointer"
          >
            Back to login
          </div>
        </div>
      )}
      {/* step 2 */}
      {step == 2 && (
        <div className="bg-white shadow-md rounded-xl p-8 max-w-md w-full">
          <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
            Enter OTP
          </h2>
          <form
            action=""
            className="space-y-4"
            onSubmit={(e) => e.preventDefault()}
          >
            {" "}
            <div>
              <label
                htmlFor="otp"
                className="block text-sm font-medium text-gray-700"
              >
                Enter the 4-digit code sent to your email
              </label>
              <input
                className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="* * * *"
                onChange={(e) => setOtp(e.target.value)}
                value={otp}
                id="otp"
                type="text"
                required
              />
            </div>
            <button
              onClick={verifyOtp}
              disabled={loading}
              className="w-full bg-black hover:bg-[#4b4b4b] text-white py-2 px-4 rounded-md font-medium cursor-pointer"
            >
              {loading ? <ClipLoader size={30} color="white" /> : " Verify OTP"}
            </button>
          </form>
          <div
            onClick={() => navigate("/login")}
            className="text-sm text-center mt-4 hover:text-blue-500 hover:underline cursor-pointer"
          >
            Back to login
          </div>
        </div>
      )}
      {/* step 3 */}
      {step == 3 && (
        <div className="bg-white shadow-md rounded-xl p-8 max-w-md w-full">
          <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
            Reset Your Password
          </h2>
          <p className="text-sm text-gray-500 text-center mb-6">
            Enter a new password below to regain access to your account
          </p>
          <form
            action=""
            className="space-y-4"
            onSubmit={(e) => e.preventDefault()}
          >
            {" "}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700"
              >
                New password
              </label>
              <input
                className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="***********"
                onChange={(e) => setNewPassword(e.target.value)}
                value={newPassword}
                id="password"
                type="password"
                required
              />
            </div>
            <div>
              <label
                htmlFor="conpassword"
                className="block text-sm font-medium text-gray-700"
              >
                Confirm password
              </label>
              <input
                className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="***********"
                onChange={(e) => setConPassword(e.target.value)}
                value={conPassword}
                id="conpassword"
                type="password"
                required
              />
            </div>
            <button
              onClick={resetPassword}
              className="w-full bg-black hover:bg-[#4b4b4b] text-white py-2 px-4 rounded-md font-medium cursor-pointer"
              disabled={loading}
            >
              {loading ? (
                <ClipLoader size={30} color="white" />
              ) : (
                "Reset Password"
              )}
            </button>
          </form>
          <div
            onClick={() => navigate("/login")}
            className="text-sm text-center mt-4 hover:text-blue-500 hover:underline cursor-pointer"
          >
            Back to login
          </div>
        </div>
      )}
    </div>
  );
}

export default ForgetPassword;
