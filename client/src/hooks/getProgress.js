import axios from "axios";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { serverUrl } from "../App";
import { setProgressData } from "../redux/progressSlice";

const useGetProgress = (courseId) => {
  const dispatch = useDispatch();

  useEffect(() => {
    if (!courseId) return;

    const fetchProgress = async () => {
      try {
        const result = await axios.get(
          `${serverUrl}/course/progress/${courseId}`,
          { withCredentials: true }
        );

        dispatch(setProgressData(result.data.data));
      } catch (error) {
        console.log(error);
      }
    };

    fetchProgress();
  }, [courseId, dispatch]);
};

export default useGetProgress;