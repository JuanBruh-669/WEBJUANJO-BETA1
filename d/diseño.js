const DOCUMENTOS_PDF = [
  {
    id: "pdf-1",
    titulo: "DOSSIER 01",
    carpeta: "../DISEÑOS/diseño/0001",
    paginas: 13,
    extension: "jpg",
    portada: "../DISEÑOS/diseño/0001/01.jpg"
  },
  {
    id: "pdf-2",
    titulo: "DOSSIER 02",
    carpeta: "../DISEÑOS/diseño/0002",
    paginas: 18,
    extension: "jpg",
    portada: "../DISEÑOS/diseño/0002/01.jpg"
  },
  {
    id: "pdf-3",
    titulo: "DOSSIER 03",
    carpeta: "../DISEÑOS/diseño/0003",
    paginas: 41,
    extension: "jpg",
    portada: "../DISEÑOS/diseño/0003/01.jpg"
  }
];

const visorPdfWrap = document.getElementById("visorPdfWrap");
const pdfPaginasEl = document.getElementById("pdfPaginas");
const numPaginaEl = document.getElementById("numPagina");

const btnPagAnterior = document.getElementById("btnPagAnterior");
const btnPagSiguiente = document.getElementById("btnPagSiguiente");

const slidebarEl = document.getElementById("pdfSlidebar");
const slidebarPuntoEl = document.getElementById("pdfSlidebarPunto");
const btnFullscreen = document.getElementById("btnFullscreen");

const btnOtroPdf = document.getElementById("btnOtroPdf");
const btnNextPdfPreview = document.getElementById("btnNextPdfPreview");
const pdfNextImg = document.getElementById("pdfNextImg");

let docIndex = 0;
let paginaActual = 1;
let arrastrandoSlide = false;
let hojasEls = [];

function padPag(n) {
  return String(n).padStart(2, "0");
}

function docActual() {
  return DOCUMENTOS_PDF[docIndex];
}

function docSiguiente() {
  return DOCUMENTOS_PDF[(docIndex + 1) % DOCUMENTOS_PDF.length];
}

function actualizarPreviewSiguiente() {
  const sig = docSiguiente();
  if (!sig) return;
  pdfNextImg.src = sig.portada || `${sig.carpeta}/01.${sig.extension || "png"}`;
  pdfNextImg.alt = `Portada de ${sig.titulo}`;
}

function actualizarControles() {
  const total = Math.max(1, docActual().paginas || 1);
  numPaginaEl.textContent = `${paginaActual}/${total}`;

  btnPagAnterior.disabled = paginaActual <= 1;
  btnPagSiguiente.disabled = paginaActual >= total;

  const progreso = total > 1 ? (paginaActual - 1) / (total - 1) : 0;
  slidebarEl.setAttribute("aria-valuemax", String(total));
  slidebarEl.setAttribute("aria-valuenow", String(paginaActual));

  if (window.matchMedia("(max-width: 900px)").matches) {
    slidebarPuntoEl.style.left = `${progreso * 100}%`;
    slidebarPuntoEl.style.top = "50%";
  } else {
    slidebarPuntoEl.style.top = `${progreso * 100}%`;
    slidebarPuntoEl.style.left = "50%";
  }
}

function renderDocumento() {
  const doc = docActual();
  const total = Math.max(1, doc.paginas || 1);
  const ext = doc.extension || "png";

  pdfPaginasEl.innerHTML = "";
  hojasEls = [];

  for (let i = 1; i <= total; i++) {
    const img = document.createElement("img");
    img.className = "pdf-hoja";
    img.src = `${doc.carpeta}/${padPag(i)}.${ext}`;
    img.alt = `${doc.titulo} - Página ${i}`;
    img.loading = i <= 2 ? "eager" : "lazy";
    img.dataset.pagina = String(i);
    pdfPaginasEl.appendChild(img);
    hojasEls.push(img);
  }

  paginaActual = 1;
  visorPdfWrap.scrollTop = 0;
  actualizarControles();
  actualizarPreviewSiguiente();
}

