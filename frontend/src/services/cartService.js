import api from './api';

export async function fetchServerCart() {
  const { data } = await api.get('/cart');
  return data.data.cart;
}

export async function addServerCartItem(
  product_id,
  quantity = 1,
  { selected_size = '', selected_color = '' } = {}
) {
  const { data } = await api.post('/cart', {
    product_id,
    quantity,
    selected_size,
    selected_color,
  });
  return data.data.cart;
}

export async function updateServerCartItem(itemId, quantity) {
  const { data } = await api.put(`/cart/${itemId}`, { quantity });
  return data.data.cart;
}

export async function removeServerCartItem(itemId) {
  const { data } = await api.delete(`/cart/${itemId}`);
  return data.data.cart;
}
