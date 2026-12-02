import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from "axios";

import { persistor, store } from "../redux/store/store";
import { logoutUser } from "../redux/slices/userSlices";
import { logoutDoctor } from "../redux/slices/doctorSlices";
import { logoutAdmin } from "../redux/slices/adminSlices";

import { logoutUser as userLogout } from "../api/user/userApi";
import { logoutDoctor as doctorLogout } from "../api/doctor/doctorApi";
import { logoutAdmin as adminLogout } from "../api/admin/adminApi";

import toast from "react-hot-toast";
import { HttpStatusCode } from "../utils/enum";

interface ErrorResponse {
  success: boolean;
  error: {
    message: string;
    code?: string;
  };
}

declare module "axios" {
  interface InternalAxiosRequestConfig {
    isRetry?: boolean;
  }
}

const apiUrl = import.meta.env.VITE_API_URL as string;


// Helper to determine role from URL path
const getRoleFromURL = (url?: string): "user" | "doctor" | "admin" | null => {
  if (!url) return null;
  if (url.includes("/user")) return "user";
  if (url.includes("/doctor")) return "doctor";
  if (url.includes("/admin")) return "admin";
  return null;
};

/**
 * Logout logic for each role
 */
const handleLogout = async (role: string, error: AxiosError<ErrorResponse>) => {
  console.log(`Handling logout for ${role} due to error:`, error);

  switch (role) {
    case "user":
      store.dispatch(logoutUser());
      await persistor.purge();
      await userLogout();
      localStorage.removeItem("userEmail");
      window.location.href = "/";
      break;
    case "doctor":
      console.log("Logging out doctor...");
      store.dispatch(logoutDoctor());
      await persistor.purge();
      await doctorLogout();
      localStorage.removeItem("doctorEmail"); 
      window.location.href = "/";
      break;
    case "admin":
      store.dispatch(logoutAdmin());
      await adminLogout();
      localStorage.removeItem("adminEmail");
      await persistor.purge();
      window.location.href = "/admin/login";
      break;
  }

  toast.error(error.message || "Session expired. Please login again.");
};

// Queue mechanism for handling concurrent 401 requests during token refresh
let isRefreshing: Record<string, boolean> = {
  user: false,
  doctor: false,
  admin: false,
};

let refreshSubscribers: Record<string, Array<() => void>> = {
  user: [],
  doctor: [],
  admin: [],
};

const onTokenRefreshed = (role: "user" | "doctor" | "admin") => {
  refreshSubscribers[role].forEach((callback) => callback());
  refreshSubscribers[role] = [];
};

const addRefreshSubscriber = (role: "user" | "doctor" | "admin", callback: () => void) => {
  refreshSubscribers[role].push(callback);
};

/**
 * Direct token refresh call without triggering response interceptor loops
 */
const executeTokenRefresh = async (role: "user" | "doctor" | "admin") => {
  const refreshEndpoint = `${apiUrl}/${role}/refreshToken`;
  return axios.post(refreshEndpoint, {}, { withCredentials: true });
};

// Factory for role-based axios instances
const createAxiosInstance = (): AxiosInstance => {
  const instance = axios.create({
    baseURL: apiUrl,
    withCredentials: true,
  });

  instance.interceptors.response.use( 
    (response: AxiosResponse) => response,
    async (error: AxiosError<ErrorResponse>) => {
      const originalRequest = error.config as InternalAxiosRequestConfig;
      if (!originalRequest) return Promise.reject(error);

      const requestUrl = `${originalRequest.baseURL || ""}${originalRequest.url || ""}`;
      const role = getRoleFromURL(requestUrl);
      if (!role) return Promise.reject(error);

      // Never attempt to refresh if the refresh endpoint itself returned 401
      if (originalRequest.url?.includes("/refreshToken")) {
        await handleLogout(role, error);
        return Promise.reject(error);
      }

      if (
        error.response?.status === HttpStatusCode.UNAUTHORIZED &&
        !originalRequest.isRetry
      ) {
        originalRequest.isRetry = true;

        // If a refresh is already in flight for this role, wait in queue
        if (isRefreshing[role]) {
          return new Promise((resolve) => {
            addRefreshSubscriber(role, () => {
              resolve(instance(originalRequest));
            });
          });
        }

        isRefreshing[role] = true;

        return new Promise(async (resolve, reject) => {
          try {
            console.log(`401 for ${role}. Attempting token refresh...`);
            await executeTokenRefresh(role);
            isRefreshing[role] = false;
            onTokenRefreshed(role);
            resolve(instance(originalRequest));
          } catch (refreshErr) {
            isRefreshing[role] = false;
            refreshSubscribers[role] = [];
            await handleLogout(role, error);
            reject(refreshErr);
          }
        });
      } else if (originalRequest.isRetry) {
        console.log(`Retry failed. Logging out...`);
        await handleLogout(role, error);
        return Promise.reject(error);
      } else if (error.response?.status === HttpStatusCode.FORBIDDEN) {
        console.log(`403 for ${role}. Logging out...`);
        await handleLogout(role, error);
      }

      return Promise.reject(error);
    }
  );

  return instance;
};


export const userInstance = createAxiosInstance();
export const doctorInstance = createAxiosInstance();
export const adminInstance = createAxiosInstance();
