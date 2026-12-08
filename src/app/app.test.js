import { describe, it, expect } from 'vitest';

describe('Validaciones básicas de la aplicación', () => {
  it('calcula correctamente el subtotal de productos en el carrito', () => {
    const items = [
      { precio: 15000, cantidad: 2 },
      { precio: 8500, cantidad: 1 },
    ];
    const total = items.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
    expect(total).toBe(38500);
  });

  it('valida que un email tenga formato correcto', () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    expect(emailRegex.test('usuario@viraloutfits.com')).toBe(true);
    expect(emailRegex.test('correo-invalido')).toBe(false);
  });

  it('filtra productos disponibles con stock mayor a cero', () => {
    const productos = [
      { nombre: 'Remera Oversize', stock: 5 },
      { nombre: 'Buzo Hoodie', stock: 0 },
    ];
    const disponibles = productos.filter((p) => p.stock > 0);
    expect(disponibles).toHaveLength(1);
    expect(disponibles[0].nombre).toBe('Remera Oversize');
  });
});