import axiosClient from '../api/axiosClient';

export const fetchHealthStatus = () => axiosClient.get('/health');