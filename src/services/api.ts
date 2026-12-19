import axios from 'axios';
import type { AxiosInstance } from 'axios';

const BASE_URL = 'https://14.design.htmlacademy.pro/six-cities';
const REQUEST_TIMEOUT = 5000;

export function createAPI(): AxiosInstance {
  return axios.create({ baseURL: BASE_URL, timeout: REQUEST_TIMEOUT });
}
