import api from './api';

export async function fetchProducts(params = {}) {
  const { data } = await api.get('/products', { params });
  return data.data;
}

export async function fetchProductById(id) {
  const { data } = await api.get(`/products/${id}`);
  return data.data;
}

export async function searchProducts(query, params = {}) {
  const { data } = await api.get('/products/search', {
    params: { query, ...params },
  });
  return data.data;
}

export async function fetchProductsByCategory(categoryId, params = {}) {
  const { data } = await api.get(`/products/category/${categoryId}`, { params });
  return data.data;
}

export async function createProduct(payload) {
  const { data } = await api.post('/products', payload);
  return data.data.product;
}

export async function updateProduct(id, payload) {
  const { data } = await api.put(`/products/${id}`, payload);
  return data.data.product;
}

export async function deleteProduct(id) {
  const { data } = await api.delete(`/products/${id}`);
  return data;
}
