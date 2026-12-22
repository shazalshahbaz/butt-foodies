import axiosClient from '../api/axiosClient';

export const placeOrderApi = (payload) => axiosClient.post('/orders', payload);

export const trackOrderApi = (orderNumber) =>
  axiosClient.get(`/orders/track/${encodeURIComponent(orderNumber)}`);

export const validateCouponApi = (code, subtotal) =>
  axiosClient.post('/coupons/validate', { code, subtotal });