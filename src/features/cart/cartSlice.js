
import { createSelector, createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiFetch } from '../../services/api';

const STORAGE_KEY = 'viralOutfits.carrito';

// Llamada al backend para agregar un producto al carrito
export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ item, cantidad = 1 }, { rejectWithValue }) => {
    try {
      // El backend solamente necesita estos dos campos
      const carrito = await apiFetch('/api/carrito/items', {
        method: 'POST',
        body: {
          varianteProductoId: item.varianteProductoId,
          cantidad,
        },
      });

      // Devolvemos también los datos visuales del producto
      return { carrito, item, cantidad };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const cargarItemsIniciales = () => {
  try {
    const items = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
};

const cartSlice = createSlice({
  name: 'cart',

  initialState: {
    items: cargarItemsIniciales(),
    loading: false,
    error: null,
  },

  reducers: {
    agregarItem(state, action) {
      const { item, cantidad = 1 } = action.payload;

      const existente = state.items.find(
        (actual) =>
          actual.varianteProductoId === item.varianteProductoId
      );

      if (existente) {
        existente.cantidad = Math.min(
          existente.cantidad + cantidad,
          existente.stock ?? Infinity
        );
        return;
      }

      state.items.push({ ...item, cantidad });
    },

    actualizarCantidad(state, action) {
      const { varianteProductoId, cantidad } = action.payload;

      const item = state.items.find(
        (actual) => actual.varianteProductoId === varianteProductoId
      );

      if (item) item.cantidad = cantidad;
    },

    quitarItem(state, action) {
      state.items = state.items.filter(
        (item) => item.varianteProductoId !== action.payload
      );
    },

    vaciarCarrito(state) {
      state.items = [];
    },
  },

  // Respuestas de las operaciones asincrónicas
  extraReducers: (builder) => {
    builder
      .addCase(addToCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(addToCart.fulfilled, (state, action) => {
        state.loading = false;

        const { item, cantidad } = action.payload;

        const existente = state.items.find(
          (actual) =>
            actual.varianteProductoId === item.varianteProductoId
        );

        if (existente) {
          existente.cantidad += cantidad;
        } else {
          state.items.push({ ...item, cantidad });
        }
      })

      .addCase(addToCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      });
  },
});

export const {
  agregarItem,
  actualizarCantidad,
  quitarItem,
  vaciarCarrito,
} = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;

export const selectCartQuantity = createSelector(
  [selectCartItems],
  (items) => items.reduce((total, item) => total + item.cantidad, 0)
);

export const selectCartSubtotal = createSelector(
  [selectCartItems],
  (items) =>
    items.reduce(
      (total, item) => total + item.precioUnitario * item.cantidad,
      0
    )
);

export { STORAGE_KEY };
export default cartSlice.reducer;
