import axiosInstance from "./axiosinstance";
export default async function apiService(method, url, data, headers) {
  const response = await axiosInstance({ method, url, data, headers });
  return response.data;
}
