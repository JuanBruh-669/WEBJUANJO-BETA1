document.addEventListener("pointerdown", (e) => {
    const link = e.target.closest(".cacarcoiris a");
    if (!link) return;
    link.dataset.startX = String(e.clientX);
    link.dataset.startY = String(e.clientY);
    link.dataset.moved = "0";
}, true);

document.addEventListener("pointermove", (e) => {
    document.querySelectorAll(".cacarcoiris a[data-start-x]").forEach((link) => {
        const dx = e.clientX - Number(link.dataset.startX || 0);
        const dy = e.clientY - Number(link.dataset.startY || 0);
        if (Math.hypot(dx, dy) > 5) {
            link.dataset.moved = "1";
        }
    });
}, true);

document.addEventListener("click", (e) => {
    const link = e.target.closest(".cacarcoiris a");
    if (!link) return;
    const moved = link.dataset.moved === "1";
    delete link.dataset.startX;
    delete link.dataset.startY;
    delete link.dataset.moved;

    if (moved) {
        e.preventDefault();
        e.stopPropagation();
    }
}, true);

(() => {
    const targets = document.querySelectorAll(".logo, .mierdisima, .cagadon, .cacarcoiris");
    let zCounter = 50;

    function bringToFront(el) {
        zCounter += 1;
        el.style.zIndex = String(zCounter);
    }


    targets.forEach((el) => {
        el.classList.add("draggable-item");

        let activePointerId = null;
        let startX = 0;
        let startY = 0;
        let originLeft = 0;
        let originTop = 0;
        let moved = false;
        let initialized = false;

        
         el.addEventListener("pointerup", finishDrag);
         el.addEventListener("pointercancel", finishDrag);

        function detachToViewport() {
            if (initialized || el.classList.contains("logo")) return;
            const rect = el.getBoundingClientRect();

            // Si es un .cacarcoiris, dejamos un hueco invisible para no colapsar la lista
            if (el.classList.contains("cacarcoiris")) {
                const placeholder = document.createElement("li");
                placeholder.style.width = `${rect.width}px`;
                placeholder.style.height = `${rect.height}px`;
                placeholder.style.visibility = "hidden";
                placeholder.style.pointerEvents = "none";
                placeholder.setAttribute("aria-hidden", "true");
                el.parentNode.insertBefore(placeholder, el);
                document.body.appendChild(el);
            }

            el.style.position = "fixed";
            el.style.left = `${rect.left}px`;
            el.style.top = `${rect.top}px`;
            el.style.right = "auto";
            el.style.bottom = "auto";
            el.style.width = `${rect.width}px`;
            el.style.height = `${rect.height}px`;
            el.style.margin = "0";
            el.style.transform = "none";
            el.style.maxHeight = "none";

            originLeft = rect.left;
            originTop = rect.top;
            initialized = true;
        }

        el.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;

    if (e.target.closest("a")) return;

    e.stopPropagation(); // Evita que el padre (.mierdisima) capture el mismo gesto
    bringToFront(el);

    activePointerId = e.pointerId;
    moved = false;

    if (!initialized && !el.classList.contains("logo")) {
        const rect = el.getBoundingClientRect();

        if (el.classList.contains("cacarcoiris")) {
            const placeholder = document.createElement("li");
            placeholder.style.width = `${rect.width}px`;
            placeholder.style.height = `${rect.height}px`;
            placeholder.style.visibility = "hidden";
            placeholder.style.pointerEvents = "none";
            placeholder.setAttribute("aria-hidden", "true");
            el.parentNode.insertBefore(placeholder, el);
            document.body.appendChild(el);
        } else if (el.classList.contains("cagadon")) {
            // Desacopla la barra del marco para poder moverla libremente
            document.body.appendChild(el);
        }

        el.style.position = "fixed";
        el.style.left = `${rect.left}px`;
        el.style.top = `${rect.top}px`;
        el.style.right = "auto";
        el.style.bottom = "auto";
        el.style.width = `${rect.width}px`;
        el.style.height = `${rect.height}px`;
        el.style.margin = "0";
        el.style.transform = "none";
        el.style.maxHeight = "none";

        initialized = true;
    }

    startX = e.clientX;
    startY = e.clientY;
    originLeft = parseFloat(el.style.left) || parseFloat(el.getBoundingClientRect().left) || 0;
    originTop = parseFloat(el.style.top) || parseFloat(el.getBoundingClientRect().top) || 0;

    document.body.classList.add("is-dragging-any");
    el.classList.add("is-dragging");
    el.setPointerCapture(e.pointerId);
});

        el.addEventListener("pointermove", (e) => {
            if (e.pointerId !== activePointerId) return;

            const dx = e.clientX - startX;
            const dy = e.clientY - startY;

            if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
                moved = true;
            }

            if (!el.classList.contains("logo")) {
            el.style.left = `${originLeft + dx}px`;
            el.style.top = `${originTop + dy}px`;
            }
        });

        function finishDrag(e) {
    if (e.pointerId !== activePointerId) return;
    activePointerId = null;
    el.classList.remove("is-dragging");
    document.body.classList.remove("is-dragging-any");
    bringToFront(el);
    if (el.hasPointerCapture(e.pointerId)) {
        el.releasePointerCapture(e.pointerId);
            }
            }


        el.addEventListener(
            "click",
            (e) => {
                if (e.target.closest("a") && !moved) return;
                if (moved) {
                    e.preventDefault();
                    e.stopPropagation();    
                    moved = false;
                }
            },
            true
        );
    });
})();

