import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import SignUp from "./pages/SignUp";
import Login from "./pages/Login";
import { ToastContainer } from "react-toastify";
import getAllReviews from "./hooks/getAllReviews";
import Profile from "./pages/Profile";
import { useSelector } from "react-redux";
import AllCourses from "./pages/AllCourses";
import ForgetPassword from "./pages/ForgetPassword";
import EditProfile from "./pages/EditProfile";
import Dashboard from "./pages/Educator/Dashboard";
import Courses from "./pages/Educator/Courses";
import CreateCourses from "./pages/Educator/CreateCourses";
import getCreatorCourse from "./hooks/getCreatorCourse";
import EditCourses from "./pages/Educator/EditCourses";
import getPublishedCourse from "./hooks/getPublishedCourse";
import About from "./pages/About";
import Contact from "./pages/Contact";
import getAllUsers from "./hooks/getAllUsers";
import getAllCourses from "./hooks/getAllCourses";
import CreateLecture from "./pages/Educator/CreateLecture";
import EditLecture from "./pages/Educator/EditLecture";
import ViewCourse from "./pages/ViewCourse";
import ScrollToTop from "./components/ScrollToTop";
import ViewLectures from "./pages/ViewLectures";
import MyEnrolledCourses from "./pages/MyEnrolledCourses";
import SearchWithAi from "./pages/SearchWithAi";
import { setUserData } from "./redux/userSlice";
import { useEffect } from "react";
import axios from "axios";
import AllEducators from "./pages/Educator/AllEducators";
import Layout from "./components/Layout";
import { useDispatch } from "react-redux";
import TotalStudent from "./pages/Educator/TotalStudent";
import CreateTest from "./pages/Educator/CreateTest";
import TestPlayer from "./pages/Test/TestPlayer";
import ResultPage from "./pages/Test/TestResult";
import TestDetails from "./pages/Test/TestDetails";
import GenerateTestAI from "./pages/Test/GenerateTestAi";
import EditTest from "./pages/Educator/EditTest";
import StudentDashboard from "./pages/StudentDashboard";
import useContentProtection from "./hooks/useContentProtection";
import getTest from "./hooks/getTest";
import getProgress from "./hooks/getProgress";
import GlobalAIChat from "./pages/ChatBoat/GlobalAIChat";
import AdminLogin from "./pages/Admin/AdminLogin";
import AdminLayout from "./pages/Admin/AdminLayout";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import Students from "./pages/Admin/Students";
import Educators from "./pages/Admin/Educators";
import CoursesPage from "./pages/Admin/CoursesPage";
import Analytics from "./pages/Admin/Analytics";

export const serverUrl = "http://localhost:5500/api/v1";
function App() {
  const dispatch = useDispatch();
  const location = useLocation();

useEffect(() => {
  const isAdminRoute = location.pathname.startsWith("/admin");
  const publicRoutes = ["/login", "/signup", "/admin/login"];

  if (isAdminRoute || publicRoutes.includes(location.pathname)) {
    return;
  }

  axios
    .get(`${serverUrl}/auth/me`, { withCredentials: true })
    .then((res) => dispatch(setUserData(res.data.data.user)))
    .catch(() => {
      dispatch(setUserData(null));
    });

}, [location.pathname]);

  getAllReviews();
  getAllUsers();
  getCreatorCourse();
  //getTest();
  //getProgress();
  getAllCourses();
  getPublishedCourse();
  //useContentProtection();

  ScrollToTop();

  const { userData } = useSelector((state) => state.user);
  return (
    <>
      <ToastContainer />
      <Routes>
        <Route
          path="/signup"
          element={!userData ? <SignUp /> : <Navigate to={"/"} />}
        />
        <Route path="/forget" element={<ForgetPassword />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="students" element={<Students />} />
          <Route path="educators" element={<Educators />} />
          <Route path="courses" element={<CoursesPage />} />
          <Route path="analytics" element={<Analytics />} />
        </Route>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />

          <Route
            path="/profile/:userId"
            element={userData ? <Profile /> : <Navigate to={"/signup"} />}
          />
          <Route
            path="/profile"
            element={userData ? <Profile /> : <Navigate to={"/signup"} />}
          />

          <Route
            path="/editprofile/:userId"
            element={userData ? <EditProfile /> : <Navigate to={"/signup"} />}
          />
          <Route
            path="/allcourses"
            element={userData ? <AllCourses /> : <Navigate to={"/signup"} />}
          />
          <Route
            path="/alleducators"
            element={userData ? <AllEducators /> : <Navigate to={"/signup"} />}
          />
          <Route
            path="/allenrolledstudents"
            element={userData ? <TotalStudent /> : <Navigate to={"/signup"} />}
          />
          <Route
            path="/dashboard/:userId"
            element={
              userData?.role === "educator" ? (
                <Dashboard />
              ) : (
                <Navigate to={"/signup"} />
              )
            }
          />
          <Route
            path="/student-dashboard/:userId"
            element={
              userData?.role === "student" ? (
                <StudentDashboard />
              ) : (
                <Navigate to={"/signup"} />
              )
            }
          />
          <Route
            path="/courses"
            element={
              userData?.role === "educator" ? (
                <Courses />
              ) : (
                <Navigate to={"/signup"} />
              )
            }
          />
          <Route
            path="/createcourses"
            element={
              userData?.role === "educator" ? (
                <CreateCourses />
              ) : (
                <Navigate to={"/signup"} />
              )
            }
          />
          <Route
            path="/editcourse/:courseId"
            element={
              userData?.role === "educator" ? (
                <EditCourses />
              ) : (
                <Navigate to={"/signup"} />
              )
            }
          />
          <Route
            path="/createlecture/:courseId"
            element={
              userData?.role === "educator" ? (
                <CreateLecture />
              ) : (
                <Navigate to={"/signup"} />
              )
            }
          />
          <Route
            path="/editlecture/:courseId/:lectureId"
            element={
              userData?.role === "educator" ? (
                <EditLecture />
              ) : (
                <Navigate to={"/signup"} />
              )
            }
          />
          <Route
            path="/viewcourse/:courseId"
            element={userData ? <ViewCourse /> : <Navigate to={"/signup"} />}
          />
          <Route
            path="/viewlectures/:courseId"
            element={userData ? <ViewLectures /> : <Navigate to={"/signup"} />}
          />
          <Route
            path="/mycourses"
            element={
              userData ? <MyEnrolledCourses /> : <Navigate to={"/signup"} />
            }
          />
          <Route
            path="/test/create"
            element={userData ? <CreateTest /> : <Navigate to={"/signup"} />}
          />
          <Route
            path="/test/:testId"
            element={userData ? <TestDetails /> : <Navigate to="/signup" />}
          />

          <Route
            path="/test/:testId/play"
            element={userData ? <TestPlayer /> : <Navigate to="/signup" />}
          />

          <Route
            path="/result/:attemptId"
            element={userData ? <ResultPage /> : <Navigate to="/signup" />}
          />
          <Route
            path="/test/edit/:testId"
            element={
              userData?.role === "educator" ? (
                <EditTest />
              ) : (
                <Navigate to="/signup" />
              )
            }
          />
          <Route
            path="/test/ai"
            element={
              userData?.role === "educator" ? (
                <GenerateTestAI />
              ) : (
                <Navigate to="/signup" />
              )
            }
          />
          <Route
            path="/search"
            element={userData ? <SearchWithAi /> : <Navigate to={"/signup"} />}
          />
        </Route>
      </Routes>
      <GlobalAIChat location={location} />
    </>
  );
}

export default App;
