document.addEventListener('DOMContentLoaded', () => {
  const cuerpo = document.getElementById('cuerpoPrecios');
  const lienzo = document.getElementById('graficoCompetencia');
  if (!cuerpo || !lienzo || typeof Chart === 'undefined') return;

  const CLAVE = 'fa_competencia_v1';

  // Nuestros precios (Bs por kg), los mismos del catálogo
  const nuestros = [
    { empresa: 'Forraje Andino', producto: 'Forraje verde hidropónico', precio: 2.2 },
    { empresa: 'Forraje Andino', producto: 'Bloque multinutricional', precio: 4.5 },
    { empresa: 'Forraje Andino', producto: 'Ensilaje de avena', precio: 1.5 }
  ];

  // Datos iniciales. Los precios marcados como "ejemplo" son referenciales: reemplázalos con los de la feria.
  const base = [
    { id: 'emapa', empresa: 'EMAPA (empresa estatal)', producto: 'Alimento para ganado bovino', precio: null, estado: 'pendiente' },
    { id: 'e1', empresa: 'Balanceado del oriente (tienda veterinaria)', producto: 'Alimento balanceado', precio: 3.8, estado: 'ejemplo' },
    { id: 'e2', empresa: 'Feria agropecuaria (Río Seco)', producto: 'Heno de cebada', precio: 2.5, estado: 'ejemplo' },
    { id: 'e3', empresa: 'Feria agropecuaria (Río Seco)', producto: 'Alfalfa seca', precio: 3.2, estado: 'ejemplo' },
    { id: 'e4', empresa: 'Casa agropecuaria (El Alto)', producto: 'Bloque multinutricional', precio: 6.5, estado: 'ejemplo' },
    { id: 'e5', empresa: 'Casa agropecuaria (El Alto)', producto: 'Sales minerales', precio: 7.0, estado: 'ejemplo' }
  ];

  let registros;
  let actualizado = null;

  function cargar() {
    try {
      const guardado = JSON.parse(localStorage.getItem(CLAVE));
      if (guardado && Array.isArray(guardado.registros)) {
        registros = guardado.registros;
        actualizado = guardado.actualizado || null;
        return;
      }
    } catch (e) { /* sin almacenamiento disponible */ }
    registros = base.map(r => ({ ...r }));
  }

  function guardar() {
    actualizado = new Date().toLocaleString('es-BO');
    try {
      localStorage.setItem(CLAVE, JSON.stringify({ registros, actualizado }));
    } catch (e) { /* ignorar */ }
  }

  const escapar = (t) => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bs = (n) => 'Bs ' + n.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const etiquetaEstado = { ejemplo: 'Ejemplo', observado: 'Observado', pendiente: 'Por verificar', nuestro: 'Nuestro' };
  const colorEstado = { ejemplo: '#EF6C00', observado: '#1565C0', pendiente: '#90A4AE', nuestro: '#2E7D32' };

  /* ---------- Gráfico ---------- */
  const grafico = new Chart(lienzo, {
    type: 'bar',
    data: { labels: [], datasets: [{ data: [], backgroundColor: [], borderRadius: 6 }] },
    options: {
      indexAxis: 'y',
      responsive: true,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (ctx) => bs(ctx.parsed.x) + ' por kg' } }
      },
      scales: { x: { beginAtZero: true, title: { display: true, text: 'Bs por kg' } } },
      animation: { duration: 600 }
    }
  });

  function dibujar() {
    // Tabla
    const filas = [];
    nuestros.forEach(n => {
      filas.push(
        `<tr><td>${escapar(n.empresa)}</td><td>${escapar(n.producto)}</td><td>${bs(n.precio)}</td>` +
        `<td><span class="estado nuestro">Nuestro</span></td><td></td></tr>`
      );
    });
    registros.forEach(r => {
      filas.push(
        `<tr><td>${escapar(r.empresa)}</td><td>${escapar(r.producto)}</td>` +
        `<td>${r.precio === null ? '—' : bs(r.precio)}</td>` +
        `<td><span class="estado ${r.estado}">${etiquetaEstado[r.estado] || ''}</span></td>` +
        `<td><button class="btn-mini" data-accion="editar" data-id="${escapar(r.id)}">Poner precio</button> ` +
        `<button class="btn-mini peligro" data-accion="borrar" data-id="${escapar(r.id)}">Quitar</button></td></tr>`
      );
    });
    cuerpo.innerHTML = filas.join('');

    // Datos del gráfico (solo los que tienen precio), ordenados de menor a mayor
    const puntos = [
      ...nuestros.map(n => ({ etiqueta: n.producto + ' · Nosotros', precio: n.precio, estado: 'nuestro' })),
      ...registros.filter(r => r.precio !== null).map(r => ({ etiqueta: r.producto + ' · ' + r.empresa, precio: r.precio, estado: r.estado }))
    ].sort((a, b) => a.precio - b.precio);

    grafico.data.labels = puntos.map(p => p.etiqueta);
    grafico.data.datasets[0].data = puntos.map(p => p.precio);
    grafico.data.datasets[0].backgroundColor = puntos.map(p => colorEstado[p.estado]);
    grafico.update();

    // Indicadores
    const precios = registros.filter(r => r.precio !== null).map(r => r.precio);
    const kMin = document.getElementById('kpiMin');
    const kProm = document.getElementById('kpiProm');
    const kDif = document.getElementById('kpiDif');
    const kFecha = document.getElementById('ultimaActualizacion');

    if (precios.length) {
      const prom = precios.reduce((a, b) => a + b, 0) / precios.length;
      const pct = (nuestros[0].precio / prom - 1) * 100;
      kMin.textContent = bs(Math.min(...precios));
      kProm.textContent = bs(prom);
      kDif.textContent = Math.abs(pct).toFixed(0) + ' % ' + (pct <= 0 ? 'más barato' : 'más caro');
    } else {
      kMin.textContent = '—'; kProm.textContent = '—'; kDif.textContent = '—';
    }
    kFecha.textContent = actualizado ? 'Última actualización: ' + actualizado : 'Datos iniciales (ejemplos del equipo)';
  }

  /* ---------- Eventos ---------- */
  document.getElementById('formPrecio').addEventListener('submit', (e) => {
    e.preventDefault();
    const empresa = document.getElementById('empresaPrecio').value.trim();
    const producto = document.getElementById('productoPrecio').value.trim();
    const precio = parseFloat(document.getElementById('valorPrecio').value);
    const msj = document.getElementById('mensajePrecio');

    if (empresa.length < 2 || producto.length < 2 || !(precio > 0)) {
      msj.style.color = '#C62828';
      msj.textContent = 'Completa la empresa, el producto y un precio mayor a 0.';
      return;
    }
    registros.push({ id: 'u' + Date.now(), empresa, producto, precio, estado: 'observado' });
    guardar();
    dibujar();
    msj.style.color = '#2E7D32';
    msj.textContent = 'Precio agregado. El gráfico ya se actualizó.';
    e.target.reset();
  });

  cuerpo.addEventListener('click', (e) => {
    const boton = e.target.closest('[data-accion]');
    if (!boton) return;
    const id = boton.dataset.id;
    const i = registros.findIndex(r => r.id === id);
    if (i < 0) return;

    if (boton.dataset.accion === 'borrar') {
      registros.splice(i, 1);
    } else {
      const valor = prompt('Precio observado en Bs por kg para "' + registros[i].producto + '":', registros[i].precio ?? '');
      const numero = parseFloat(String(valor).replace(',', '.'));
      if (!(numero > 0)) return;
      registros[i].precio = numero;
      registros[i].estado = 'observado';
    }
    guardar();
    dibujar();
  });

  document.getElementById('btnReiniciarPrecios').addEventListener('click', () => {
    registros = base.map(r => ({ ...r }));
    actualizado = null;
    try { localStorage.removeItem(CLAVE); } catch (e) { /* ignorar */ }
    dibujar();
  });

  cargar();
  dibujar();
});
