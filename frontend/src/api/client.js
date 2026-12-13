const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function getStoredToken() {
  return localStorage.getItem('eventpulse_token');
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem('eventpulse_token', token);
  } else {
    localStorage.removeItem('eventpulse_token');
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }
  return data;
}

export const authApi = {
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
};

export const eventsApi = {
  list: (includePast = false) =>
    request(`/events${includePast ? '?includePast=true' : ''}`),
  search: (params) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        query.set(key, String(value).trim());
      }
    });
    const qs = query.toString();
    return request(qs ? `/events/search?${qs}` : '/events');
  },
  create: (payload) =>
    request('/events', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    request(`/events/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => request(`/events/${id}`, { method: 'DELETE' }),
  addSeats: (id, seats) =>
    request(`/events/${id}/add-seats`, {
      method: 'POST',
      body: JSON.stringify({ seats }),
    }),
};

export const bookingsApi = {
  book: (eventId, tickets) =>
    request(`/events/${eventId}/book`, {
      method: 'POST',
      body: JSON.stringify({ tickets }),
    }),
  myBookings: () => request('/bookings/me'),
  cancel: (bookingId) =>
    request(`/bookings/${bookingId}/cancel`, { method: 'POST' }),
};
