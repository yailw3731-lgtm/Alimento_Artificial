document.addEventListener('DOMContentLoaded', () => {
  const botones = document.querySelectorAll('[data-filtro]');
  const productos = document.querySelectorAll('.producto');
  const buscador = document.getElementById('buscador');
  const sinResultados = document.getElementById('sinResultados');

  let categoriaActual = 'todos';

  const normalizar = (texto) =>
    texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const aplicarFiltros = () => {
    const busqueda = normalizar(buscador ? buscador.value.trim() : '');
    let visibles = 0;

    productos.forEach(producto => {
      const coincideCategoria =
        categoriaActual === 'todos' || producto.dataset.categoria === categoriaActual;
      const coincideTexto = normalizar(producto.dataset.nombre).includes(busqueda);
      const mostrar = coincideCategoria && coincideTexto;
      producto.classList.toggle('oculto', !mostrar);
      if (mostrar) visibles++;
    });

    if (sinResultados) sinResultados.hidden = visibles !== 0;
  };

  botones.forEach(boton => {
    boton.addEventListener('click', () => {
      botones.forEach(b => b.classList.remove('activo'));
      boton.classList.add('activo');
      categoriaActual = boton.dataset.filtro;
      aplicarFiltros();
    });
  });

  if (buscador) buscador.addEventListener('input', aplicarFiltros);
});