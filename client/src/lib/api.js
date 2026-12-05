import axios from 'axios';

function resolveApiBaseUrl() {
  const raw = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  if (!raw) return '/api';
  return raw.endsWith('/api') ? raw : `${raw}/api`;
}

export const API_BASE_URL = resolveApiBaseUrl();

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Returns authorization headers for a Clerk session token.
 */
export async function getAuthHeaders(getToken) {
  if (!getToken) return {};
  const token = await getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * Streams SSE tokens from POST /api/ai/chat.
 */
export async function streamTutorChat({
  getToken,
  payload,
  onToken,
  onDone,
  onError,
  signal,
}) {
  try {
    const headers = {
      'Content-Type': 'application/json',
      ...(await getAuthHeaders(getToken)),
    };

    const response = await fetch(`${API_BASE_URL}/ai/chat`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal,
    });

    if (!response.ok) {
      let errorMsg = `Request failed (${response.status})`;
      try {
        const errJson = await response.json();
        errorMsg = errJson.error || errorMsg;
      } catch {
        // ignore JSON parse failure
      }
      throw new Error(errorMsg);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const jsonStr = trimmed.slice(5).trim();
        if (!jsonStr) continue;

        try {
          const parsed = JSON.parse(jsonStr);
          if (parsed.error) {
            throw new Error(parsed.error);
          }
          if (parsed.token && onToken) {
            onToken(parsed.token);
          }
          if (parsed.done && onDone) {
            onDone(parsed);
          }
        } catch (err) {
          if (err.message && !err.message.includes('JSON')) {
            throw err;
          }
        }
      }
    }
  } catch (err) {
    if (err.name === 'AbortError') return;
    if (onError) onError(err);
    else throw err;
  }
}
