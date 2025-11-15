// API Configuration - Use Railway service communication (v2)
export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000/api',
  TIMEOUT: 10000,
};

export default API_CONFIG;
