const imagenes = Array.from(document.querySelectorAll('.galeria .pieza img'));
const visor = document.getElementById('visor');
const visorImg = document.getElementById('visorImg');
const visorMarco = document.getElementById('visorMarco');
const visorTitulo = document.getElementById('visorTitulo');
const visorDesc = document.getElementById('visorDesc');
const visorContador = document.getElementById('visorContador');
const visorContenido = document.querySelector('.visor-contenido');
const visorMeta = document.querySelector('.visor-meta');
let indiceActual = 0;

let escala = 1;
let posX = 0;
let posY = 0;
let arrastrando = false;
let seMovio = false;

function aplicarTransformacion(suave = false) {
  if (!visorImg || !visorMarco || !visor) return;
  visorImg.style.transition = suave ? 'transform 140ms ease-out' : 'none';
  visorImg.style.transform = `translate3d(${posX}%, ${posY}%, 0) scale(${escala})`;
  visorMarco.classList.toggle('zoom-activo', escala > 1);
  visor.classList.toggle('en-zoom', escala > 1);
}

function reiniciarZoom() {
  escala = 1;
  posX = 0;
  posY = 0;
  visor?.classList.remove('en-zoom');
  aplicarTransformacion();
}

function mostrarImagen(indice) {
  if (!imagenes.length || !visorImg) return;
  indiceActual = (indice + imagenes.length) % imagenes.length;
  const img = imagenes[indiceActual];

  visorImg.src = img.src;
  visorImg.alt = img.alt || '';

  const titulo = (img.dataset.titulo || img.alt || 'TITULO').trim();
  const dimsManual = (img.dataset.dims || '').trim();
  const dimsAuto = (img.naturalWidth && img.naturalHeight)
    ? `${img.naturalWidth}x${img.naturalHeight}`
    : 'DIMENSIONES DE LA IMAGEN';
  const dims = dimsManual || dimsAuto;

  if (visorTitulo) {
    visorTitulo.textContent = `${titulo} | (${dims})`;
  }
  if (visorDesc) {
    visorDesc.textContent = img.dataset.desc || '';
  }

  const indiceAlCargar = indiceActual;
visorImg.onload = () => {
  if (indiceAlCargar !== indiceActual) return;
  if (!img.dataset.dims && visorTitulo && visorImg.naturalWidth && visorImg.naturalHeight) {
    visorTitulo.textContent = `${titulo} | (${visorImg.naturalWidth}x${visorImg.naturalHeight})`;
  }
  requestAnimationFrame(alinearMetaConImagen);
};

reiniciarZoom();
}

function alinearMetaConImagen() {
  if (!visorImg || !visorMeta || !visorContenido) return;
  if (escala !== 1) {
    visorMeta.style.paddingLeft = '';
    return;
  }

  const imgRect = visorImg.getBoundingClientRect();
  const contRect = visorContenido.getBoundingClientRect();
  const offsetIzq = Math.max(0, Math.round(imgRect.left - contRect.left));

  visorMeta.style.paddingLeft = `${offsetIzq}px`;
}

function abrirVisor(indice) {
  if (!visor) return;
  mostrarImagen(indice);
  visor.classList.add('activo');
  requestAnimationFrame(alinearMetaConImagen);
  document.body.style.overflow = 'hidden';
}

function cerrarVisor() {
  if (!visor) return;
  visor.classList.remove('activo');
  visor.classList.remove('en-zoom');
  document.body.style.overflow = '';
  reiniciarZoom();
}

imagenes.forEach((img, idx) => {
  img.addEventListener('click', () => abrirVisor(idx));
});

const irPrev = (e) => { e.stopPropagation(); mostrarImagen(indiceActual - 1); };
const irNext = (e) => { e.stopPropagation(); mostrarImagen(indiceActual + 1); };

document.getElementById('btnPrev')?.addEventListener('click', irPrev);
document.getElementById('btnNext')?.addEventListener('click', irNext);
document.getElementById('btnPrevLat')?.addEventListener('click', irPrev);
document.getElementById('btnNextLat')?.addEventListener('click', irNext);
document.getElementById('btnCerrar')?.addEventListener('click', cerrarVisor);

visor?.addEventListener('click', (e) => {
  if (seMovio) {
    seMovio = false;
    return;
  }

  const esBoton = e.target.closest('.flecha-lateral, #btnPrev, #btnNext, #btnCerrar');
  const esTexto = e.target.closest('.visor-meta, #visorTitulo, #visorDesc');
  const esObra = e.target.closest('#visorImg');

  if (!esBoton && !esTexto && !esObra) {
    cerrarVisor();
  }
});

document.addEventListener('keydown', (e) => {
  if (!visor?.classList.contains('activo')) return;
  if (e.key === 'Escape') cerrarVisor();
  if (e.key === 'ArrowLeft') mostrarImagen(indiceActual - 1);
  if (e.key === 'ArrowRight') mostrarImagen(indiceActual + 1);
});

let punteroX = 0;
let punteroY = 0;

visorImg?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (seMovio) {
    seMovio = false;
    return;
  }
  if (escala === 1) {
    escala = 1.5;
  } else {
    escala = 1;
    posX = 0;
    posY = 0;
  }
  aplicarTransformacion(true);
});

visorMarco?.addEventListener('wheel', (e) => {
  e.preventDefault();
  const delta = e.deltaY < 0 ? 0.25 : -0.25;
  escala = Math.min(Math.max(1, Number((escala + delta).toFixed(2))), 4);
  if (escala === 1) {
    posX = 0;
    posY = 0;
  }
  aplicarTransformacion(false);
}, { passive: false });

visorMarco?.addEventListener('mousedown', (e) => {
  if (escala <= 1 || e.button !== 0) return;
  arrastrando = true;
  seMovio = false;
  punteroX = e.clientX;
  punteroY = e.clientY;
  visorMarco.classList.add('arrastrando');
});

window.addEventListener('mousemove', (e) => {
  if (!arrastrando) return;
  const dx = e.clientX - punteroX;
  const dy = e.clientY - punteroY;
  if (Math.hypot(dx, dy) > 3) seMovio = true;
  punteroX = e.clientX;
  punteroY = e.clientY;

  const rect = visorMarco.getBoundingClientRect();
  const limite = ((escala - 1) * 50);
  posX = Math.max(-limite, Math.min(limite, posX + (dx / Math.max(rect.width, 1)) * 100));
  posY = Math.max(-limite, Math.min(limite, posY + (dy / Math.max(rect.height, 1)) * 100));
  aplicarTransformacion(false);
});

function soltarArrastre() {
  if (!arrastrando) return;
  arrastrando = false;
  visorMarco?.classList.remove('arrastrando');
  setTimeout(() => { seMovio = false; }, 0);
}

window.addEventListener('mouseup', soltarArrastre);
window.addEventListener('blur', soltarArrastre);

window.addEventListener('resize', () => {
  if (visor?.classList.contains('activo')) {
    requestAnimationFrame(alinearMetaConImagen);
  }
});

