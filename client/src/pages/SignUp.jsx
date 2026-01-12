import React, { useState } from "react";
import logo from "../assets/logo1.png";
import google from "../assets/google.jpg";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App";
import { toast } from "react-toastify";
import { ClipLoader } from "react-spinners";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";
import { auth, provider } from "../../utils/firebase";
import { signInWithPopup } from "firebase/auth";

function SignUp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSignup = async () => {
    setLoading(true);
    try {
      const result = await axios.post(
        `${serverUrl}/auth/signup`,
        { name, email, password, role },
        { withCredentials: true }
      );
      dispatch(setUserData(result.data.data));
      setLoading(false);
      navigate("/");
      toast.success("Signup successfully");
    } catch (error) {
      console.log(error);
      setLoading(false);
      toast.error(error.response.data.message);
    }
  };

  const googleSignUp = async () => {
    try {
      const response = await signInWithPopup(auth, provider);

      const result = await axios.post(
        `${serverUrl}/auth/googleauth`,
        {
          name: response.user.displayName,
          email: response.user.email,
          role,
        },
        { withCredentials: true }
      );

      dispatch(setUserData(result.data.data));
      navigate("/");
      toast.success("Signup successfully");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Google signup failed");
    }
  };

  return (
    <div className="bg-[#dddbdb] w-screen h-screen flex items-center justify-center p-4">
      <form
        onSubmit={(e) => e.preventDefault()}
        className="w-[90%] md:w-180 h-140 bg-white shadow-2xl rounded-2xl flex flex-col md:flex-row overflow-hidden"
      >
        {/* Left section */}
        <div className="w-full md:w-[50%] h-full flex flex-col items-center justify-center gap-3 p-4">
          <div className="text-center md:text-left w-[80%] mb-1">
            <h1 className="font-semibold text-black text-2xl">
              Let's get started
            </h1>
            <h2 className="text-gray-500 text-[17px]">Create your account</h2>
          </div>

          <div className="flex flex-col gap-1 w-[80%]">
            <label className="font-medium">Name</label>
            <input
              type="text"
              placeholder="Your Full Name"
              onChange={(e) => setName(e.target.value)}
              value={name}
              className="h-[38px] px-4 border border-gray-300 rounded-lg text-[14.5px] focus:ring-2 focus:ring-black outline-none"
            />
          </div>

          <div className="flex flex-col gap-1 w-[80%]">
            <label className="font-medium">Email</label>
            <input
              type="email"
              placeholder="Your Email"
              onChange={(e) => setEmail(e.target.value)}
              value={email}
              autoComplete="email"
              className="h-[38px] px-4 border border-gray-300 rounded-lg text-[14.5px] focus:ring-2 focus:ring-black outline-none"
            />
          </div>

          <div className="flex flex-col gap-1 w-[80%]">
            <label className="font-medium">Password</label>
            <input
              type="password"
              placeholder="Your Password"
              onChange={(e) => setPassword(e.target.value)}
              value={password}
              autoComplete="new-password"
              className="h-[38px] px-4 border border-gray-300 rounded-lg text-[14.5px] focus:ring-2 focus:ring-black outline-none"
            />
          </div>

          <div className="flex w-[80%] items-center justify-between mt-1">
            <span
              onClick={() => setRole("student")}
              className={`w-[48%] text-center px-3 py-2 rounded-lg cursor-pointer  text-[14px] transition-all duration-200 border-2 ${
                role === "student"
                  ? "border-black bg-gray-100 shadow-sm"
                  : "border-gray-300 hover:border-black hover:bg-gray-50"
              }`}
            >
              Student
            </span>

            <span
              onClick={() => setRole("educator")}
              className={`w-[48%] text-center px-3 py-2 rounded-lg cursor-pointer text-[14px] transition-all duration-200 border-2  ${
                role === "educator"
                  ? "border-black bg-gray-100 shadow-sm"
                  : "border-gray-300 hover:border-black hover:bg-gray-50"
              }
    `}
            >
              Educator
            </span>
          </div>

          <button
            onClick={handleSignup}
            disabled={loading}
            className="w-[80%] h-10 bg-black text-white cursor-pointer rounded-lg font-medium text-[15px] hover:bg-gray-900 hover:scale-[1.01] transition-all duration-200 shadow-md"
          >
            {loading ? <ClipLoader size={30} color="white" /> : "Sign Up"}
          </button>

          <div className="w-[80%] flex items-center gap-2">
            <div className="grow h-px bg-gray-300"></div>
            <span className="text-gray-500 text-[14px]">Or continue</span>
            <div className="grow h-px bg-gray-300"></div>
          </div>

          {/* Google Button */}
          <div
            onClick={googleSignUp}
            className="w-[80%] h-10 border border-gray-300 bg-white rounded-lg flex items-center justify-center gap-2 cursor-pointer hover:bg-gray-100 hover:border-black transition-all duration-200 shadow-sm"
          >
            <img src={google} className="w-5" alt="google" />
            <span className="text-[15px] text-gray-700 font-medium">
              SignUp with Google
            </span>
          </div>
          <div className="text-[#6f6f6f]">
            Already have an account ?{" "}
            <span
              className="underline underline-offset-1 text-black  cursor-pointer"
              onClick={() => navigate("/login")}
            >
              Login
            </span>
          </div>
        </div>

        {/* Right section */}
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

export default SignUp;
