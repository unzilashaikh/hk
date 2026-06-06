import { API_BASE } from '../config';

const TOKEN_KEY = 'hkherb_admin_token';

export function getAdminToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setAdminToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token);
}

export function clearAdminToken() {
  sessionStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const headers = { ...options.headers };

  if (!options.skipJson) {
    headers['Content-Type'] = 'application/json';
  }

  if (options.auth) {
    const token = getAdminToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch {
    throw new Error(
      'Could not connect to the server. Please check your internet or try again in a moment.',
    );
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Request failed (${res.status})`);
  }

  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  getSettings: () => request('/settings'),
  getProducts: () => request('/products'),
  getProduct: (id) => request(`/products/${id}`),
  getCategories: () => request('/categories'),
  getGallery: () => request('/gallery'),
  getCinematic: () => request('/cinematic'),
  getRecentPurchases: () => request('/recent-purchases'),
  postContact: (body) => request('/contact', { method: 'POST', body: JSON.stringify(body) }),
  postOrder: (body) => request('/orders', { method: 'POST', body: JSON.stringify(body) }),

  adminSetupStatus: () => request('/admin/setup-status'),
  adminRegister: (body) =>
    request('/admin/register', { method: 'POST', body: JSON.stringify(body) }),
  adminLogin: (username, password) =>
    request('/admin/login', { method: 'POST', body: JSON.stringify({ username, password }) }),

  adminMe: () => request('/admin/me', { auth: true }),
  adminStats: () => request('/admin/stats', { auth: true }),
  adminUpdateSettings: (body) =>
    request('/admin/settings', { method: 'PUT', body: JSON.stringify(body), auth: true }),
  adminGetCinematic: () => request('/admin/cinematic', { auth: true }),
  adminUpdateCinematic: (body) =>
    request('/admin/cinematic', { method: 'PUT', body: JSON.stringify(body), auth: true }),
  adminGetCategories: () => request('/admin/categories', { auth: true }),
  adminUpdateCategories: (categories) =>
    request('/admin/categories', {
      method: 'PUT',
      body: JSON.stringify({ categories }),
      auth: true,
    }),

  adminCreateProduct: (body) =>
    request('/admin/products', { method: 'POST', body: JSON.stringify(body), auth: true }),
  adminUpdateProduct: (id, body) =>
    request(`/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(body), auth: true }),
  adminDeleteProduct: (id) => request(`/admin/products/${id}`, { method: 'DELETE', auth: true }),

  adminCreateGallery: (body) =>
    request('/admin/gallery', { method: 'POST', body: JSON.stringify(body), auth: true }),
  adminUpdateGallery: (id, body) =>
    request(`/admin/gallery/${id}`, { method: 'PUT', body: JSON.stringify(body), auth: true }),
  adminDeleteGallery: (id) => request(`/admin/gallery/${id}`, { method: 'DELETE', auth: true }),

  adminGetOrders: () => request('/admin/orders', { auth: true }),
  adminCreateOrder: (body) =>
    request('/admin/orders', { method: 'POST', body: JSON.stringify(body), auth: true }),
  adminGetOrder: (id) => request(`/admin/orders/${id}`, { auth: true }),
  adminUpdateOrder: (id, body) =>
    request(`/admin/orders/${id}`, { method: 'PATCH', body: JSON.stringify(body), auth: true }),
  adminDeleteOrder: (id) => request(`/admin/orders/${id}`, { method: 'DELETE', auth: true }),

  adminGetMessages: () => request('/admin/messages', { auth: true }),
  adminMarkMessageRead: (id) => request(`/admin/messages/${id}/read`, { method: 'PATCH', auth: true }),
  adminDeleteMessage: (id) => request(`/admin/messages/${id}`, { method: 'DELETE', auth: true }),

  adminUploadImage: async (file) => {
    const fd = new FormData();
    fd.append('image', file);
    const headers = {};
    const token = getAdminToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}/admin/upload`, {
      method: 'POST',
      headers,
      body: fd,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || `Upload failed (${res.status})`);
    }
    return res.json();
  },

  adminUploadImages: async (files) => {
    const fd = new FormData();
    files.forEach((f) => fd.append('images', f));
    const headers = {};
    const token = getAdminToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}/admin/upload/multiple`, {
      method: 'POST',
      headers,
      body: fd,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || `Upload failed (${res.status})`);
    }
    return res.json();
  },
};
