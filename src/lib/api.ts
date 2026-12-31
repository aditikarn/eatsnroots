import { handleStaticApiRequest } from './staticBackend';

const API_BASE = '/api';

// Once a static host (no Node/Express backend) is detected, skip repeated 404 network calls
let staticHostMode = false;

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  if (staticHostMode) {
    return handleStaticApiRequest<T>(method, path, body as Record<string, unknown> | undefined);
  }

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const contentType = res.headers.get('content-type') || '';

    // Static hosts return 404 or index.html (text/html) for /api/* routes — switch cleanly to browser store
    if (!contentType.includes('application/json') && (res.status === 404 || res.status === 405 || res.ok)) {
      staticHostMode = true;
      return handleStaticApiRequest<T>(method, path, body as Record<string, unknown> | undefined);
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data as T;
  } catch (err) {
    // Network error / file:// static preview fallback
    if (err instanceof TypeError) {
      staticHostMode = true;
      return handleStaticApiRequest<T>(method, path, body as Record<string, unknown> | undefined);
    }
    throw err;
  }
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body ?? {}),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body ?? {}),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body ?? {}),
  delete: <T>(path: string, body?: unknown) => request<T>('DELETE', path, body),
};
