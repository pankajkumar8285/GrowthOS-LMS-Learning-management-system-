import axios from "axios";
import { useEffect } from "react";
import { serverUrl } from "../App";
import { useDispatch } from "react-redux";
import { setReviewData } from "../redux/reviewSlice";

function getAllReviews() {
  const dispatch = useDispatch();

  useEffect(() => {
    const allReviews = async () => {
      try {
        const result = await axios.get(
          `${serverUrl}/review/getreviews`,
          { withCredentials: true }
        );
        dispatch(setReviewData(result.data.data));
      } catch (error) {
        console.log(error);
      }
    };

    allReviews();
  }, [dispatch]);
}

export default getAllReviews;
