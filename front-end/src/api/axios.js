import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use((config) => {
  const role = localStorage.getItem("role");
  if (role) {
    config.headers["X-User-Role"] = role;
  }
  return config;
});

export default api;