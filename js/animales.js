document.addEventListener('DOMContentLoaded', () => {
  const selector = document.getElementById('selectorAnimal');
  const lienzo = document.getElementById('graficoAnimal');
  const ficha = document.getElementById('fichaAnimal');
  if (!selector || !lienzo || !ficha || typeof Chart === 'undefined') return;

  const ejes = ['Proteína', 'Energía', 'Minerales', 'Fibra', 'Forraje verde'];

  // Niveles de necesidad de 1 a 5: estimación del equipo con base en la monografía y en nutrición animal básica.
  const animales = {
    vaca: {
      nombre: 'Vaca lechera',
      niveles: [5, 5, 4, 3, 5],
      color: '#2E7D32',
      masNecesita: 'Más proteína, energía y forraje verde. Es el animal que más alimento necesita porque produce leche todos los días.',
      principal: 'Forraje verde hidropónico de cebada',
      complemento: 'Bloque multinutricional (energía y minerales)',
      racion: '8 kg de FVH + 0,3 kg de bloque por vaca al día',
      cuando: 'De junio a noviembre; con más fuerza en vacas recién paridas.',
      cuidado: 'Introduce el bloque de a poco (7 a 10 días). El FVH no reemplaza todo: necesita fibra de heno o pasto seco.'
    },
    cria: {
      nombre: 'Terneros y crías',
      niveles: [5, 4, 5, 2, 4],
      color: '#00897B',
      masNecesita: 'Más proteína y minerales para crecer fuerte; poca fibra al principio.',
      principal: 'FVH picado en porciones pequeñas',
      complemento: 'Sales minerales',
      racion: '1 a 2 kg de FVH al día según edad y peso, más sales minerales',
      cuando: 'Desde el destete hasta que el pasto vuelva a rebrotar.',
      cuidado: 'No les des bloques con urea mientras son terneros jóvenes que aún no rumian bien. Consulta al veterinario.'
    },
    engorde: {
      nombre: 'Bovino de engorde',
      niveles: [3, 5, 3, 4, 3],
      color: '#EF6C00',
      masNecesita: 'Más energía (melaza y cereales) para ganar peso antes de llevarlo a la feria.',
      principal: 'Bloques energéticos con melaza',
      complemento: 'FVH como suplemento verde',
      racion: '6 kg de FVH + 0,25 kg de bloque por animal al día',
      cuando: 'Las 8 a 10 semanas antes de venderlo.',
      cuidado: 'Evita cambios bruscos de dieta para que no se altere el rumen.'
    },
    oveja: {
      nombre: 'Oveja',
      niveles: [4, 3, 5, 4, 3],
      color: '#6A1B9A',
      masNecesita: 'Más minerales y proteína, sobre todo en la gestación y la lactancia.',
      principal: 'Bloque multinutricional',
      complemento: 'FVH en poca cantidad',
      racion: '1,5 kg de FVH + 0,1 kg de bloque por oveja al día',
      cuando: 'Último tercio de la gestación y primeras semanas de lactancia.',
      cuidado: 'Las ovejas son sensibles al cobre: usa sales minerales hechas para ovinos.'
    },
    llama: {
      nombre: 'Llama y alpaca',
      niveles: [3, 3, 3, 5, 3],
      color: '#8D6E63',
      masNecesita: 'Más fibra y bloques de lamedura. Comen poco y aprovechan bien los pastos secos.',
      principal: 'Bloque multinutricional',
      complemento: 'FVH como apoyo',
      racion: '2 kg de FVH + 0,1 kg de bloque por animal al día',
      cuando: 'De julio a octubre, y en la preñez.',
      cuidado: 'Ten siempre agua limpia y acostúmbralas al bloque poco a poco.'
    }
  };

  const grafico = new Chart(lienzo, {
    type: 'radar',
    data: {
      labels: ejes,
      datasets: [{
        label: 'Necesidad (1 a 5)',
        data: animales.vaca.niveles,
        backgroundColor: 'rgba(46,125,50,.25)',
        borderColor: animales.vaca.color,
        pointBackgroundColor: animales.vaca.color,
        borderWidth: 3
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: { r: { min: 0, max: 5, ticks: { stepSize: 1 } } },
      animation: { duration: 700 }
    }
  });

  function mostrar(id) {
    const a = animales[id];
    if (!a) return;

    grafico.data.datasets[0].data = a.niveles;
    grafico.data.datasets[0].borderColor = a.color;
    grafico.data.datasets[0].pointBackgroundColor = a.color;
    grafico.data.datasets[0].backgroundColor = a.color + '40';
    grafico.update();

    ficha.innerHTML =
      `<h3>${a.nombre}</h3>` +
      `<p class="destacado"><strong>Lleva más:</strong> ${a.masNecesita}</p>` +
      `<ul class="lista-check">` +
      `<li><strong>Producto principal:</strong> ${a.principal}</li>` +
      `<li><strong>Complemento:</strong> ${a.complemento}</li>` +
      `<li><strong>Ración referencial:</strong> ${a.racion}</li>` +
      `<li><strong>Cuándo:</strong> ${a.cuando}</li>` +
      `</ul>` +
      `<p class="cuidado"><strong>Ojo:</strong> ${a.cuidado}</p>`;
  }

  selector.addEventListener('click', (e) => {
    const boton = e.target.closest('[data-animal]');
    if (!boton) return;
    selector.querySelectorAll('.filtro').forEach(b => b.classList.remove('activo'));
    boton.classList.add('activo');
    mostrar(boton.dataset.animal);
  });

  mostrar('vaca');
});
