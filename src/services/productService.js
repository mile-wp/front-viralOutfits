import { getJson, USE_MOCK } from './api';

// GET /api/productos?page&size&sort&filtros -> Page<ProductoResponseDTO>
export const getProductos = async ({
  page = 0,
  size = 12,
  sort = 'nombre,asc',
  filtros = {},
} = {}) => {
  const params = new URLSearchParams({ page, size, sort });

  Object.entries(filtros).forEach(([k, v]) => {
    if (Array.isArray(v)) v.forEach((x) => params.append(k, x)); // ?talle=M&talle=L
    else if (v !== '' && v != null) params.append(k, v);
  });

  return getJson(null, `/api/productos?${params}`);
};

// GET /api/productos/{id} -> ProductoResponseDTO
export const getProductoById = async (id) => {
  if (!USE_MOCK) return getJson(null, `/api/productos/${id}`);
  const productos = await getJson('products.json', '/api/productos');
  const producto = productos.find((p) => p.id === Number(id));
  if (!producto) throw new Error('Producto no encontrado');
  return producto;
};

// Pocos productos, como array (Home, detalle, cuenta). El back limita size a 50.
export const getProductosLista = async () => {
  const pagina = await getProductos({ size: 50, sort: 'id,desc' });
  return pagina.content;
};

export const getProductosNuevos = async () => {
  const pagina = await getProductos({ size: 8, sort: 'id,desc' });
  return pagina.content;
};
