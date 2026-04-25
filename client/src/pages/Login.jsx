import React from "react";
import logo from "../assets/logo1.png";
import google from "../assets/google.jpg";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { serverUrl } from "../App";
import { toast } from "react-toastify";
import axios from "axios";
import { ClipLoader } from "react-spinners";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";


// ── Device helpers ─────────────────────────────────────────────────────────
function getDeviceType() {
  return /Mobi|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  )
    ? "mobile"
    : "desktop";
}

function getDeviceId() {
  const key = "__device_id__";
  let id = localStorage.getItem(key);
  if (!id) {
    id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    localStorage.setItem(key, id);
  }
  return id;
}

// ── Session helpers (swap localStorage → your API in production) ───────────
const SESSION_KEY = "__active_sessions__";

function getSessions() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)) || {}; }
  catch { return {}; }
}
function saveSession(deviceType, deviceId, userId) {
  const s = getSessions();
  s[deviceType] = { deviceId, userId, loginAt: new Date().toISOString() };
  localStorage.setItem(SESSION_KEY, JSON.stringify(s));
}


function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch()

 const handleSignin = async () => {
    setLoading(true);
    try {
      const result = await axios.post(
        `${serverUrl}/auth/signin`,
        { email, password },
        { withCredentials: true }
      );

      const user       = result.data.data.user;
      const deviceType = getDeviceType();   // "mobile" or "desktop"
      const deviceId   = getDeviceId();     // unique ID for this browser

      // ── 2-device check ──────────────────────────────────────────────────
      const sessions     = getSessions();
      const slotOccupant = sessions[deviceType];

      if (slotOccupant && slotOccupant.deviceId !== deviceId) {
        // Another device of the same type is already logged in
        toast.error(
          `Already logged in on another ${deviceType}. ` +
          `Please log out from that ${deviceType} first.`
        );
        setLoading(false);
        return; // stop — don't dispatch or navigate
      }

      // ── All clear: save session and proceed ─────────────────────────────
      saveSession(deviceType, deviceId, user._id);
      dispatch(setUserData(user));
      navigate("/");
      toast.success("Login successfully");

    } catch (error) {
      toast.error(error?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="bg-[#dddbdb] w-screen h-screen flex items-center justify-center">
      <form
        onSubmit={(e) => e.preventDefault()}
        className="w-[90%] md:w-180 h-140 bg-white shadow-xl rounded-2xl flex overflow-hidden"
      >
      
        <div className="md:w-[50%] w-full h-full flex flex-col items-center justify-center gap-3 px-4">
          <div className="text-center mb-1">
            <h1 className="font-semibold text-black text-2xl">Welcome back</h1>
            <h2 className="text-[#999797] text-[16px]">
              Login to your account
            </h2>
          </div>

          
          <div className="flex flex-col gap-1 w-[80%]">
            <label htmlFor="email" className="font-semibold text-[15px]">
              Email
            </label>
            <input
              id="email"
              type="email"
              placeholder="Your email"
              onChange={(e) => setEmail(e.target.value)}
              value={email}
              className="w-full h-[38px] rounded border border-[#dcdcdc] text-[15px] px-3 focus:outline-none focus:border-black transition"
            />
          </div>

          
          <div className="flex flex-col gap-1 w-[80%]">
            <label htmlFor="password" className="font-semibold text-[15px]">
              Password
            </label>
            <input
              id="password"
              type="password"
              placeholder="Your password"
              autoComplete="current-password"
              onChange={(e) => setPassword(e.target.value)}
              value={password}
              className="w-full h-[38px] rounded border border-[#dcdcdc] text-[15px] px-3 focus:outline-none focus:border-black transition"
            />
          </div>

          
          <button
            onClick={handleSignin}
            className="w-[80%] h-10 bg-black text-white cursor-pointer rounded-md flex items-center justify-center text-[15px] font-medium hover:bg-[#333] transition"
          >
            {loading ? <ClipLoader size={30} color="white" /> : "Login"}
          </button>
          <span onClick={() => navigate("/forget")} className="text-[13px] text-[#585757] hover:text-blue-500  hover:underline cursor-pointer">
            Forget password
          </span>

          
          <div className="w-[80%] flex items-center gap-2 my-1">
            <div className="grow h-px bg-[#c4c4c4]"></div>
            <span className="text-gray-600 text-sm">or</span>
            <div className="grow h-px bg-[#c4c4c4]"></div>
          </div>

          
          <div className="w-[80%] h-10 border border-black rounded-md flex items-center justify-center gap-2 cursor-pointer hover:bg-gray-100 transition">
            <img src={google} className="w-5" alt="Google" />
            <span className="text-[15px] text-gray-700">
              SignUp with Google
            </span>
          </div>
          <div className="text-[#6f6f6f]">
            Create new account ?{" "}
            <span
              className="underline underline-offset-1 text-black cursor-pointer "
              onClick={() => navigate("/signup")}
            >
              SignUp
            </span>
          </div>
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

export default Login;
