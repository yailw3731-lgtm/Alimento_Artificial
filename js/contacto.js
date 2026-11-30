document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('formContacto');
  if (!form) return;

  const mensajeForm = document.getElementById('mensajeForm');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nombre = document.getElementById('nombre');
    const telefono = document.getElementById('telefono');
    const zona = document.getElementById('zona');
    const producto = document.getElementById('producto');
    const destinatario = document.getElementById('destinatario');
    const mensaje = document.getElementById('mensaje');

    [nombre, telefono, zona].forEach(c => c.classList.remove('campo-error'));

    let valido = true;
    if (nombre.value.trim().length < 3) { nombre.classList.add('campo-error'); valido = false; }
    if (!/^[0-9+\s]{7,15}$/.test(telefono.value.trim())) { telefono.classList.add('campo-error'); valido = false; }
    if (!zona.value) { zona.classList.add('campo-error'); valido = false; }

    if (!valido) {
      mensajeForm.style.color = '#C62828';
      mensajeForm.textContent = 'Revisa los campos marcados en rojo.';
      return;
    }

    const equipo = window.EQUIPO || {};
    const persona = equipo[destinatario ? destinatario.value : 'equipo'] || { corto: 'equipo', whatsapp: '59170000000' };

    const texto =
      `Hola ${persona.corto}, soy ${nombre.value.trim()} (${telefono.value.trim()}) de ${zona.value}.\n` +
      `Quiero cotizar o adquirir: ${producto.value}.\n` +
      (mensaje.value.trim() ? `Detalle: ${mensaje.value.trim()}` : '');

    mensajeForm.style.color = '#2E7D32';
    mensajeForm.textContent = `Abriendo WhatsApp para escribirle a ${persona.corto}...`;
    window.open(`https://wa.me/${persona.whatsapp}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
    form.reset();
  });
});
