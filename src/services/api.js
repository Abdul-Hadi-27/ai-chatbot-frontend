
import axios from "axios";

const API = axios.create({
  baseURL: "https://ai-chatbot-backend-lo5k.onrender.com/api",
  withCredentials: true,
});

export default API;
