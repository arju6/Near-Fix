import apiService from "../api/apiService";
export const loginAPI = (data) => apiService("POST", "/auth/login", data);
export const registerAPI = (data) => apiService("POST", "/auth/register", data);
export const googleLoginAPI = (data) =>
  apiService("POST", "/auth/google", data);
export const getProfileAPI = () => apiService("GET", "/me");
export const updateProfileAPI = (data) => apiService("PATCH", "/profile", data);
export const getProvidersAPI = () => apiService("GET", "/providers");
export const getRequestsAPI = () => apiService("GET", "/requests");
export const createRequestAPI = (data) => apiService("POST", "/requests", data);
export const updateRequestAPI = (id, data) =>
  apiService("PATCH", "/requests/" + id, data);
export const updateEstimateAPI = (id, data) =>
  apiService("PATCH", "/requests/" + id + "/estimate", data);
export const getUsersAPI = () => apiService("GET", "/users");
export const updateUserAPI = (id, data) =>
  apiService("PATCH", "/users/" + id, data);
export const getCategoriesAPI = () => apiService("GET", "/categories");
export const createCategoryAPI = (data) =>
  apiService("POST", "/categories", data);
export const updateCategoryAPI = (id, data) =>
  apiService("PATCH", "/categories/" + id, data);
export const getFeedbackAPI = () => apiService("GET", "/feedback");
export const createFeedbackAPI = (data) =>
  apiService("POST", "/feedback", data);
export const updateFeedbackAPI = (id, data) =>
  apiService("PATCH", "/feedback/" + id, data);
// Compatibility adapter for shared form and action components.
export const requestAPI = (path, method = "GET", data) =>
  apiService(method, path, data);
