// Cliente HTTP único para hablar con el back (Spring Boot en :8080).
// Por defecto el front usa el back real, así login y registro impactan en la base.
// Para trabajar sin back (datos de los JSON de /public/data, que respetan los DTOs):
// crear `.env.local` con VITE_USE_MOCK=true (ver .env.example)

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// JWT de la sesión actual. La fuente de verdad es authSlice: el store lo copia acá
// cada vez que cambia (así este archivo no importa el store y no hay importación circular).
let tokenSesion = null;
let alRecibir401 = () => {};
export const setToken = (token) => {
  tokenSesion = token;
};
export const getToken = () => tokenSesion;
export const onNoAutorizado = (callback) => {
  alRecibir401 = callback;
};

export async function apiFetch(path, { method = 'GET', body, token = tokenSesion, base = API_URL } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${base}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    if (res.status === 401 && token) alRecibir401();
    // El back responde con ApiError { timestamp, status, error, message, path, detalles }
    const error = await res.json().catch(() => ({}));
    const detalle = error.detalles?.length ? `: ${error.detalles.join(', ')}` : '';
    throw new Error(`${error.message || `Error ${res.status} al llamar a ${path}`}${detalle}`);
  }

  return res.status === 204 ? null : res.json();
}

// GET de datos: en modo mock lee /data/<archivo>.json, si no llama al endpoint real
export const getJson = (mockFile, endpoint, opciones) =>
  USE_MOCK ? apiFetch(`/data/${mockFile}`, { ...opciones, base: '' }) : apiFetch(endpoint, opciones);
