import axios from "axios";
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5005/api",
  timeout: 35000,
});
axiosInstance.interceptors.request.use((config) => {
  const session = JSON.parse(sessionStorage.getItem("session") || "null");
  if (session?.token) config.headers.Authorization = "Bearer " + session.token;
  return config;
});
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      !error.config?.url?.startsWith("/auth/")
    ) {
      sessionStorage.removeItem("session");
      window.dispatchEvent(new Event("auth:expired"));
    }
    const normalized = new Error(
      error.response?.data?.error ||
        (error.code === "ECONNABORTED"
          ? "Request timed out. Please try again."
          : "Unable to connect to the server."),
    );
    normalized.status = error.response?.status;
    return Promise.reject(normalized);
  },
);
export default axiosInstance;
