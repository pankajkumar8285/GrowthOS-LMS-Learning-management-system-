import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import axios from "axios";
import { setCreatorCourseData } from "../redux/courseSlice";
import { serverUrl } from "../App";

export default function getCreatorCourse(authLoading, userData) {
  const dispatch = useDispatch();

  useEffect(() => {
    if (authLoading) return;

    if (!userData || userData.role !== "educator") {
      dispatch(setCreatorCourseData([]));
      return;
    }

    const fetchCourses = async () => {
      try {
        const result = await axios.get(
          `${serverUrl}/course/creatorcourse`,
          { withCredentials: true }
        );

        dispatch(setCreatorCourseData(result.data.data));
      } catch (error) {
        if (error.response?.status !== 401) {
          toast.error(
            error.response?.data?.message || "Something went wrong"
          );
        }
      }
    };

    fetchCourses();
  }, [authLoading, userData, dispatch]);
}