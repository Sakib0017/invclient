import axios from "axios";

export const TOKEN_KEY = "token";

// In production the API lives on a different origin, so VITE_API_URL must be
// set at build time (Vercel → Settings → Environment Variables).
// Locally the value is omitted and Vite proxies /api to the Express server.
const baseURL = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");

const api = axios.create({
  baseURL,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // A 401 on any endpoint means the stored session is no longer valid.
    if (error?.response?.status === 401) {
      const isLoginAttempt = String(error.config?.url || "").includes("/auth/login");
      if (!isLoginAttempt) {
        localStorage.removeItem(TOKEN_KEY);
        window.dispatchEvent(new Event("auth:logout"));
      }
    }
    return Promise.reject(error);
  }
);

// Turns any axios error into a single readable sentence for toasts/inline text.
export function apiError(error, fallback = "Something went wrong. Please try again.") {
  if (!error) return fallback;
  if (error.code === "ECONNABORTED") return "The request timed out. Please try again.";
  if (!error.response) {
    return "Cannot reach the server. Check your connection or the API URL configuration.";
  }
  const data = error.response.data;
  if (data) {
    if (typeof data === "string" && data.trim()) return data.trim();
    if (data.message) return data.message;
    if (data.error) return data.error;
  }
  if (error.response.status === 401) return "Your session has expired. Please sign in again.";
  if (error.response.status === 403) return "You do not have permission to do that.";
  if (error.response.status === 404) return "That record could not be found.";
  return fallback;
}

export default api;
