document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('formCalculadora');
  const contenido = document.getElementById('resultadoContenido');
  if (!form || !contenido) return;

  // Consumo referencial por animal y por día (kg)
  const consumo = {
    vaca:    { nombre: 'vaca lechera',      fvh: 8,   bloque: 0.3 },
    engorde: { nombre: 'bovino de engorde', fvh: 6,   bloque: 0.25 },
    oveja:   { nombre: 'oveja',             fvh: 1.5, bloque: 0.1 },
    llama:   { nombre: 'llama',             fvh: 2,   bloque: 0.1 }
  };

  // Precios del catálogo (Bs por kg)
  const PRECIO_FVH = 2.2;
  const PRECIO_BLOQUE = 4.5;
  const mesesCriticos = ['Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre'];

  const formato = (n) => n.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const tipo = document.getElementById('tipoGanado').value;
    const cantidad = parseInt(document.getElementById('cantidad').value, 10);
    const dias = parseInt(document.getElementById('dias').value, 10);
    const mes = document.getElementById('mesInicio').value;

    if (!cantidad || cantidad < 1 || !dias || dias < 1) {
      contenido.innerHTML = '<p class="mensaje-form" style="color:#C62828">Ingresa una cantidad y unos días válidos.</p>';
      return;
    }

    const datos = consumo[tipo];
    const kgFvh = datos.fvh * cantidad * dias;
    const kgBloque = datos.bloque * cantidad * dias;
    const costoFvh = kgFvh * PRECIO_FVH;
    const costoBloque = kgBloque * PRECIO_BLOQUE;
    let total = costoFvh + costoBloque;

    // Descuento por volumen del catálogo: 5 % desde 100 kg
    const kgTotal = kgFvh + kgBloque;
    let descuento = 0;
    if (kgTotal >= 100) {
      descuento = total * 0.05;
      total -= descuento;
    }

    const esCritico = mesesCriticos.includes(mes);
    const consejo = esCritico
      ? `${mes} es un mes crítico: conviene asegurar el pedido con anticipación.`
      : `${mes} no es un mes crítico: buen momento para comprar insumos y preparar ensilaje.`;

    const mensajeWA = encodeURIComponent(
      `Hola, quiero cotizar para ${cantidad} ${datos.nombre}(s) durante ${dias} días: ` +
      `${formato(kgFvh)} kg de FVH y ${formato(kgBloque)} kg de bloques (aprox. Bs ${formato(total)}).`
    );

    contenido.innerHTML = `
      <div class="resultado-animado">
        <div class="resultado-fila"><span>Forraje hidropónico</span><strong>${formato(kgFvh)} kg · Bs ${formato(costoFvh)}</strong></div>
        <div class="resultado-fila"><span>Bloques multinutricionales</span><strong>${formato(kgBloque)} kg · Bs ${formato(costoBloque)}</strong></div>
        ${descuento > 0 ? `<div class="resultado-fila"><span>Descuento por volumen (5 %)</span><strong>- Bs ${formato(descuento)}</strong></div>` : ''}
        <p class="resultado-total">Total estimado: Bs ${formato(total)}</p>
        <p class="nota">${consejo}</p>
        <a class="btn btn-principal" target="_blank" rel="noopener"
           href="https://wa.me/59170000000?text=${mensajeWA}">Cotizar por WhatsApp</a>
      </div>`;
  });
});