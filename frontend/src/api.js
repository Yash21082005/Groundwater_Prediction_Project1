import axios from "axios";

const BASE = import.meta.env.VITE_API_URL;

export const api = axios.create({ baseURL: BASE, timeout: 5000 });

export const checkHealth = () => api.get("/health");
export const predict = (lat, lon) =>
  api.post("/predict", { latitude: lat, longitude: lon });

