const ANIMACIONES = [
  {
    id: "anim-1",
    titulo: "ANIMACION I",
    dimensiones: "1920X1080",
    descripcion: "LOOP EXPERIMENTAL · 00:24 · FRAME POR FRAME",
    src: "../DISEÑOS/animaciones/0001.mp4",
    poster: "../DISEÑOS/animaciones2/0001.png"
  },
  {
    id: "anim-2",
    titulo: "ANIMACION II",
    dimensiones: "1280X720",
    descripcion: "BOCETO DE PERSONAJE · 00:15",
    src: "../DISEÑOS/animaciones/0002.mp4",
    poster: "../DISEÑOS/animaciones2/0002.png"
  },
  {
    id: "anim-3",
    titulo: "ANIMACION III",
    dimensiones: "1920X1080",
    descripcion: "PRUEBA DE CAMARA Y COLOR",
    src: "../DISEÑOS/animaciones/0003.mp4",
    poster: "../DISEÑOS/animaciones2/0003.png"
  },
  {
    id: "anim-4",
    titulo: "ANIMACION IV",
    dimensiones: "1080X1080",
    descripcion: "MICRO RELATO EN TINTA",
    src: "../DISEÑOS/animaciones/0004.mp4",
    poster: "../DISEÑOS/animaciones2/0004.png"
  },
  {
    id: "anim-5",
    titulo: "ANIMACION V",
    dimensiones: "1920X1080",
    descripcion: "COMPILACION DE PRUEBAS",
    src: "../DISEÑOS/animaciones/0005.mp4",
    poster: "../DISEÑOS/animaciones2/0005.png"
  }
];

const videoEl = document.getElementById("videoPrincipal");
const tituloEl = document.getElementById("videoTitulo");
const descEl = document.getElementById("videoDesc");
const playlistEl = document.getElementById("playlistLista");
const btnBajarEl = document.getElementById("btnBajarPlaylist");

let indiceActivo = 0;

function cargarAnimacion(index, autoplay = false) {
  if (!ANIMACIONES.length) return;
  indiceActivo = (index + ANIMACIONES.length) % ANIMACIONES.length;
  const item = ANIMACIONES[indiceActivo];

  videoEl.pause();
  videoEl.poster = item.poster || "";
  videoEl.src = item.src;
  videoEl.loop = true;
  videoEl.load();

  tituloEl.textContent = `${item.titulo} | ${item.dimensiones}`;
  descEl.textContent = item.descripcion;

  playlistEl.querySelectorAll(".anim-thumb").forEach((btn, i) => {
    const activa = i === indiceActivo;
    btn.classList.toggle("activa", activa);
    btn.setAttribute("aria-pressed", String(activa));
  });

  if (autoplay) {
    videoEl.play().catch(async () => {
      videoEl.muted = true;
      await videoEl.play().catch(() => {});
    });
  }
}

function renderPlaylist() {
  playlistEl.innerHTML = "";

  ANIMACIONES.forEach((item, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "anim-thumb";
    btn.setAttribute("role", "listitem");
    btn.setAttribute("aria-label", `Reproducir ${item.titulo}`);

    if (item.poster) {
      const img = document.createElement("img");
      img.src = item.poster;
      img.alt = item.titulo;
      img.loading = "lazy";
      img.addEventListener("error", () => {
        img.replaceWith(crearFallback(item.titulo));
      });
      btn.appendChild(img);
    } else {
      btn.appendChild(crearFallback(item.titulo));
    }

    btn.addEventListener("click", () => {
      cargarAnimacion(index, true);
    });

    playlistEl.appendChild(btn);
  });

  actualizarFlechaPlaylist();
}

function crearFallback(texto) {
  const div = document.createElement("div");
  div.className = "anim-thumb-fallback";
  div.textContent = texto;
  return div;
}

function actualizarFlechaPlaylist() {
  if (!btnBajarEl) return;
  const puedeBajar =
    playlistEl.scrollHeight - playlistEl.clientHeight - playlistEl.scrollTop > 4;
  btnBajarEl.disabled = !puedeBajar;
}

btnBajarEl?.addEventListener("click", () => {
  const paso = Math.max(140, Math.round(playlistEl.clientHeight * 0.65));
  playlistEl.scrollBy({ top: paso, behavior: "smooth" });
});

playlistEl.addEventListener("scroll", actualizarFlechaPlaylist, { passive: true });
window.addEventListener("resize", actualizarFlechaPlaylist);

videoEl.addEventListener("ended", () => {
  if (videoEl.loop) return;
  cargarAnimacion(indiceActivo + 1, true);
});

renderPlaylist();
cargarAnimacion(0, true);