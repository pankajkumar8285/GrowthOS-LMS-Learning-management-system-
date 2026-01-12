import axios from "axios";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setUsers } from "../redux/userSlice";
import { serverUrl } from "../App";

export default function getAllUsers() {
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get(
          `${serverUrl}/user/get-allusers`,
          { withCredentials: true }
        );

        dispatch(setUsers(res.data.data));
      } catch (error) {
        dispatch(setUsers([]));
      }
    };

    fetchUsers();
  }, []);
}
