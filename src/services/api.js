
// Cliente HTTP único para hablar con el back (Spring Boot en :8080).

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

// Obtiene el token guardado durante el login.
const obtenerToken = () =>
  localStorage.getItem('token') || sessionStorage.getItem('token');

export async function apiFetch(
  path,
  { method = 'GET', body, token, base = API_URL } = {}
) {
  const headers = {
    'Content-Type': 'application/json',
  };

  // Si no se recibe un token explícito, buscamos el guardado.
  const jwt = token || obtenerToken();

  if (jwt) {
    headers.Authorization = `Bearer ${jwt}`;
  }

  const res = await fetch(`${base}${path}`, {
    method,
    headers,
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
