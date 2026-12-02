import api from './api';

export async function placeOrder(payload) {
  const { data } = await api.post('/orders', payload);
  return data.data.order;
}

export async function fetchOrders() {
  const { data } = await api.get('/orders');
  return data.data.orders;
}

export async function fetchOrderById(id) {
  const { data } = await api.get(`/orders/${id}`);
  return data.data.order;
}
