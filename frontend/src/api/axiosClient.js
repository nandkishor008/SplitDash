import axios from "axios";

const axiosClient = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api"
});

axiosClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    try {
      const owner = JSON.parse(window.localStorage.getItem("splitdash_owner") || "null");
      if (owner?.token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${owner.token}`;
      }
    } catch (error) {
      console.error("Could not read the saved sign-in session:", error);
    }
  }
  return config;
});

export default axiosClient;
