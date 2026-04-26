import axios from "axios";

export const serverUrl = "http://localhost:5500/api/v1";

const adminAxios = axios.create({
  baseURL: serverUrl,
  withCredentials: true,
});

// attach token automatically
adminAxios.interceptors.request.use((config) => {
  const token = localStorage.getItem("adminToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// handle auth errors
adminAxios.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminData");
      window.location.href = "/admin/login";
    }
    return Promise.reject(err);
  }
);

export default adminAxios;