function irAPagina(num, instantaneo = false) {
  const total = Math.max(1, docActual().paginas || 1);
  paginaActual = Math.min(Math.max(1, num), total);
  const target = hojasEls[paginaActual - 1];

  if (target) {
    const centrado = (visorPdfWrap.clientHeight - target.clientHeight) / 2;
    const destinoTop = Math.max(0, target.offsetTop - centrado);

    visorPdfWrap.scrollTo({
      top: destinoTop,
      behavior: instantaneo ? "auto" : "smooth"
    });
  }

  actualizarControles();
}

function cambiarDocumento(delta) {
  if (!DOCUMENTOS_PDF.length) return;
  docIndex = (docIndex + delta + DOCUMENTOS_PDF.length) % DOCUMENTOS_PDF.length;
  renderDocumento();
}

function detectarPaginaVisible() {
  if (arrastrandoSlide || !hojasEls.length) return;
  const wrapRect = visorPdfWrap.getBoundingClientRect();
  const referenciaY = wrapRect.top + wrapRect.height * 0.28;

  let detectada = 1;
  for (let i = 0; i < hojasEls.length; i++) {
    const r = hojasEls[i].getBoundingClientRect();
    if (r.top <= referenciaY) {
      detectada = i + 1;
    } else {
      break;
    }
  }

  if (detectada !== paginaActual) {
    paginaActual = detectada;
    actualizarControles();
  }
}

function moverConSlidebar(clientX, clientY) {
  const rect = slidebarEl.getBoundingClientRect();
  const total = Math.max(1, docActual().paginas || 1);
  const ratio = window.matchMedia("(max-width: 900px)").matches
    ? Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
    : Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));

  const destino = Math.round(ratio * (total - 1)) + 1;
  if (destino !== paginaActual) {
    irAPagina(destino, true);
  }
}

function soltarSlidebar() {
  arrastrandoSlide = false;
  slidebarEl.classList.remove("arrastrando");
  detectarPaginaVisible();
}

btnPagAnterior?.addEventListener("click", () => irAPagina(paginaActual - 1));
btnPagSiguiente?.addEventListener("click", () => irAPagina(paginaActual + 1));

btnOtroPdf?.addEventListener("click", () => cambiarDocumento(1));
btnNextPdfPreview?.addEventListener("click", () => cambiarDocumento(1));

visorPdfWrap?.addEventListener("scroll", detectarPaginaVisible, { passive: true });

slidebarEl?.addEventListener("pointerdown", (e) => {
  arrastrandoSlide = true;
  slidebarEl.setPointerCapture(e.pointerId);
  slidebarEl.classList.add("arrastrando");
  moverConSlidebar(e.clientX, e.clientY);
});

slidebarEl?.addEventListener("pointermove", (e) => {
  if (!arrastrandoSlide) return;
  moverConSlidebar(e.clientX, e.clientY);
});

slidebarEl?.addEventListener("pointerup", soltarSlidebar);
slidebarEl?.addEventListener("pointercancel", soltarSlidebar);

btnFullscreen?.addEventListener("click", () => {
  if (!document.fullscreenElement) {
    visorPdfWrap.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
});

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" || e.key === "ArrowLeft") irAPagina(paginaActual - 1);
  if (e.key === "ArrowDown" || e.key === "ArrowRight") irAPagina(paginaActual + 1);
});

window.addEventListener("resize", actualizarControles);

renderDocumento();

const thumbPreview = document.getElementById("pdf-thumb-preview");
const thumbCanvas = document.getElementById("pdf-thumb-canvas");
const thumbLabel = document.getElementById("pdf-thumb-label");
const thumbCtx = thumbCanvas ? thumbCanvas.getContext("2d") : null;
const thumbCache = new Map();

