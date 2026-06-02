import env from '@/lib/env';
import type { AxiosInstance, AxiosRequestConfig } from 'axios';
import axios from 'axios';
import { refreshTokenRequest } from './authService';
import { tokenManager } from './tokenManager';

export interface InitialType<T> {
  data: T;
  status: number;
  message: string;
}

export interface ApiErrorType {
  message: string;
  errors?: Record<string, string[]>;
}

interface RequestOptionsType<T> {
  method: 'get' | 'post' | 'put' | 'delete' | 'patch';
  url: string;
  data?: T;
  config?: AxiosRequestConfig;
}

class ApiClient {
  private instance: AxiosInstance;
  private isRefreshing = false;
  private refreshSubscribers: ((token: string) => void)[] = [];

  constructor(baseURL: string) {
    this.instance = axios.create({
      baseURL,
      headers: { 'Content-Type': 'application/json' },
    });

    this.instance.interceptors.request.use((config) => {
      const token = tokenManager.getAccessToken();
      if (token) config.headers.Authorization = `Bearer ${token}`;

      if (config.data instanceof FormData) {
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        if (config.headers && config.headers['Content-Type']) {
          delete config.headers['Content-Type'];
        }
      }

      return config;
    });

    this.instance.interceptors.response.use(
      (res) => res,
      async (error) => {
        if (!navigator.onLine) {
          return Promise.reject(new Error('اتصال اینترنت برقرار نیست'));
        }

        const originalRequest = error.config;

        if (
          axios.isAxiosError(error) &&
          error.response?.status === 401 &&
          !originalRequest._retry
        ) {
          originalRequest._retry = true;

          if (error.status === 401) {
            tokenManager.deleteAccessToken();
          }

          const refreshToken = tokenManager.getRefreshToken();

          if (!refreshToken) {
            tokenManager.deleteAccessToken();
            tokenManager.deleteRefreshToken();
            return Promise.reject(error);
          }

          if (this.isRefreshing) {
            return new Promise((resolve, reject) => {
              this.refreshSubscribers.push(async (newToken) => {
                try {
                  if (!originalRequest.headers) originalRequest.headers = {};
                  originalRequest.headers.Authorization = `Bearer ${newToken}`;
                  const res = await this.instance(originalRequest);
                  resolve(res);
                } catch (err) {
                  reject(err);
                }
              });
            });
          }

          this.isRefreshing = true;

          try {
            const res = await refreshTokenRequest(refreshToken.token);
            const { token } = res.data.data;
            tokenManager.setAccessToken(token);
            tokenManager.setRefreshToken({ token, expires: refreshToken.expires });
            const subscribers = [...this.refreshSubscribers];
            this.refreshSubscribers = [];
            subscribers.forEach((cb) => cb(token));
            if (!originalRequest.headers) originalRequest.headers = {};
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return this.instance(originalRequest);
          } catch (err) {
            this.refreshSubscribers = [];
            tokenManager.deleteAccessToken();
            tokenManager.deleteRefreshToken();
            return Promise.reject(err);
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      },
    );
  }

  private async request<T, TData = unknown>({
    method,
    url,
    data,
    config,
  }: RequestOptionsType<TData>): Promise<InitialType<T>> {
    try {
      const response = await this.instance.request<InitialType<T>>({
        method,
        url,
        data,
        ...config,
      });

      return response.data;
    } catch (error) {
      if (axios.isAxiosError<ApiErrorType>(error) && error.response) {
        throw error.response.data;
      }

      throw error;
    }
  }

  async get<T>(url: string, config?: AxiosRequestConfig) {
    return this.request<T>({ method: 'get', url, config });
  }

  async post<T, TData = unknown>(url: string, data?: TData, config?: AxiosRequestConfig) {
    return this.request<T, TData>({ method: 'post', url, data, config });
  }

  async put<T, TData = unknown>(url: string, data?: TData, config?: AxiosRequestConfig) {
    return this.request<T, TData>({ method: 'put', url, data, config });
  }

  async patch<T, TData = unknown>(url: string, data?: TData, config?: AxiosRequestConfig) {
    return this.request<T, TData>({ method: 'patch', url, data, config });
  }

  async delete<T>(url: string, config?: AxiosRequestConfig) {
    return this.request<T>({ method: 'delete', url, config });
  }
}

export const api = new ApiClient(env.apiUrl);