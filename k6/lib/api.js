import http from 'k6/http';
import { check } from 'k6';

export function login(baseUrl, email, password) {
  const response = http.post(
    `${baseUrl}/auth/login`,
    JSON.stringify({ email, password }),
    { headers: { 'Content-Type': 'application/json' }, tags: { name: 'auth_login' } },
  );

  check(response, {
    'login status is 200': (item) => item.status === 200,
    'login returns token': (item) => Boolean(item.json('access_token')),
  });

  return response.json('access_token');
}

export function authHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

export function apiFlow(baseUrl, token) {
  const headers = authHeaders(token);

  const profile = http.get(`${baseUrl}/users/me`, {
    headers,
    tags: { name: 'users_me' },
  });
  check(profile, { 'profile status is 200': (item) => item.status === 200 });

  const orders = http.get(`${baseUrl}/orders`, {
    headers,
    tags: { name: 'orders_list' },
  });
  check(orders, { 'orders status is 200': (item) => item.status === 200 });

  const createOrder = http.post(
    `${baseUrl}/orders`,
    JSON.stringify({
      items: [{ product_id: 'sku-perf-01', quantity: 1, price: 19.99 }],
    }),
    { headers, tags: { name: 'orders_create' } },
  );
  check(createOrder, { 'create order status is 201': (item) => item.status === 201 });
}

export function healthCheck(baseUrl) {
  const response = http.get(`${baseUrl}/health`, { tags: { name: 'health' } });
  check(response, { 'health status is 200': (item) => item.status === 200 });
}
