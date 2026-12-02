import { apiFetch, getJson, USE_MOCK } from './api';

// GET /api/pedidos/mis-pedidos -> PedidoResponseDTO[] (requiere token del usuario logueado)
export const getMisPedidos = () => getJson('orders.json', '/api/pedidos/mis-pedidos');

// El back arma el pedido con el carrito que tiene guardado en la base (/api/carrito), pero el
// front lleva el carrito en Redux. Antes de confirmar se copia el carrito de Redux al back:
// DELETE /api/carrito y POST /api/carrito/items con CarritoItemRequestDTO { varianteProductoId, cantidad }.
const sincronizarCarrito = async (items) => {
  await apiFetch('/api/carrito', { method: 'DELETE' });
  for (const item of items) {
    await apiFetch('/api/carrito/items', {
      method: 'POST',
      body: { varianteProductoId: item.varianteProductoId, cantidad: item.cantidad },
    });
  }
};

// POST /api/pedidos con PedidoRequestDTO { metodoPago, direccionEnvio } -> PedidoResponseDTO
// items: los del carrito de Redux ({ varianteProductoId, cantidad, ... })
export const crearPedido = async (pedido, items) => {
  if (USE_MOCK) return { id: Date.now() % 100000, estadoPedido: 'PENDIENTE', ...pedido };
  await sincronizarCarrito(items);
  return apiFetch('/api/pedidos', { method: 'POST', body: pedido });
};
