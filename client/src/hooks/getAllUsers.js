import { useEffect } from "react";
import { useDispatch } from "react-redux";
import axios from "axios";
import { setUsers } from "../redux/userSlice";
import { serverUrl } from "../App";

export default function getAllUsers(authLoading, userData) {
  const dispatch = useDispatch();

  useEffect(() => {
    
    if (authLoading) return;

    
    if (!userData) {
      dispatch(setUsers([]));
      return;
    }

    const fetchUsers = async () => {
      try {
        const res = await axios.get(
          `${serverUrl}/user/get-allusers`,
          { withCredentials: true }
        );

        dispatch(setUsers(res.data.data));
      } catch (error) {
        dispatch(setUsers([]));

        if (error.response?.status !== 401) {
          console.error("Error fetching users:", error);
        }
      }
    };

    fetchUsers();
  }, [authLoading, userData, dispatch]);
}