import axios from "axios";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { serverUrl } from "../App";
import { setTestData } from "../redux/testSlice";

const getTest = (testId) => {

  const dispatch = useDispatch();

  useEffect(() => {

    if (!testId) return;

    const getTestData = async () => {

      try {

        const result = await axios.get(
          `${serverUrl}/test/${testId}`,
          {
            withCredentials: true,
          }
        );

        dispatch(setTestData(result.data.data));

      } catch (error) {

        console.log(error);

        dispatch(setTestData(null));
      }
    };

    getTestData();

  }, [dispatch, testId]);
};

export default getTest;