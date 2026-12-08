
import axios from "axios";

export const serverUrl = "http://localhost:5500/api/v1";

const adminAxios = axios.create({
  baseURL: serverUrl,
  withCredentials: true,
});


adminAxios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("adminData");


      if (!error.config?.url?.includes("/admin/login")) {
        window.location.href = "/admin/login";
      }
    }

    return Promise.reject(error);
  }
);

export default adminAxios;
