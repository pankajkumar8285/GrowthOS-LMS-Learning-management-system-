import axios from "axios";

export const serverUrl = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:5500/api/v1"
).replace(/\/+$/, "");

const adminAxios = axios.create({
  baseURL: serverUrl,
  withCredentials: true,
  timeout: 20000,
  headers: {
    Accept: "application/json",
  },
});

adminAxios.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";

    if (status === 401) {
      localStorage.removeItem("adminData");

      const isLoginRequest =
        requestUrl.includes("/admin/login");

      const isLoginPage =
        window.location.pathname === "/admin/login";

      if (!isLoginRequest && !isLoginPage) {
        window.location.replace("/admin/login");
      }
    }

    return Promise.reject(error);
  }
);

export default adminAxios;