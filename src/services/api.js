
// Cliente HTTP único para hablar con el backend (Spring Boot en :8080).

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

export async function apiFetch(
  path,
  { method = 'GET', body, base = API_URL } = {}
) {
  const headers = {
    'Content-Type': 'application/json',
  };

  const res = await fetch(`${base}${path}`, {
    method,
    headers,
    credentials: 'include',
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    const detalle = error.detalles?.length
      ? `: ${error.detalles.join(', ')}`
      : '';

    throw new Error(
      `${error.message || `Error ${res.status} al llamar a ${path}`}${detalle}`
    );
  }

  return res.status === 204 ? null : res.json();
}

// GET de datos: en modo mock lee /data/<archivo>.json,
// si no llama al endpoint real.
export const getJson = (mockFile, endpoint, opciones) =>
  USE_MOCK
    ? apiFetch(`/data/${mockFile}`, { ...opciones, base: '' })
    : apiFetch(endpoint, opciones);
