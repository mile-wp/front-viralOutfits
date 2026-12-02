import { apiFetch, getJson, getToken, USE_MOCK } from './api';

// GET /usuarios/me -> UsuarioResponseDTO (requiere token del usuario logueado)
export const getUsuarioActual = () => {
  if (!USE_MOCK && !getToken()) return Promise.reject(new Error('Sin sesión'));
  return getJson('user.json', '/usuarios/me');
};

// POST /auth/login con LoginRequestDTO { email, contrasena } -> LoginResponseDTO { mensaje, token, usuario }
// Quien lo llama guarda la respuesta en authSlice (dispatch(iniciarSesion(respuesta))).
// En modo mock se simula un login exitoso con el usuario de /data/user.json
export const login = async (credenciales) => {
  if (USE_MOCK) {
    const usuario = await getJson('user.json');
    return { mensaje: 'Login exitoso', token: 'mock-token', usuario };
  }
  const respuesta = await apiFetch('/auth/login', { method: 'POST', body: credenciales });
  if (!respuesta?.token) {
    throw new Error('El back no devolvió el token de sesión. ¿Está corriendo la versión correcta del back?');
  }
  return respuesta;
};

// POST /auth/registro con UsuarioRequestDTO { nombre, apellido, email, contrasena, ... } -> UsuarioResponseDTO
// El registro no devuelve token, así que después de crear la cuenta se inicia sesión con los mismos
// datos. Devuelve lo mismo que login: { mensaje, token, usuario }.
export const registrar = async (usuario) => {
  if (USE_MOCK) {
    const respuesta = await login(usuario);
    return {
      ...respuesta,
      usuario: { ...respuesta.usuario, nombre: usuario.nombre, apellido: usuario.apellido, email: usuario.email },
    };
  }
  await apiFetch('/auth/registro', { method: 'POST', body: usuario });
  return login({ email: usuario.email, contrasena: usuario.contrasena });
};
