// src/services/api.js
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8081/api", // your backend base URL
  headers: {
    "Content-Type": "application/json",
  },
});

// Add token if available (for protected routes)
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("token"); // <-- use sessionStorage instead of localStorage
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
