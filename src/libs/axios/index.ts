import axios, { type AxiosResponse } from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  headers: {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});

api.interceptors.response.use(
  (res: AxiosResponse) => res,
  (err) => {
    return Promise.reject(err);
  }
);

export default api;
