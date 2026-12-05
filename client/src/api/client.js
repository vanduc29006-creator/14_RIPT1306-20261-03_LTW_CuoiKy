export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';
export const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:5002';

export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const formData = options.body instanceof FormData;
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      ...(formData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `Máy chủ trả về ${response.status}.`);
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

export const formatVND = (amount) => new Intl.NumberFormat('vi-VN', {
  style: 'currency', currency: 'VND', maximumFractionDigits: 0
}).format(Number(amount || 0));

export const formatMonth = (value) => {
  if (!value) return '—';
  const [year, month] = value.split('-');
  return `${month}/${year}`;
};