(() => {
    const logoEl = document.querySelector("img.logo") || document.querySelector(".logo");
    const logoOriginalSrc = logoEl?.getAttribute("src") || "./DISEÑOS/lo.png";
    const logoHoverSrc = "./DISEÑOS/IL.webm";

    // Precarga del WebP
    const logoHoverVideo = document.createElement("video");
    logoHoverVideo.src = logoHoverSrc;
    logoHoverVideo.preload = "auto";
    logoHoverVideo.muted = true;
    logoHoverVideo.loop = true;
    logoHoverVideo.playsInline = true;
    logoHoverVideo.className = "logo-hover-video";
    logoHoverVideo.style.display = "none";

if (logoEl?.parentNode) {
        const logoRect = logoEl.getBoundingClientRect();
        const logoStyle = getComputedStyle(logoEl);

        logoHoverVideo.style.position = logoStyle.position === "static" ? "fixed" : logoStyle.position;
        logoHoverVideo.style.left = logoStyle.left !== "auto" ? logoStyle.left : `${logoRect.left}px`;
        logoHoverVideo.style.top = logoStyle.top !== "auto" ? logoStyle.top : `${logoRect.top}px`;
        logoHoverVideo.style.width = `${logoRect.width}px`;
        logoHoverVideo.style.height = `${logoRect.height}px`;
        logoHoverVideo.style.transform = logoStyle.transform;
        logoHoverVideo.style.zIndex = logoStyle.zIndex || "50";
        logoHoverVideo.style.pointerEvents = "none";

        logoEl.parentNode.insertBefore(logoHoverVideo, logoEl.nextSibling);
    }

    // Busca el enlace o ítem de "ilustraciones"
    const candidatos = Array.from(
        document.querySelectorAll(".cacarcoiris a, .cacarcoiris li, a[href*='ilustraciones']")
    );
    const itemIlustraciones =
        document.querySelector("a[href*='ilustraciones']") ||
        candidatos.find((el) => /ilustrac/i.test(el.textContent || ""));

  function setLogoIlustraciones(activo) {
        if (!logoEl) return;
        if (activo && document.body.classList.contains("is-dragging-any")) return;

        if (activo) {
            const rect = logoEl.getBoundingClientRect();
            const style = getComputedStyle(logoEl);

            logoHoverVideo.style.position = "fixed";
            logoHoverVideo.style.left = `${rect.left}px`;
            logoHoverVideo.style.top = `${rect.top}px`;
            logoHoverVideo.style.width = `${rect.width}px`;
            logoHoverVideo.style.height = `${rect.height}px`;
            logoHoverVideo.style.transform = "none";
            logoHoverVideo.style.transformOrigin = "top left";
            logoHoverVideo.style.objectFit = "contain";
            logoHoverVideo.style.zIndex = String((Number(style.zIndex) || 50) + 1);

            logoEl.style.visibility = "hidden";
            logoHoverVideo.style.display = "block";
            logoHoverVideo.currentTime = 0;
            logoHoverVideo.play().catch(() => {});
        } else {
            logoHoverVideo.pause();
            logoHoverVideo.style.display = "none";
            logoEl.style.visibility = "";
        }
    }

    if (itemIlustraciones) {
        itemIlustraciones.addEventListener("pointerenter", () => setLogoIlustraciones(true));
        itemIlustraciones.addEventListener("pointerleave", () => setLogoIlustraciones(false));
        itemIlustraciones.addEventListener("focusin", () => setLogoIlustraciones(true));
        itemIlustraciones.addEventListener("focusout", () => setLogoIlustraciones(false));
    }

    function registrarHoverLogoWebm({ src, selectorHref, regexTexto, className }) {
        if (!logoEl) return;

        const item =
            document.querySelector(selectorHref) ||
            candidatos.find((el) => regexTexto.test(el.textContent || ""));
        if (!item) return;

        const video = document.createElement("video");
        video.src = src;
        video.preload = "auto";
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.className = className;
        video.style.display = "none";
        video.style.pointerEvents = "none";

        if (logoEl.parentNode) {
            logoEl.parentNode.insertBefore(video, logoEl.nextSibling);
        }

        function setActivo(activo) {
            if (activo && document.body.classList.contains("is-dragging-any")) return;

            if (activo) {
                const rect = logoEl.getBoundingClientRect();
                const style = getComputedStyle(logoEl);

                video.style.position = "fixed";
                video.style.left = `${rect.left}px`;
                video.style.top = `${rect.top}px`;
                video.style.width = `${rect.width}px`;
                video.style.height = `${rect.height}px`;
                video.style.transform = "none";
                video.style.transformOrigin = "top left";
                video.style.objectFit = "contain";
                video.style.zIndex = String((Number(style.zIndex) || 50) + 1);

                logoEl.style.visibility = "hidden";
                video.style.display = "block";
                video.currentTime = 0;
                video.play().catch(() => {});
            } else {
                video.pause();
                video.style.display = "none";
                logoEl.style.visibility = "";
            }
        }

        item.addEventListener("pointerenter", () => setActivo(true));
        item.addEventListener("pointerleave", () => setActivo(false));
        item.addEventListener("focusin", () => setActivo(true));
        item.addEventListener("focusout", () => setActivo(false));

        return { setActivo, video };
    }

    const hoverAnimacion = registrarHoverLogoWebm({
        src: "./DISEÑOS/AN.webm",
        selectorHref: "a[href*='animacion'], a[href*='animación']",
        regexTexto: /animaci[oó]n/i,
        className: "logo-hover-video logo-hover-animacion"
    });

    // Hover / foco con WebM para "diseño"
    (() => {
        const logoNode = document.querySelector("img.logo") || document.querySelector(".logo");
        if (!logoNode) return;

        const candidatosMenu = Array.from(
            document.querySelectorAll(".cacarcoiris a, .cacarcoiris li, a[href*='diseno'], a[href*='diseño']")
        );
        const itemDiseno =
            document.querySelector("a[href*='diseno'], a[href*='diseño']") ||
            candidatosMenu.find((el) => /dise[ñn]o/i.test(el.textContent || ""));
        if (!itemDiseno) return;

        const videoDiseno = document.createElement("video");
        videoDiseno.src = "./DISEÑOS/DI.webm"; // Cambia al nombre real de tu archivo
        videoDiseno.preload = "auto";
        videoDiseno.muted = true;
        videoDiseno.loop = true;
        videoDiseno.playsInline = true;
        videoDiseno.className = "logo-hover-video logo-hover-diseno";
        videoDiseno.style.display = "none";
        videoDiseno.style.pointerEvents = "none";

        if (logoNode.parentNode) {
            logoNode.parentNode.insertBefore(videoDiseno, logoNode.nextSibling);
        }

        function setLogoDiseno(activo) {
            if (activo && document.body.classList.contains("is-dragging-any")) return;

            if (activo) {
                if (typeof setLogoIlustraciones === "function") {
                    setLogoIlustraciones(false);
                }
                if (typeof setLogoAnimacion === "function") {
                    setLogoAnimacion(false);
                }

                const rect = logoNode.getBoundingClientRect();
                const style = getComputedStyle(logoNode);

                videoDiseno.style.position = "fixed";
                videoDiseno.style.left = `${rect.left}px`;
                videoDiseno.style.top = `${rect.top}px`;
                videoDiseno.style.width = `${rect.width}px`;
                videoDiseno.style.height = `${rect.height}px`;
                videoDiseno.style.transform = "none";
                videoDiseno.style.transformOrigin = "top left";
                videoDiseno.style.objectFit = "contain";
                videoDiseno.style.zIndex = String((Number(style.zIndex) || 50) + 1);

                logoNode.style.visibility = "hidden";
                videoDiseno.style.display = "block";
                videoDiseno.currentTime = 0;
                videoDiseno.play().catch(() => {});
            } else {
                videoDiseno.pause();
                videoDiseno.style.display = "none";
                logoNode.style.visibility = "";
            }
        }

        itemDiseno.addEventListener("pointerenter", () => setLogoDiseno(true));
        itemDiseno.addEventListener("pointerleave", () => setLogoDiseno(false));
        itemDiseno.addEventListener("focusin", () => setLogoDiseno(true));
        itemDiseno.addEventListener("focusout", () => setLogoDiseno(false));

        window.addEventListener("pointerup", () => setLogoDiseno(false));
        window.addEventListener("blur", () => setLogoDiseno(false));
    })();

    // Hover / foco con WebM para "cine / videos"
    (() => {
        const logoNode = document.querySelector("img.logo") || document.querySelector(".logo");
        if (!logoNode) return;

        const candidatosMenu = Array.from(
            document.querySelectorAll(
                ".cacarcoiris a, .cacarcoiris li, a[href*='cine'], a[href*='video'], a[href*='videos']"
            )
        );
        const itemCineVideo =
            document.querySelector("a[href*='cine'], a[href*='video'], a[href*='videos']") ||
            candidatosMenu.find((el) => /cine|v[ií]deo/i.test(el.textContent || ""));
        if (!itemCineVideo) return;

        const videoCine = document.createElement("video");
        videoCine.src = "./DISEÑOS/CI.webm"; // Cambia al nombre real de tu archivo
        videoCine.preload = "auto";
        videoCine.muted = true;
        videoCine.loop = true;
        videoCine.playsInline = true;
        videoCine.className = "logo-hover-video logo-hover-cine";
        videoCine.style.display = "none";
        videoCine.style.pointerEvents = "none";

        if (logoNode.parentNode) {
            logoNode.parentNode.insertBefore(videoCine, logoNode.nextSibling);
        }

        function setLogoCineVideo(activo) {
            if (activo && document.body.classList.contains("is-dragging-any")) return;

            if (activo) {
                document.querySelectorAll("video.logo-hover-video").forEach((v) => {
                    if (v !== videoCine) {
                        v.pause();
                        v.style.display = "none";
                    }
                });

                const rect = logoNode.getBoundingClientRect();
                const style = getComputedStyle(logoNode);

                videoCine.style.position = "fixed";
                videoCine.style.left = `${rect.left}px`;
                videoCine.style.top = `${rect.top}px`;
                videoCine.style.width = `${rect.width}px`;
                videoCine.style.height = `${rect.height}px`;
                videoCine.style.transform = "none";
                videoCine.style.transformOrigin = "top left";
                videoCine.style.objectFit = "contain";
                videoCine.style.zIndex = String((Number(style.zIndex) || 50) + 1);

                logoNode.style.visibility = "hidden";
                videoCine.style.display = "block";
                videoCine.currentTime = 0;
                videoCine.play().catch(() => {});
            } else {
                videoCine.pause();
                videoCine.style.display = "none";
                logoNode.style.visibility = "";
            }
        }

        itemCineVideo.addEventListener("pointerenter", () => setLogoCineVideo(true));
        itemCineVideo.addEventListener("pointerleave", () => setLogoCineVideo(false));
        itemCineVideo.addEventListener("focusin", () => setLogoCineVideo(true));
        itemCineVideo.addEventListener("focusout", () => setLogoCineVideo(false));

        window.addEventListener("pointerup", () => setLogoCineVideo(false));
        window.addEventListener("blur", () => setLogoCineVideo(false));
    })();

    // Hover / foco con WebM para "propaganda"
    (() => {
        const logoNode = document.querySelector("img.logo") || document.querySelector(".logo");
        if (!logoNode) return;

        const candidatosMenu = Array.from(
            document.querySelectorAll(".cacarcoiris a, .cacarcoiris li, a[href*='propaganda']")
        );
        const itemPropaganda =
            document.querySelector("a[href*='propaganda']") ||
            candidatosMenu.find((el) => /propaganda/i.test(el.textContent || ""));
        if (!itemPropaganda) return;

        const videoPropaganda = document.createElement("video");
        videoPropaganda.src = "./DISEÑOS/PR.webm"; // Cambia al nombre real de tu archivo
        videoPropaganda.preload = "auto";
        videoPropaganda.muted = true;
        videoPropaganda.loop = true;
        videoPropaganda.playsInline = true;
        videoPropaganda.className = "logo-hover-video logo-hover-propaganda";
        videoPropaganda.style.display = "none";
        videoPropaganda.style.pointerEvents = "none";

        if (logoNode.parentNode) {
            logoNode.parentNode.insertBefore(videoPropaganda, logoNode.nextSibling);
        }

        function setLogoPropaganda(activo) {
            if (activo && document.body.classList.contains("is-dragging-any")) return;

            if (activo) {
                document.querySelectorAll("video.logo-hover-video").forEach((v) => {
                    if (v !== videoPropaganda) {
                        v.pause();
                        v.style.display = "none";
                    }
                });

                const rect = logoNode.getBoundingClientRect();
                const style = getComputedStyle(logoNode);

                videoPropaganda.style.position = "fixed";
                videoPropaganda.style.left = `${rect.left}px`;
                videoPropaganda.style.top = `${rect.top}px`;
                videoPropaganda.style.width = `${rect.width}px`;
                videoPropaganda.style.height = `${rect.height}px`;
                videoPropaganda.style.transform = "none";
                videoPropaganda.style.transformOrigin = "top left";
                videoPropaganda.style.objectFit = "contain";
                videoPropaganda.style.zIndex = String((Number(style.zIndex) || 50) + 1);

                logoNode.style.visibility = "hidden";
                videoPropaganda.style.display = "block";
                videoPropaganda.currentTime = 0;
                videoPropaganda.play().catch(() => {});
            } else {
                videoPropaganda.pause();
                videoPropaganda.style.display = "none";
                logoNode.style.visibility = "";
            }
        }

        itemPropaganda.addEventListener("pointerenter", () => setLogoPropaganda(true));
        itemPropaganda.addEventListener("pointerleave", () => setLogoPropaganda(false));
        itemPropaganda.addEventListener("focusin", () => setLogoPropaganda(true));
        itemPropaganda.addEventListener("focusout", () => setLogoPropaganda(false));

        window.addEventListener("pointerup", () => setLogoPropaganda(false));
        window.addEventListener("blur", () => setLogoPropaganda(false));
    })();


    // Respaldo para que el cursor nunca quede pegado al soltar fuera o cambiar de ventana
    const limpiarArrastre = () => {
        document.body.classList.remove("is-dragging-any");
        setLogoIlustraciones(false);
    };
    window.addEventListener("pointerup", limpiarArrastre);
    window.addEventListener("pointercancel", limpiarArrastre);
    window.addEventListener("blur", limpiarArrastre);

    window.setLogoIlustracionesHover = setLogoIlustraciones;
})();