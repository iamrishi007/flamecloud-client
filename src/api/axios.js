// src/api/axios.js
import axios from "axios";

const BASE = "https://flamecloud-server.onrender.com/api";

const API = axios.create({
  baseURL: BASE,
  timeout: 20000,
});

// Add a request interceptor to attach token automatically if present
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

export default API;
