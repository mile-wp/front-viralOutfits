import { configureStore } from '@reduxjs/toolkit';
import cartReducer, { STORAGE_KEY } from '../features/cart/cartSlice';
import authReducer, { cerrarSesion, STORAGE_KEY as SESION_KEY } from '../features/auth/authSlice';
import { onNoAutorizado, setToken } from '../services/api';

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    auth: authReducer,
  },
});

let previousItems = store.getState().cart.items;
let previousAuth = store.getState().auth;

// api.js manda el token de la sesión en cada request
setToken(previousAuth.token);

// Si el back responde 401 (token vencido o inválido) la sesión ya no sirve
onNoAutorizado(() => {
  if (store.getState().auth.token) store.dispatch(cerrarSesion());
});

store.subscribe(() => {
  const { cart, auth } = store.getState();

  if (auth !== previousAuth) {
    previousAuth = auth;
    setToken(auth.token);
    try {
      if (auth.token) sessionStorage.setItem(SESION_KEY, JSON.stringify(auth));
      else sessionStorage.removeItem(SESION_KEY);
    } catch (error) {
      console.warn('No se pudo guardar la sesión.', error);
    }
  }

  if (cart.items === previousItems) return;

  previousItems = cart.items;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart.items));
  } catch (error) {
    console.warn('No se pudo guardar el carrito en el almacenamiento local.', error);
  }
});
