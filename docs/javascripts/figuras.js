// NETWORKING · Ampliación de figuras y tablas (SVG): clic o Enter para ampliar, Esc o clic fuera para cerrar.
(function () {
  "use strict";
  function cerrar() {
    var d = document.querySelector(".sx-zoom");
    if (d) { d.remove(); document.body.classList.remove("sx-zoom-open"); }
  }
  function abrir(img) {
    cerrar();
    var d = document.createElement("div");
    d.className = "sx-zoom";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-modal", "true");
    d.setAttribute("aria-label", "Figura ampliada");
    var box = document.createElement("div");
    box.className = "sx-zoom__box";
    var c = document.createElement("img");
    c.src = img.currentSrc || img.src;
    c.alt = img.alt || "";
    box.appendChild(c);
    var h = document.createElement("span");
    h.className = "sx-zoom__hint";
    h.textContent = "Toca fuera de la figura o pulsa Esc para cerrar";
    d.appendChild(box); d.appendChild(h);
    d.addEventListener("click", function (e) { if (e.target === d) cerrar(); });
    document.body.appendChild(d);
    document.body.classList.add("sx-zoom-open");
    d.tabIndex = -1; d.focus();
  }
  function preparar() {
    document.querySelectorAll('.md-typeset img[src*="assets/figuras/"]').forEach(function (img) {
      if (img.dataset.zoomReady) return;
      img.dataset.zoomReady = "true";
      img.classList.add("sx-figura");
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      if (!img.alt) img.setAttribute("aria-label", "Ampliar figura");
      img.addEventListener("click", function () { abrir(img); });
      img.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrir(img); }
      });
    });
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrar(); });
  if (window.document$ && typeof window.document$.subscribe === "function") window.document$.subscribe(preparar);
  else document.addEventListener("DOMContentLoaded", preparar);
})();
