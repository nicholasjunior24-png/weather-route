
import axios from "axios";

const api = axios.create({
  baseURL: "https://weather-route-backend-389d.onrender.com/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
