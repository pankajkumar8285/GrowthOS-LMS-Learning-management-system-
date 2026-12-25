import { useEffect, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  Link,
} from "react-router-dom";

import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { ToastContainer } from "react-toastify";
import { FaArrowUp } from "react-icons/fa6";

import { setUserData } from "./redux/userSlice";

import SEO from "./components/SEO";
import ProtectedRoute from "./components/ProtectedRoute";
import ScrollToTop from "./components/ScrollToTop";
import Layout from "./components/Layout";
import AdminLayout from "./components/AdminLayout";
import GlobalAIChat from "./pages/ChatBoat/GlobalAIChat";

// Public Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import SignUp from "./pages/SignUp";
import Login from "./pages/Login";
import ForgetPassword from "./pages/ForgetPassword";

// User Pages
import Profile from "./pages/User/Profile";
import EditProfile from "./pages/User/EditProfile";
import AllCourses from "./pages/User/AllCourses";
import AllEducators from "./pages/Educator/AllEducators";
import TotalStudent from "./pages/Educator/TotalStudent";
import ViewCourse from "./pages/User/ViewCourse";
import ViewLectures from "./pages/User/ViewLectures";
import MyEnrolledCourses from "./pages/User/MyEnrolledCourses";
import SearchWithAi from "./pages/User/SearchWithAi";

// Educator Pages
import Dashboard from "./pages/Educator/Dashboard/Dashboard";
import Courses from "./pages/Educator/Courses";
import CreateCourses from "./pages/Educator/CreateCourses";
import EditCourses from "./pages/Educator/EditCourses";
import CreateLecture from "./pages/Educator/CreateLecture";
import EditLecture from "./pages/Educator/EditLecture";
import CreateTest from "./pages/Educator/CreateTest";
import EditTest from "./pages/Educator/EditTest";
import GenerateTestAI from "./pages/Test/GenerateTestAI";

// Student Pages
import StudentDashboard from "./pages/Student/StudentDashboard";

// Test Pages
import TestPlayer from "./pages/Test/TestPlayer";
import ResultPage from "./pages/Test/TestResult";
import TestDetails from "./pages/Test/TestDetails";

// Admin Pages
import AdminLogin from "./pages/Admin/AdminLogin";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import Students from "./pages/Admin/Students";
import Educators from "./pages/Admin/Educators";
import CoursesPage from "./pages/Admin/CoursesPage";
import Analytics from "./pages/Admin/Analytics";

// Custom Hooks
import useAllReviews from "./hooks/getAllReviews";
import useAllUsers from "./hooks/getAllUsers";
import useCreatorCourse from "./hooks/getCreatorCourse";
import useAllCourses from "./hooks/getAllCourses";
import usePublishedCourse from "./hooks/getPublishedCourse";

export const serverUrl = (
  import.meta.env.VITE_API_URL || ""
).replace(/\/+$/, "");

// Public page SEO configuration
const PUBLIC_SEO = {
  "/": {
    title: "Online Courses, Skill Development & Career Growth",
    description:
      "Explore online courses, develop practical skills and accelerate your career with Skill OS.",
  },

  "/about": {
    title: "About Us",
    description:
      "Discover Skill OS, our mission and our approach to online education, practical learning and career development.",
  },

  "/contact": {
    title: "Contact Us",
    description:
      "Contact the Skill OS team for course information, learning support and educational enquiries.",
  },

  "/allcourses": {
    title: "Explore Online Courses",
    description:
      "Discover online courses on Skill OS and develop practical skills to advance your career.",
  },


};

const PRIVATE_TITLES = {
  "/login": "Login",
  "/signup": "Create Account",
  "/forget": "Reset Password",
  "/admin/login": "Admin Login",
  "/admin/dashboard": "Admin Dashboard",
  "/mycourses": "My Enrolled Courses",
  "/search": "AI Course Search",
  "/profile": "My Profile",
  "/courses": "Manage Courses",
  "/createcourses": "Create Course",
  "/test/create": "Create Test",
  "/test/ai": "AI Test Generator",
};

// Default route-level SEO
function RouteSEO() {
  const { pathname } = useLocation();

  const path = pathname.replace(/\/+$/, "") || "/";
  const publicPage = PUBLIC_SEO[path];

  // ViewCourse manages its own dynamic SEO
  if (/^\/viewcourse\/[^/]+$/.test(path)) {
    return null;
  }

  if (publicPage) {
    return (
      <SEO
        title={publicPage.title}
        description={publicPage.description}
        canonical={path}
      />
    );
  }

  return (
    <SEO
      title={PRIVATE_TITLES[path] || "Skill OS"}
      canonical={path}
      noIndex
    />
  );
}

// 404 Page
function NotFound() {
  return (
    <>
      <SEO
        title="Page Not Found"
        description="The requested page could not be found."
        noIndex
      />

      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <h1 className="text-6xl font-bold">404</h1>

        <p className="text-gray-500">
          Page not found!
        </p>

        <Link
          to="/"
          className="rounded-lg bg-blue-600 px-5 py-2 text-white"
        >
          Go Home
        </Link>
      </div>
    </>
  );
}

