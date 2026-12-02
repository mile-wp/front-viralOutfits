import { createSlice } from '@reduxjs/toolkit';

// Sesión del usuario logueado: { usuario: UsuarioResponseDTO, token: JWT }.
// Se guarda en sessionStorage para que sobreviva al F5; se borra al cerrar la pestaña.
const STORAGE_KEY = 'viralOutfits.sesion';

const SIN_SESION = { usuario: null, token: null };

const cargarSesionInicial = () => {
  try {
    const sesion = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    return sesion?.token ? { usuario: sesion.usuario ?? null, token: sesion.token } : SIN_SESION;
  } catch {
    return SIN_SESION;
  }
};

const authSlice = createSlice({
  name: 'auth',
  initialState: cargarSesionInicial(),
  reducers: {
    // payload: LoginResponseDTO { mensaje, token, usuario }
    iniciarSesion(state, action) {
      state.usuario = action.payload.usuario;
      state.token = action.payload.token;
    },
    actualizarUsuario(state, action) {
      state.usuario = action.payload;
    },
    cerrarSesion() {
      return SIN_SESION;
    },
  },
});

export const { iniciarSesion, actualizarUsuario, cerrarSesion } = authSlice.actions;

export const selectUsuario = (state) => state.auth.usuario;
export const selectToken = (state) => state.auth.token;
export const selectEstaLogueado = (state) => Boolean(state.auth.token);

export { STORAGE_KEY };
export default authSlice.reducer;
