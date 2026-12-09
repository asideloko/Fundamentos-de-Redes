// NETWORKING · Figuras y tablas (SVG): tema claro/oscuro automático y ampliación.
// En tema oscuro se aplica la misma transformación que figuras claro/oscuro del libro:
// fondos tenues, color solo en trazos, tinta clara y trazos más gruesos.
(function () {
  "use strict";

  var GROSOR = 1.4;
  var FONDO_OSCURO = "#2a2a2a";
  var LIENZO_OSCURO = "#1e1e1e";
  var INK_OSCURO = "#e5e5e5";
  var TINTES = ["#fbe6e6", "#e6ecfa", "#e6f4ee", "#f2ebfd", "#fcebe6", "#ebedf0",
                "#f4bfbf", "#bfcff2", "#bfe4d4", "#decefa", "#f6cebf", "#cdd3da"];
  var RELLENOS = ["#d40000", "#7f1d1d", "#003ecc", "#1e3a8a", "#009254", "#065f46",
                  "#7c3aed", "#5b21b6", "#dd3a00", "#7c2d12", "#364e6c", "#1e3a5f"];
  var cache = {};          // url -> Promise<Element svg original>

  function esOscuro() {
    var b = document.body;
    return !!b && b.getAttribute("data-md-color-scheme") === "slate";
  }
  function hex2(n) { n = Math.max(0, Math.min(255, parseInt(n, 10) || 0)); return (n < 16 ? "0" : "") + n.toString(16); }
  function norm(c) {
    c = (c || "").trim().toLowerCase();
    var m = /^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/.exec(c);
    if (m) return "#" + hex2(m[1]) + hex2(m[2]) + hex2(m[3]);
    if (/^#[0-9a-f]{3}$/.test(c)) return "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3];
    return c;
  }
  function luminancia(c) {
    var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/.exec(c);
    if (!m) return 0;
    return (0.2126 * parseInt(m[1], 16) + 0.7152 * parseInt(m[2], 16) + 0.0722 * parseInt(m[3], 16)) / 255;
  }
  function esTexto(el) {
    var n = el.localName;
    return n === "text" || n === "tspan";
  }

  /* ---------- Transformación a tema oscuro (sobre un clon) ---------- */
  function aplicarOscuro(svg) {
    var vb = (svg.getAttribute("viewBox") || "").split(/[\s,]+/).map(Number);
    var anchoLienzo = vb.length === 4 ? vb[2] : 0;

    // Rectángulo de fondo del lienzo
    var fondo = null;
    Array.prototype.forEach.call(svg.children, function (el) {
      if (!fondo && el.localName === "rect" && norm(el.getAttribute("fill")) === "#ffffff" &&
          anchoLienzo && parseFloat(el.getAttribute("width")) >= anchoLienzo * 0.95) fondo = el;
    });
    if (fondo) fondo.setAttribute("fill", LIENZO_OSCURO);

    svg.querySelectorAll("[fill]").forEach(function (el) {
      if (el === fondo) return;
      var fill = norm(el.getAttribute("fill"));
      if (esTexto(el)) { el.setAttribute("fill", INK_OSCURO); return; }
      if (TINTES.indexOf(fill) !== -1) { el.setAttribute("fill", FONDO_OSCURO); return; }
      if (RELLENOS.indexOf(fill) !== -1) {
        el.setAttribute("fill", FONDO_OSCURO);
        if (el.localName !== "g" && !el.getAttribute("stroke")) {
          el.setAttribute("stroke", fill);
          if (!el.getAttribute("stroke-width")) el.setAttribute("stroke-width", "2");
        }
        return;
      }
      var tag0 = el.localName;
      if (tag0 === "rect" && luminancia(fill) > 0.97 && parseFloat(el.getAttribute("width") || "0") >= 100) {
        // Paneles y filas claras de tablas → superficie oscura (con leve cebra)
        el.setAttribute("fill", fill === "#ffffff" ? FONDO_OSCURO : "#303030");
        return;
      }
      if (fill === "#ffffff") {
        var tag = el.localName;
        var r = parseFloat(el.getAttribute("r") || "0");
        var w = parseFloat(el.getAttribute("width") || "0");
        var h = parseFloat(el.getAttribute("height") || "0");
        if ((tag === "circle" && r > 0 && r < 6) || (tag === "rect" && w > 0 && w < 6 && h < 14)) {
          el.setAttribute("fill", INK_OSCURO);
        } else {
          // Cápsulas, cuerpos de iconos y demás superficies blancas
          el.setAttribute("fill", FONDO_OSCURO);
        }
      }
    });
    // Texto sin relleno explícito heredaría negro
    svg.querySelectorAll("text, tspan").forEach(function (el) {
      if (!el.hasAttribute("fill")) el.setAttribute("fill", INK_OSCURO);
    });
    // Trazo blanco de símbolos → tinta clara
    svg.querySelectorAll("[stroke]").forEach(function (el) {
      if (esTexto(el)) return;
      if (norm(el.getAttribute("stroke")) === "#ffffff") el.setAttribute("stroke", INK_OSCURO);
    });
    // Trazos más gruesos
    svg.querySelectorAll("[stroke]").forEach(function (el) {
      if (esTexto(el)) return;
      var s = el.getAttribute("stroke");
      if (!s || s === "none") return;
      var w = parseFloat(el.getAttribute("stroke-width")) || 2;
      el.setAttribute("stroke-width", (w * GROSOR).toFixed(2));
    });
    return svg;
  }

  /* ---------- Carga y construcción ---------- */
  function cargar(url) {
    if (!cache[url]) {
      cache[url] = fetch(url).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.text();
      }).then(function (txt) {
        var doc = new DOMParser().parseFromString(txt, "image/svg+xml");
        var svg = doc.documentElement;
        if (!svg || svg.localName !== "svg" || doc.querySelector("parsererror")) throw new Error("svg");
        // La tipografía del sitio ya está cargada: se descartan las fuentes incrustadas
        svg.querySelectorAll("style").forEach(function (s) { s.remove(); });
        return svg;
      });
    }
    return cache[url];
  }

  function construir(original) {
    var svg = original.cloneNode(true);
    var ancho = svg.getAttribute("width");
    svg.removeAttribute("width");
    svg.removeAttribute("height");
    if (ancho) svg.style.maxWidth = ancho;
    svg.setAttribute("focusable", "false");
    if (esOscuro()) aplicarOscuro(svg);
    return svg;
  }

  function pintar(caja) {
    var original = caja._sxOriginal;
    if (!original) return;
    caja.replaceChildren(construir(original));
  }

  /* ---------- Ampliación ---------- */
  function cerrar() {
    var d = document.querySelector(".sx-zoom");
    if (d) { d.remove(); document.body.classList.remove("sx-zoom-open"); }
  }
  function abrir(origen) {
    cerrar();
    var d = document.createElement("div");
    d.className = "sx-zoom";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-modal", "true");
    d.setAttribute("aria-label", "Figura ampliada");
    var box = document.createElement("div");
    box.className = "sx-zoom__box";
    if (origen.tagName === "IMG") {
      var c = document.createElement("img");
      c.src = origen.currentSrc || origen.src;
      c.alt = origen.alt || "";
      box.appendChild(c);
    } else {
      var s = origen.querySelector("svg");
      if (!s) return;
      var copia = s.cloneNode(true);
      copia.style.maxWidth = "none";
      box.appendChild(copia);
    }
    var h = document.createElement("span");
    h.className = "sx-zoom__hint";
    h.textContent = "Toca fuera de la figura o pulsa Esc para cerrar";
    d.appendChild(box); d.appendChild(h);
    d.addEventListener("click", function (e) { if (e.target === d) cerrar(); });
    document.body.appendChild(d);
    document.body.classList.add("sx-zoom-open");
    d.tabIndex = -1; d.focus();
  }

  function activar(el) {
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.addEventListener("click", function () { abrir(el); });
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrir(el); }
    });
  }

  function preparar() {
    document.querySelectorAll('.md-typeset img[src*="assets/figuras/"]').forEach(function (img) {
      if (img.dataset.zoomReady) return;
      img.dataset.zoomReady = "true";
      img.classList.add("sx-figura");
      if (!img.alt) img.setAttribute("aria-label", "Ampliar figura");
      activar(img);
      var url = img.currentSrc || img.src;
      if (!/\.svg(\?|$)/i.test(url) || img.closest(".sx-hero")) return;
      cargar(url).then(function (original) {
        if (!img.isConnected) return;
        var caja = document.createElement("div");
        caja.className = "sx-fig";
        caja._sxOriginal = original;
        var titulo = original.querySelector("title");
        caja.setAttribute("aria-label", img.alt || (titulo ? titulo.textContent : "Ampliar figura"));
        activar(caja);
        pintar(caja);
        img.replaceWith(caja);
      }).catch(function () { /* se conserva la imagen original */ });
    });
  }

  function repintar() {
    document.querySelectorAll(".sx-fig").forEach(pintar);
    var z = document.querySelector(".sx-zoom__box svg");
    if (z) cerrar();
  }

  document.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrar(); });

  function observarTema() {
    if (!document.body || observarTema.hecho) return;
    observarTema.hecho = true;
    new MutationObserver(repintar).observe(document.body, {
      attributes: true, attributeFilter: ["data-md-color-scheme"]
    });
  }

  function iniciar() { observarTema(); preparar(); }
  if (window.document$ && typeof window.document$.subscribe === "function") window.document$.subscribe(iniciar);
  else document.addEventListener("DOMContentLoaded", iniciar);

  window.sxFiguras = { aplicarOscuro: aplicarOscuro };
})();
