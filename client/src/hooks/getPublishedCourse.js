import axios from "axios";
import { useEffect } from "react";
import { serverUrl } from "../App";
import { useDispatch } from "react-redux";
import { setCourseData, setPublishedStatus } from "../redux/courseSlice";
export default function usePublishedCourse() {
  const dispatch = useDispatch();
  useEffect(() => {
    const controller = new AbortController();
    dispatch(setPublishedStatus("loading"));
    axios.get(`${serverUrl}/course/getpublished`, { withCredentials: true, signal: controller.signal, timeout: 20000 })
      .then(({data}) => { if (!controller.signal.aborted) { dispatch(setCourseData(Array.isArray(data.data) ? data.data : [])); dispatch(setPublishedStatus("success")); } })
      .catch(() => { if (!controller.signal.aborted) dispatch(setPublishedStatus("error")); });
    return () => controller.abort();
  }, [dispatch]);
}
