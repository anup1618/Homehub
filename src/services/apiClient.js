const CLIENT_KEY_STORAGE = 'homehub_client_key';

export function getClientKey() {
  let key = localStorage.getItem(CLIENT_KEY_STORAGE);
  if (!key) {
    key = 'hh_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now();
    localStorage.setItem(CLIENT_KEY_STORAGE, key);
  }
  return key;
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export async function apiRequest(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    'X-Client-Key': getClientKey(),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const errBody = await response.json();
      if (errBody?.message) message = errBody.message;
    } catch {
      // Ignore parse error when body is empty
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }
  return response.json();
}