function obtenerPaginaDesdePointer(clientY, slidebarEl) {
  const rect = slidebarEl.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (clientY - rect.top) / Math.max(1, rect.height)));
  const total = Math.max(1, docActual().paginas || 1);
  return Math.min(total, Math.max(1, Math.round(ratio * (total - 1)) + 1));
}

function dibujarThumbnail(pagina) {
  if (!thumbPreview || !thumbCanvas || !thumbCtx) return;

  const doc = docActual();
  const docKey = `${doc.id || "doc"}-${pagina}`;
  thumbLabel.textContent = `Pág. ${pagina}`;

  const imgEl =
    hojasEls[pagina - 1]?.querySelector("img") ||
    document.querySelector(`#pdfPaginas img.pdf-hoja[data-pagina="${pagina}"]`);

  const src = imgEl?.currentSrc || imgEl?.getAttribute("src") || "";

  // Si ya está en caché y no es placeholder
  if (thumbCache.has(docKey)) {
    const cachedImg = thumbCache.get(docKey);
    thumbCanvas.width = cachedImg.width;
    thumbCanvas.height = cachedImg.height;
    thumbCtx.clearRect(0, 0, cachedImg.width, cachedImg.height);
    thumbCtx.drawImage(cachedImg, 0, 0);
    return;
  }

  if (!src) {
    pintarSinVista();
    return;
  }

  // Forzar carga si la página tenía loading="lazy"
  if (imgEl && imgEl.loading === "lazy") {
    imgEl.loading = "eager";
  }

  const tempImg = new Image();
  tempImg.onload = () => {
    const targetW = 96;
    const targetH = Math.max(1, Math.round((tempImg.naturalHeight * targetW) / tempImg.naturalWidth));

    const off = document.createElement("canvas");
    off.width = targetW;
    off.height = targetH;
    off.getContext("2d").drawImage(tempImg, 0, 0, targetW, targetH);

    thumbCache.set(docKey, off);
    thumbCanvas.width = targetW;
    thumbCanvas.height = targetH;
    thumbCtx.clearRect(0, 0, targetW, targetH);
    thumbCtx.drawImage(off, 0, 0);
  };
  tempImg.onerror = () => pintarSinVista();
  tempImg.src = src;
}

function pintarSinVista() {
  thumbCanvas.width = 64;
  thumbCanvas.height = 84;
  thumbCtx.fillStyle = "#242424";
  thumbCtx.fillRect(0, 0, 64, 84);
  thumbCtx.fillStyle = "#9c9b95";
  thumbCtx.font = "10px sans-serif";
  thumbCtx.fillText("Sin vista", 10, 45);
}

function posicionarThumbnail(e, slidebarEl) {
  if (!thumbPreview) return;
  const barRect = slidebarEl.getBoundingClientRect();
  const previewRect = thumbPreview.getBoundingClientRect();

  // Forzado a la derecha del slidebar; si se sale de la pantalla, se pega al borde derecho
  const gap = 10;
  let left = barRect.right + gap;
  if (left + previewRect.width > window.innerWidth - 8) {
    left = Math.max(8, window.innerWidth - previewRect.width - 8);
  }

  const top = Math.min(
    window.innerHeight - previewRect.height - 8,
    Math.max(8, e.clientY - previewRect.height / 2)
  );

  thumbPreview.style.left = `${left}px`;
  thumbPreview.style.top = `${top}px`;
}

if (slidebarEl && thumbPreview) {
  slidebarEl.addEventListener("pointermove", (e) => {
    const pagina = obtenerPaginaDesdePointer(e.clientY, slidebarEl);
    thumbPreview.classList.add("visible");
    dibujarThumbnail(pagina);
    posicionarThumbnail(e, slidebarEl);
  });

  slidebarEl.addEventListener("pointerleave", () => {
    if (!slidebarEl.classList.contains("arrastrando")) {
      thumbPreview.classList.remove("visible");
    }
  });
}