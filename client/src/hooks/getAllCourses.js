import axios from "axios";
import { useEffect } from "react";
import { serverUrl } from "../App";
import { useDispatch } from "react-redux";
import { setCourses } from "../redux/courseSlice";

const getAllCourses = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const result = await axios.get(
          `${serverUrl}/course/getallcourses`,
          { withCredentials: true }
        );

        dispatch(setCourses(result.data.data)); // ✅ array
      } catch (error) {
        dispatch(setCourses([]));
      }
    };

    fetchCourses();
  }, [dispatch]);
};

export default getAllCourses;
