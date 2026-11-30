document.addEventListener('DOMContentLoaded', () => {
  if (typeof Chart === 'undefined') return;

  const meses = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
  const nombresMeses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

  // Pasto natural disponible por mes (% de lo que necesita el ganado). Estimación del equipo.
  const pastoInicial = [75, 100, 100, 75, 50, 25, 5, 5, 5, 25, 25, 50];
  const tempMin = [3, 3, 2, 0, -3, -5, -6, -4, -2, 0, 1, 2]; // aproximada en El Alto

  // Cuántos puntos de disponibilidad aporta cada combinación de alimento artificial (supuesto del equipo)
  const aporteEscenario = { 'ninguno': 0, 'fvh': 25, 'fvh-bloques': 45, 'completo': 60 };

  const nivelDe = (disponible) => 1 + 4 * (1 - Math.min(100, Math.max(0, disponible)) / 100);
  const colorNivel = (n) => {
    n = Math.round(n);
    if (n <= 2) return '#43A047';
    if (n === 3) return '#F9A825';
    if (n === 4) return '#EF6C00';
    return '#C62828';
  };
  const etiquetaNivel = (n) => {
    n = Math.round(n);
    return ['', 'Abundante', 'Buena', 'Atención', 'Escasez alta', 'Crítico'][n];
  };

  Chart.defaults.font.family = "'Open Sans', sans-serif";

  const opcionesEscasez = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => 'Nivel ' + ctx.parsed.y.toFixed(1) + ' · ' + etiquetaNivel(ctx.parsed.y)
        }
      }
    },
    scales: {
      y: { min: 0, max: 5, ticks: { stepSize: 1 }, title: { display: true, text: 'Nivel de escasez' } }
    },
    animation: { duration: 900, easing: 'easeOutQuart' }
  };

  /* ================= GRÁFICOS ESTÁTICOS (index, mercado) ================= */
  const escasezBase = pastoInicial.map(p => +nivelDe(p).toFixed(1));

  const resumen = document.getElementById('graficoResumen');
  if (resumen) {
    new Chart(resumen, {
      type: 'bar',
      data: { labels: meses, datasets: [{ data: escasezBase, backgroundColor: escasezBase.map(colorNivel), borderRadius: 8 }] },
      options: opcionesEscasez
    });
  }

  const graficoTemp = document.getElementById('graficoTemperatura');
  if (graficoTemp) {
    new Chart(graficoTemp, {
      type: 'line',
      data: {
        labels: meses,
        datasets: [{
          label: 'Temp. mínima (°C)', data: tempMin,
          borderColor: '#1565C0', backgroundColor: 'rgba(21,101,192,.15)',
          fill: true, tension: 0.35, pointRadius: 5, pointBackgroundColor: '#1565C0'
        }]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: { y: { title: { display: true, text: '°C' } } },
        animation: { duration: 1400 }
      }
    });
  }

  const graficoConocimiento = document.getElementById('graficoConocimiento');
  if (graficoConocimiento) {
    new Chart(graficoConocimiento, {
      type: 'doughnut',
      data: {
        labels: ['Definitivamente no (80 %)', 'Probablemente no (15 %)', 'Indeciso (5 %)'],
        datasets: [{ data: [80, 15, 5], backgroundColor: ['#C62828', '#EF6C00', '#F9A825'] }]
      },
      options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
    });
  }

  const graficoCompra = document.getElementById('graficoCompra');
  if (graficoCompra) {
    new Chart(graficoCompra, {
      type: 'doughnut',
      data: {
        labels: ['Definitivamente sí (55 %)', 'Probablemente sí (30 %)', 'Indeciso (10 %)', 'Probablemente no (5 %)'],
        datasets: [{ data: [55, 30, 10, 5], backgroundColor: ['#2E7D32', '#81C784', '#F9A825', '#EF6C00'] }]
      },
      options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
    });
  }

  /* ================= SIMULADOR INTERACTIVO (calendario) ================= */
  const lienzoEscasez = document.getElementById('graficoMeses');
  const contSliders = document.getElementById('slidersMeses');
  if (!lienzoEscasez || !contSliders) return;

  const lienzoDisp = document.getElementById('graficoDisponibilidad');
  const contKpis = document.getElementById('kpis');
  const sliderCobertura = document.getElementById('cobertura');
  const valorCobertura = document.getElementById('valorCobertura');
  const botonesEscenario = document.querySelectorAll('.escenario');
  const btnReiniciar = document.getElementById('btnReiniciar');
  const fichas = document.querySelectorAll('.mes');

  let pasto = [...pastoInicial];
  let escenario = 'ninguno';
  let cobertura = 100;

  // Crear un deslizador por mes
  meses.forEach((mes, i) => {
    const fila = document.createElement('label');
    fila.className = 'slider-mes';
    fila.innerHTML =
      `<span>${mes}</span>` +
      `<input type="range" min="0" max="100" step="5" value="${pasto[i]}" data-i="${i}" aria-label="Pasto natural en ${nombresMeses[i]}">` +
      `<output>${pasto[i]}%</output>`;
    contSliders.appendChild(fila);
  });

  const graficoEscasez = new Chart(lienzoEscasez, {
    type: 'bar',
    data: { labels: meses, datasets: [{ data: [], backgroundColor: [], borderRadius: 8 }] },
    options: opcionesEscasez
  });

  const graficoDisp = lienzoDisp ? new Chart(lienzoDisp, {
    type: 'line',
    data: {
      labels: meses,
      datasets: [
        { label: 'Pasto natural', data: [], borderColor: '#8D6E63', backgroundColor: 'rgba(141,110,99,.15)', fill: true, tension: 0.3, borderDash: [6, 4], pointRadius: 4 },
        { label: 'Con alimento artificial', data: [], borderColor: '#2E7D32', backgroundColor: 'rgba(46,125,50,.2)', fill: true, tension: 0.3, pointRadius: 4 },
        { label: 'Lo que necesita el ganado (100 %)', data: Array(12).fill(100), borderColor: '#C62828', borderWidth: 2, pointRadius: 0, fill: false }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: 'bottom' } },
      scales: { y: { min: 0, max: 110, title: { display: true, text: '% del requerimiento' } } },
      animation: { duration: 700 }
    }
  }) : null;

  function actualizar() {
    const aporte = aporteEscenario[escenario] * cobertura / 100;
    const disponible = pasto.map(p => Math.min(100, p + aporte));
    const niveles = disponible.map(d => +nivelDe(d).toFixed(1));

    // Gráfico de escasez
    graficoEscasez.data.datasets[0].data = niveles;
    graficoEscasez.data.datasets[0].backgroundColor = niveles.map(colorNivel);
    graficoEscasez.update();

    // Gráfico de disponibilidad
    if (graficoDisp) {
      graficoDisp.data.datasets[0].data = pasto;
      graficoDisp.data.datasets[1].data = disponible;
      graficoDisp.update();
    }

    // Indicadores
    const max = Math.max(...niveles);
    const mesPeor = nombresMeses[niveles.indexOf(max)];
    const promedio = niveles.reduce((a, b) => a + b, 0) / 12;
    const mesesCriticos = niveles.filter(n => n >= 3.5).length;
    const lecheMax = (max - 1) * 0.45; // 4 niveles x 0,45 = 1,8 L/vaca/día en el peor caso

    if (contKpis) {
      contKpis.innerHTML =
        `<div class="kpi ${max >= 4.5 ? 'alerta' : ''}"><span class="kpi-valor">${mesPeor}</span><small>Mes más crítico (nivel ${max.toFixed(1)})</small></div>` +
        `<div class="kpi"><span class="kpi-valor">${promedio.toFixed(1)}</span><small>Nivel promedio del año</small></div>` +
        `<div class="kpi ${mesesCriticos >= 4 ? 'alerta' : ''}"><span class="kpi-valor">${mesesCriticos}</span><small>Meses con escasez alta o crítica</small></div>` +
        `<div class="kpi"><span class="kpi-valor">${lecheMax.toFixed(1)} L</span><small>Leche perdida por vaca/día en el peor mes (estimado)</small></div>`;
    }

    // Fichas de cada mes
    fichas.forEach(ficha => {
      const i = nombresMeses.indexOf(ficha.dataset.mes);
      if (i < 0) return;
      const nivel = Math.round(niveles[i]);
      for (let n = 1; n <= 5; n++) ficha.classList.remove('nivel-' + n);
      ficha.classList.add('nivel-' + nivel);
      ficha.dataset.nivel = nivel;
      const insignia = ficha.querySelector('.badge');
      if (insignia) insignia.textContent = `Nivel ${niveles[i].toFixed(1)} · ${etiquetaNivel(niveles[i])}`;
    });
  }

  // Deslizadores de pasto por mes
  contSliders.addEventListener('input', (e) => {
    if (!e.target.matches('input[type="range"]')) return;
    const i = parseInt(e.target.dataset.i, 10);
    pasto[i] = parseInt(e.target.value, 10);
    e.target.nextElementSibling.textContent = pasto[i] + '%';
    actualizar();
  });

  // Botones de escenario
  botonesEscenario.forEach(boton => {
    boton.addEventListener('click', () => {
      botonesEscenario.forEach(b => b.classList.remove('activo'));
      boton.classList.add('activo');
      escenario = boton.dataset.escenario;
      actualizar();
    });
  });

  // Cobertura del hato
  if (sliderCobertura) {
    sliderCobertura.addEventListener('input', () => {
      cobertura = parseInt(sliderCobertura.value, 10);
      valorCobertura.textContent = cobertura + '%';
      actualizar();
    });
  }

  // Reiniciar
  if (btnReiniciar) {
    btnReiniciar.addEventListener('click', () => {
      pasto = [...pastoInicial];
      escenario = 'ninguno';
      cobertura = 100;
      contSliders.querySelectorAll('input').forEach((inp, i) => {
        inp.value = pasto[i];
        inp.nextElementSibling.textContent = pasto[i] + '%';
      });
      botonesEscenario.forEach(b => b.classList.toggle('activo', b.dataset.escenario === 'ninguno'));
      if (sliderCobertura) { sliderCobertura.value = 100; valorCobertura.textContent = '100%'; }
      actualizar();
    });
  }

  actualizar();
});
