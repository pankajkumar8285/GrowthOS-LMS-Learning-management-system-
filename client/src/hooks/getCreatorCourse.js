import axios from "axios";
import { useEffect } from "react";
import { serverUrl } from "../App";
import { useDispatch, useSelector } from "react-redux";
import { setCreatorCourseData } from "../redux/courseSlice";
import { toast } from "react-toastify";

const getCreatorCourse = () => {
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);

  useEffect(() => {
    const creatorCourses = async () => {
      try {
        const result = await axios.get(
          `${serverUrl}/course/creatorcourse`,
          { withCredentials: true }
        );

       
        dispatch(setCreatorCourseData(result.data.data));
      } catch (error) {
        toast.error(error?.response?.data?.message || "Something went wrong");
      }
    };

    if (userData) {
      creatorCourses();
    }
  }, [dispatch, userData]);
};

export default getCreatorCourse;
