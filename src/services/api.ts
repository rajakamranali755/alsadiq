import axios from "axios";

/**
 * Axios instance ready for ASP.NET Core API integration.
 * Set VITE_API_URL to your API base URL (e.g. https://api.alsadiq.org/api).
 * When unset, the mock adapter returns dummy data so the UI still works.
 */
const baseURL = (import.meta as any).env?.VITE_API_URL || "";

export const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = typeof localStorage !== "undefined" ? localStorage.getItem("alsadiq_token") : null;
  if (token) config.headers!.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err?.response?.status === 401 && typeof window !== "undefined") {
      // optionally trigger logout
    }
    return Promise.reject(err);
  }
);

export const HAS_BACKEND = !!baseURL;
