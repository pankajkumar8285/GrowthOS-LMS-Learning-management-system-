
import axios from "axios";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";
import { serverUrl } from "../App";
import { useLocation } from "react-router-dom";

export default function getCurrentUser() {
  const dispatch = useDispatch();
  const location = useLocation();

  useEffect(() => {
    const isAdminRoute = location.pathname.startsWith("/admin");
    const publicRoutes = ["/login", "/signup", "/admin/login"];

    if (isAdminRoute || publicRoutes.includes(location.pathname)) return;

    const fetchUser = async () => {
      try {
        const res = await axios.get(
          `${serverUrl}/user/get-currentuser`,
          { withCredentials: true }
        );

        console.log("CURRENT USER API:", res.data.data);
        console.log(
          "POPULATED COURSES:",
          res.data.data?.enrolledCourses
        );

        dispatch(setUserData(res.data.data));
      } catch (error) {
        console.error(
          "Current User Error:",
          error.response?.data || error
        );

        dispatch(setUserData(null));
      }
    };

    fetchUser();
  }, [location.pathname, dispatch]);
}
