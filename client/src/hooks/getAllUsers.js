import { useEffect } from "react";
import { useDispatch } from "react-redux";
import axios from "axios";
import { setUsers } from "../redux/userSlice";
import { serverUrl } from "../App";

export default function useAllUsers() {
  const dispatch = useDispatch();

  useEffect(() => {
    const controller = new AbortController();

    const fetchUsers = async () => {
      try {
        const res = await axios.get(
          `${serverUrl}/user/get-allusers`,
          {
            signal: controller.signal,
            timeout: 15000,
          }
        );

        const users = res.data?.data;

        dispatch(
          setUsers(Array.isArray(users) ? users : [])
        );
      } catch (error) {
        if (
          axios.isCancel(error) ||
          controller.signal.aborted
        ) {
          return;
        }

        console.error("Error fetching educators:", error);

        dispatch(setUsers([]));
      }
    };

    fetchUsers();

    return () => controller.abort();
  }, [dispatch]);
}