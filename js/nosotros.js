document.addEventListener('DOMContentLoaded', () => {
  if (!window.EQUIPO) return;

  document.querySelectorAll('.btn-escribir').forEach(boton => {
    boton.addEventListener('click', () => {
      const persona = window.EQUIPO[boton.dataset.id];
      if (!persona) return;

      const caja = boton.closest('.miembro').querySelector('.mensaje-miembro');
      const texto = caja.value.trim() ||
        'Quiero cotizar o adquirir forraje hidropónico y bloques multinutricionales para mi ganado.';

      const mensaje = `Hola ${persona.corto}! ${texto}`;
      window.open(
        `https://wa.me/${persona.whatsapp}?text=${encodeURIComponent(mensaje)}`,
        '_blank', 'noopener'
      );
    });
  });
});
