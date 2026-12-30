import axios from 'axios';

const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL || 'https://api.waliyyapp.com/api/v1';

export const sendContactMessage = async (payload) => {
  const response = await axios.post(`${API_BASE_URL.replace(/\/+$/, '')}/contact`, payload, {
    headers: { 'Content-Type': 'application/json' },
    timeout: 20000,
  });

  return response.data;
};