/// <reference types="vite/client" />

import axios from 'axios';
import type { AxiosInstance } from 'axios';
import { getToken } from './token';

const configuredApiUrl: unknown = import.meta.env.VITE_API_BASE_URL;
const BASE_URL = typeof configuredApiUrl === 'string' && configuredApiUrl
  ? configuredApiUrl
  : 'https://14.design.htmlacademy.pro/six-cities';
const REQUEST_TIMEOUT = 5000;

export function createAPI(): AxiosInstance {
  const api = axios.create({ baseURL: BASE_URL, timeout: REQUEST_TIMEOUT });

  api.interceptors.request.use((config) => {
    const token = getToken();

    if (token) {
      config.headers.set('X-Token', token);
    }

    return config;
  });

  return api;
}
