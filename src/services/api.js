
// Cliente HTTP único para hablar con el backend (Spring Boot en :8080).

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

const CSRF_COOKIE_NAME = 'XSRF-TOKEN';
const CSRF_HEADER_NAME = 'X-XSRF-TOKEN';
const CSRF_BOOTSTRAP_PATH = '/api/productos';
const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

let csrfBootstrapRequest;

function readCsrfCookie() {
  const prefix = `${CSRF_COOKIE_NAME}=`;
  const cookie = document.cookie
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));

  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : null;
}

async function getCsrfToken(base) {
  let token = readCsrfCookie();

  if (!token) {
    if (!csrfBootstrapRequest) {
      csrfBootstrapRequest = fetch(`${base}${CSRF_BOOTSTRAP_PATH}`, {
        method: 'GET',
        credentials: 'include',
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error(
              `Error ${response.status} al obtener la cookie CSRF`
            );
          }
        })
        .finally(() => {
          csrfBootstrapRequest = null;
        });
    }

    await csrfBootstrapRequest;
    token = readCsrfCookie();
  }

  if (!token) {
    throw new Error('El backend no entregó la cookie CSRF');
  }

  return token;
}

export async function apiFetch(
  path,
  { method = 'GET', body, base = API_URL } = {}
) {
  const headers = {
    'Content-Type': 'application/json',
  };
  const normalizedMethod = method.toUpperCase();

  if (MUTATING_METHODS.has(normalizedMethod)) {
    headers[CSRF_HEADER_NAME] = await getCsrfToken(base);
  }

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
