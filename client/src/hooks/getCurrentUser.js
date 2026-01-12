import axios from "axios";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";
import { serverUrl } from "../App";

export default function useCurrentUser() {
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const result = await axios.get(`${serverUrl}/user/get-currentuser`, {
          withCredentials: true,
        });

        dispatch(setUserData(result.data.data));
      } catch (error) {
        dispatch(setUserData(null));
      }
    };

    fetchUser();
  }, []);
}
