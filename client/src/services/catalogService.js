import axiosClient from '../api/axiosClient';

export const fetchCategories = () => axiosClient.get('/categories');

export const fetchProducts = (params = {}) =>
  axiosClient.get('/products', { params });

export const createProductApi = (payload) =>
  axiosClient.post('/products', payload);

export const updateProductApi = (id, payload) =>
  axiosClient.patch(`/products/${id}`, payload);

export const deleteProductApi = (id) =>
  axiosClient.delete(`/products/${id}`);

export const uploadImagesApi = (files) => {
  const formData = new FormData();
  files.forEach((file) => formData.append('images', file));
  return axiosClient.post('/uploads/images', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const deleteImageApi = (publicId) =>
  axiosClient.delete('/uploads/images', { data: { publicId } });