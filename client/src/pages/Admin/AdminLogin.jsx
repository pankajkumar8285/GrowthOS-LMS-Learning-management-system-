import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff, FiAlertCircle } from "react-icons/fi";
import { ClipLoader } from "react-spinners";
import { serverUrl } from "../../App";
import logo from "../../assets/logo1.png";

export default function AdminLogin() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();

  
const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError("");

  try {
    const { data } = await axios.post(
      `${serverUrl}/admin/login`,
      form,
      { withCredentials: true }
    );

    localStorage.setItem(
      "adminData",
      JSON.stringify(data.admin)
    );

    navigate("/admin/dashboard");

  } catch (err) {
    setError(
      err?.response?.data?.message ||
      "Login failed. Please try again."
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="bg-[#dddbdb] w-screen h-screen flex items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="w-[90%] md:w-180 h-140 bg-white shadow-xl rounded-2xl flex overflow-hidden"
      >
        <div className="md:w-[50%] w-full h-full flex flex-col items-center justify-center gap-3 px-4">
          <div className="text-center mb-1">
            <h1 className="font-semibold text-black text-2xl">Admin Portal</h1>
            <h2 className="text-[#999797] text-[16px]">
              Restricted access · Authorized only
            </h2>
          </div>

          {error && (
            <div className="w-[80%] flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded">
              <FiAlertCircle className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col gap-1 w-[80%]">
            <label htmlFor="email" className="font-semibold text-[15px]">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              placeholder="admin@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full h-[38px] rounded border border-[#dcdcdc] text-[15px] px-3 focus:outline-none focus:border-black transition"
            />
          </div>

          <div className="flex flex-col gap-1 w-[80%]">
            <label htmlFor="password" className="font-semibold text-[15px]">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPass ? "text" : "password"}
                required
                placeholder="Your password"
                autoComplete="current-password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full h-[38px] rounded border border-[#dcdcdc] text-[15px] pl-3 pr-10 focus:outline-none focus:border-black transition"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-black cursor-pointer"
              >
                {showPass ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-[80%] h-10 bg-black text-white cursor-pointer rounded-md flex items-center justify-center text-[15px] font-medium hover:bg-[#333] disabled:opacity-60 disabled:cursor-not-allowed transition"
          >
            {loading ? <ClipLoader size={30} color="white" /> : "Sign In"}
          </button>

          <span
            onClick={() => navigate("/login")}
            className="text-sm text-blue-600 cursor-pointer hover:underline"
          >
            Student Login
          </span>

          <p className="text-[11px] text-[#999797] tracking-wide mt-2 text-center px-4">
            ADMIN ACCESS ONLY · UNAUTHORIZED USE PROHIBITED
          </p>
        </div>

        <div className="w-[50%] h-full bg-black md:flex hidden items-center justify-center">
          <img
            src={logo}
            alt="Logo"
            onClick={() => navigate("/")}
            className="w-50 brightness-150 drop-shadow-xl cursor-pointer"
          />
        </div>
      </form>
    </div>
  );
}