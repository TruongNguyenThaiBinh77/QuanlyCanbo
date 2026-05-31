import axios from 'axios';

const axiosClient = axios.create({
  baseURL: 'http://localhost:8080/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => {
    // Với blob/arraybuffer, trả về response.data trực tiếp (là Blob hoặc ArrayBuffer)
    const responseType = response.config?.responseType;
    if (responseType === 'blob' || responseType === 'arraybuffer') {
      return response.data as any;
    }
    // JSON response thông thường
    if (response && response.data !== undefined) {
      return response.data;
    }
    return response;
  },
  (error) => {
    // Xử lý lỗi tập trung ở đây
    throw error;
  }
);

export default axiosClient;
