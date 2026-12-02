
import { apiFetch, getJson, USE_MOCK } from './api';

// GET /usuarios/me -> UsuarioResponseDTO
export const getUsuarioActual = () => getJson('user.json', '/usuarios/me');

// POST /auth/login -> UsuarioResponseDTO
export const login = async (credenciales) => {
  if (!USE_MOCK) {
    return apiFetch('/auth/login', {
      method: 'POST',
      body: credenciales,
    });
  }

  const usuario = await getUsuarioActual();
  return { mensaje: 'Login exitoso', usuario };
};

// POST /auth/registro -> UsuarioResponseDTO
export const registrar = async (usuario) => {
  if (!USE_MOCK) {
    return apiFetch('/auth/registro', {
      method: 'POST',
      body: usuario,
    });
  }

  const actual = await getUsuarioActual();

  return {
    ...actual,
    nombre: usuario.nombre,
    apellido: usuario.apellido,
    email: usuario.email,
    rol: 'CLIENTE',
  };
};

// POST /auth/logout
export const logout = () =>
  apiFetch('/auth/logout', {
    method: 'POST',
  });