function App() {
  const dispatch = useDispatch();
  const location = useLocation();

  const { userData } = useSelector((state) => state.user);

  const [authLoading, setAuthLoading] = useState(true);
  const [showTop, setShowTop] = useState(false);

  const isAdminRoute =
    location.pathname === "/admin" ||
    location.pathname.startsWith("/admin/");

  // Authentication check
  useEffect(() => {
    const controller = new AbortController();

    let isMounted = true;

    const checkAuth = async () => {
      if (isAdminRoute) {
        setAuthLoading(false);
        return;
      }

      setAuthLoading(true);

      try {
        const response = await axios.get(
          `${serverUrl}/auth/me`,
          {
            withCredentials: true,
            signal: controller.signal,
            timeout: 15000,
          }
        );

        if (isMounted) {
          dispatch(
            setUserData(response.data.data.user)
          );
        }
      } catch (error) {
        if (
          axios.isCancel(error) ||
          controller.signal.aborted
        ) {
          return;
        }

        if (isMounted) {
          if (error.response?.status === 401) {
            dispatch(setUserData(null));
          } else {
            console.error(
              "Authentication check failed:",
              error
            );
          }
        }
      } finally {
        if (isMounted) {
          setAuthLoading(false);
        }
      }
    };

    checkAuth();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [dispatch, isAdminRoute]);

  // Global data hooks
  useAllReviews();
  useAllCourses();
  usePublishedCourse();
  useAllUsers(authLoading, userData);
  useCreatorCourse(authLoading, userData);

  // Scroll to top button
  useEffect(() => {
    const handleScroll = () => {
      setShowTop(window.scrollY > 600);
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    handleScroll();

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll
      );
    };
  }, []);

  return (
    <>
      <RouteSEO />

      <ToastContainer position="top-right" />

      <ScrollToTop />

      <Routes>
        {/* Authentication Routes */}

        <Route
          path="/signup"
          element={
            !authLoading && userData ? (
              <Navigate to="/" replace />
            ) : (
              <SignUp />
            )
          }
        />

        <Route path="/login" element={<Login />} />

        <Route
          path="/forget"
          element={<ForgetPassword />}
        />

        {/* Admin Routes */}

        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        <Route path="/admin" element={<AdminLayout />}>
          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route
            path="dashboard"
            element={<AdminDashboard />}
          />

          <Route path="students" element={<Students />} />

          <Route path="educators" element={<Educators />} />

          <Route path="courses" element={<CoursesPage />} />

          <Route path="analytics" element={<Analytics />} />
        </Route>

        <Route element={<Layout />}>
          {/* Public SEO-Friendly Routes */}

          <Route path="/" element={<Home />} />

          <Route path="/about" element={<About />} />

          <Route path="/contact" element={<Contact />} />

          <Route
            path="/allcourses"
            element={<AllCourses />}
          />



          <Route
            path="/viewcourse/:courseId"
            element={<ViewCourse />}
          />

          {/* Authenticated User Routes */}

          <Route
            element={
              <ProtectedRoute
                userData={userData}
                isLoading={authLoading}
              />
            }
          >
            <Route path="/alleducators" element={<AllEducators />} />
            <Route
              path="/profile/:userId"
              element={<Profile />}
            />

            <Route
              path="/profile"
              element={<Profile />}
            />

            <Route
              path="/editprofile/:userId"
              element={<EditProfile />}
            />

            <Route
              path="/viewlectures/:courseId"
              element={<ViewLectures />}
            />

            <Route
              path="/mycourses"
              element={<MyEnrolledCourses />}
            />

            <Route
              path="/test/:testId"
              element={<TestDetails />}
            />

            <Route
              path="/test/:testId/play"
              element={<TestPlayer />}
            />

            <Route
              path="/result/:attemptId"
              element={<ResultPage />}
            />

            <Route
              path="/search"
              element={<SearchWithAi />}
            />
          </Route>

          {/* Educator Routes */}

          <Route
            element={
              <ProtectedRoute
                userData={userData}
                isLoading={authLoading}
                allowedRoles={["educator"]}
              />
            }
          >
            <Route
              path="/dashboard/:userId"
              element={<Dashboard />}
            />

            <Route
              path="/allenrolledstudents"
              element={<TotalStudent />}
            />

            <Route
              path="/courses"
              element={<Courses />}
            />

            <Route
              path="/createcourses"
              element={<CreateCourses />}
            />

            <Route
              path="/editcourse/:courseId"
              element={<EditCourses />}
            />

            <Route
              path="/createlecture/:courseId"
              element={<CreateLecture />}
            />

            <Route
              path="/editlecture/:courseId/:lectureId"
              element={<EditLecture />}
            />

            <Route
              path="/test/create"
              element={<CreateTest />}
            />

            <Route
              path="/test/edit/:testId"
              element={<EditTest />}
            />

            <Route
              path="/test/ai"
              element={<GenerateTestAI />}
            />
          </Route>

          {/* Student Routes */}

          <Route
            element={
              <ProtectedRoute
                userData={userData}
                isLoading={authLoading}
                allowedRoles={["student"]}
              />
            }
          >
            <Route
              path="/student-dashboard/:userId"
              element={<StudentDashboard />}
            />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>

      <GlobalAIChat location={location} />

      {showTop && (
        <button
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: "smooth",
            })
          }
          aria-label="Scroll to top"
          className="fixed bottom-24 right-7 z-[9999] rounded-full bg-gray-700 cursor-pointer p-3 text-white shadow-lg transition-all duration-300 hover:scale-110"
        >
          <FaArrowUp size={20} />
        </button>
      )}
    </>
  );
}

export default App;