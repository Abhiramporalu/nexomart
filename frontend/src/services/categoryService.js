import api from './api';

export async function fetchCategories() {
  const { data } = await api.get('/categories');
  return data.data.categories;
}

export async function fetchCategoryById(id) {
  const { data } = await api.get(`/categories/${id}`);
  return data.data.category;
}
