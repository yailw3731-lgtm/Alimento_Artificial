document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Menú móvil ---------- */
  const botonMenu = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.menu');
  if (botonMenu && menu) {
    botonMenu.addEventListener('click', () => menu.classList.toggle('abierto'));
    menu.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => menu.classList.remove('abierto'))
    );
  }

  /* ---------- Aparecer al hacer scroll ---------- */
  const elementos = document.querySelectorAll(
    '.tarjeta, .paso, .producto, .mes, .cita, .miembro, .caja-grafico, .cifra-clara'
  );
  elementos.forEach(el => el.classList.add('revelar'));

  if ('IntersectionObserver' in window) {
    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach(entrada => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('visible');
          observador.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.12 });
    elementos.forEach(el => observador.observe(el));
  } else {
    elementos.forEach(el => el.classList.add('visible'));
  }

  /* ---------- Contadores animados ---------- */
  const contadores = document.querySelectorAll('[data-contador]');
  const animarContador = (el) => {
    const meta = parseInt(el.dataset.contador, 10);
    const sufijo = el.dataset.sufijo || '';
    const duracion = 1500;
    const inicio = performance.now();
    const paso = (ahora) => {
      const progreso = Math.min((ahora - inicio) / duracion, 1);
      el.textContent = Math.round(meta * progreso) + sufijo;
      if (progreso < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };

  if ('IntersectionObserver' in window) {
    const obsContadores = new IntersectionObserver((entradas) => {
      entradas.forEach(entrada => {
        if (entrada.isIntersecting) {
          animarContador(entrada.target);
          obsContadores.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.5 });
    contadores.forEach(c => obsContadores.observe(c));
  } else {
    contadores.forEach(animarContador);
  }

  /* ---------- Filtro de meses (calendario.html) ---------- */
  const botonesMes = document.querySelectorAll('[data-mes-filtro]');
  const fichasMes = document.querySelectorAll('.mes');
  botonesMes.forEach(boton => {
    boton.addEventListener('click', () => {
      botonesMes.forEach(b => b.classList.remove('activo'));
      boton.classList.add('activo');
      const filtro = boton.dataset.mesFiltro;
      fichasMes.forEach(ficha => {
        const mostrar = filtro === 'todos' || ficha.classList.contains(filtro);
        ficha.classList.toggle('oculto', !mostrar);
      });
    });
  });

});