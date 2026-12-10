// NETWORKING · Figuras y tablas (SVG): tema claro/oscuro automático, visor a pantalla completa y descarga PNG/SVG.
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
        // Se conserva el texto original (con las fuentes incrustadas) para descargar SVG y PNG
        svg._sxRaw = txt;
        // En la página la tipografía del sitio ya está cargada: se descartan las fuentes incrustadas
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
    if (caja._sxTools) caja.appendChild(caja._sxTools);
  }

  /* ---------- Utilidades de interfaz ---------- */
  var ICON = {
    full: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14"/></svg>',
    theme: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 4v16"/></svg>'
  };
  function ce(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  /* ---------- Descarga (SVG y PNG con las fuentes incrustadas) ---------- */
  function descargar(blob, nombre) {
    if (!blob || !blob.size) throw new Error("El archivo generado está vacío");
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = nombre; a.rel = "noopener";
    a.style.position = "fixed"; a.style.left = "-9999px";
    document.body.appendChild(a);
    try { a.click(); } finally { a.remove(); }
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  }

  function fuenteSVG(original, oscuro) {
    if (!original._sxRaw) throw new Error("La figura no tiene un SVG descargable");
    var doc = new DOMParser().parseFromString(original._sxRaw, "image/svg+xml");
    var svg = doc.documentElement;
    if (!svg || svg.localName !== "svg" || doc.querySelector("parsererror")) throw new Error("No se pudo leer el SVG de la figura");
    var vb = (svg.getAttribute("viewBox") || "").trim().split(/[\s,]+/).map(Number);
    var ok = vb.length === 4 && vb[2] > 0 && vb[3] > 0;
    var w = ok ? vb[2] : 1200, h = ok ? vb[3] : 800;
    if (oscuro) aplicarOscuro(svg);
    svg.setAttribute("width", w);
    svg.setAttribute("height", h);
    if (!svg.getAttribute("xmlns")) svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    return { texto: new XMLSerializer().serializeToString(svg), w: w, h: h };
  }

  function aSVG(original, oscuro, nombre) {
    return new Promise(function (resolve, reject) {
      try {
        var f = fuenteSVG(original, oscuro);
        descargar(new Blob([f.texto], { type: "image/svg+xml;charset=utf-8" }), nombre);
        resolve();
      } catch (e) { reject(e); }
    });
  }

  function aPNG(original, oscuro, nombre) {
    return new Promise(function (resolve, reject) {
      var f;
      try { f = fuenteSVG(original, oscuro); } catch (e) { reject(e); return; }
      var escala = Math.min(4, 12000 / Math.max(f.w, f.h), Math.sqrt(48000000 / (f.w * f.h)));
      var W = Math.max(1, Math.round(f.w * escala)), H = Math.max(1, Math.round(f.h * escala));
      var url = URL.createObjectURL(new Blob([f.texto], { type: "image/svg+xml;charset=utf-8" }));
      var img = new Image();
      img.onload = function () {
        try {
          var cv = document.createElement("canvas");
          cv.width = W; cv.height = H;
          var cx = cv.getContext("2d");
          if (!cx) throw new Error("El navegador no permite crear el lienzo de descarga");
          cx.fillStyle = oscuro ? LIENZO_OSCURO : "#ffffff";
          cx.fillRect(0, 0, W, H);
          cx.drawImage(img, 0, 0, W, H);
          cv.toBlob(function (blob) {
            URL.revokeObjectURL(url);
            try { if (!blob) throw new Error("No se pudo codificar el PNG"); descargar(blob, nombre); resolve(); }
            catch (e) { reject(e); }
          }, "image/png");
        } catch (e) { URL.revokeObjectURL(url); reject(e); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("No se pudo representar la figura para descargarla")); };
      img.src = url;
    });
  }

  /* ---------- Visor a pantalla completa (zoom vectorial) ---------- */
  function cerrarVisor() {
    var v = document.querySelector(".nl-visor");
    if (v && v._cerrar) v._cerrar();
  }

  function abrirVisor(origen, nombre) {
    cerrarVisor();
    var original = origen._sxOriginal || null;
    var oscuro = esOscuro();
    var v = ce("div", "nl-visor"), bar = ce("div", "nl-visor__bar"), st = ce("div", "nl-visor__stage");
    var estado = ce("div", "nl-visor__status", "");
    var el = null, base = null, S = 1, X = 0, Y = 0, pts = {}, d0 = 0, s0 = 1;
    v.setAttribute("role", "dialog");
    v.setAttribute("aria-modal", "true");
    v.setAttribute("aria-label", "Figura ampliada");

    function error(e) { estado.textContent = e && e.message ? e.message : "No se pudo completar la descarga"; estado.classList.add("is-error"); }
    function boton(icono, etiqueta, fn) {
      var b = ce("button", "nl-fig__btn", ICON[icono] + "<span>" + etiqueta + "</span>");
      b.type = "button"; b.setAttribute("aria-label", etiqueta);
      b.addEventListener("click", fn);
      bar.appendChild(b);
      return b;
    }
    function sufijo() { return oscuro ? "oscuro" : "claro"; }

    function aplicar() {
      if (!el) return;
      if (!base) { el.style.transform = "translate(" + X + "px," + Y + "px) scale(" + S + ")"; return; }
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var k = Math.min(r.width / base[2], r.height / base[3]) * S;      // px de pantalla por unidad del dibujo
      var vw = r.width / k, vh = r.height / k;
      var cx = base[0] + base[2] / 2 - X / k, cy = base[1] + base[3] / 2 - Y / k;
      el.setAttribute("viewBox", (cx - vw / 2) + " " + (cy - vh / 2) + " " + vw + " " + vh);
    }

    // El zoom cambia el viewBox: el navegador vuelve a dibujar el vector en cada nivel y no se pierde definición.
    function montarSVG() {
      st.textContent = "";
      var svg = original.cloneNode(true);
      svg.removeAttribute("width"); svg.removeAttribute("height");
      if (oscuro) aplicarOscuro(svg);
      svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
      svg.style.cssText += ";position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;display:block;overflow:hidden;will-change:auto;text-rendering:geometricPrecision;";
      var n = (svg.getAttribute("viewBox") || "").trim().split(/[\s,]+/).map(Number);
      base = (n.length === 4 && n[2] > 0 && n[3] > 0) ? n : null;
      st.appendChild(svg);
      el = svg; S = 1; X = Y = 0;
    }

    if (original) {
      boton("down", "PNG", function () {
        var b = this; b.disabled = true; estado.textContent = "Preparando PNG…"; estado.classList.remove("is-error");
        aPNG(original, oscuro, nombre + "-" + sufijo() + ".png")
          .then(function () { estado.textContent = "Descarga preparada"; }).catch(error)
          .then(function () { b.disabled = false; });
      });
      boton("down", "SVG", function () {
        estado.classList.remove("is-error");
        aSVG(original, oscuro, nombre + "-" + sufijo() + ".svg")
          .then(function () { estado.textContent = "Descarga preparada"; }).catch(error);
      });
      var tema = boton("theme", oscuro ? "Tema claro" : "Tema oscuro", function () {
        oscuro = !oscuro;
        tema.querySelector("span").textContent = oscuro ? "Tema claro" : "Tema oscuro";
        estado.textContent = ""; estado.classList.remove("is-error");
        montarSVG(); aplicar();
      });
      montarSVG();
    } else {
      el = new Image();
      el.src = origen.currentSrc || origen.src;
      el.alt = origen.alt || "";
      st.appendChild(el);
    }
    var cerrarBtn = boton("close", "Cerrar", function () { v._cerrar(); });

    v.appendChild(bar); v.appendChild(st); v.appendChild(estado);
    v.appendChild(ce("div", "nl-visor__hint", "Pellizca o usa la rueda para ampliar · doble toque para restablecer · Esc para cerrar"));

    var alRedimensionar = function () { aplicar(); };
    window.addEventListener("resize", alRedimensionar);
    st.addEventListener("wheel", function (e) {
      e.preventDefault();
      S = Math.min(8, Math.max(1, S * (e.deltaY < 0 ? 1.12 : 0.89)));
      if (S === 1) X = Y = 0;
      aplicar();
    }, { passive: false });
    st.addEventListener("dblclick", function () { S = 1; X = Y = 0; aplicar(); });
    st.addEventListener("pointerdown", function (e) {
      st.setPointerCapture(e.pointerId);
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var k = Object.keys(pts);
      if (k.length === 2) { d0 = Math.hypot(pts[k[0]].x - pts[k[1]].x, pts[k[0]].y - pts[k[1]].y); s0 = S; }
    });
    st.addEventListener("pointermove", function (e) {
      var p = pts[e.pointerId];
      if (!p) return;
      var k = Object.keys(pts);
      if (k.length === 2) {
        pts[e.pointerId] = { x: e.clientX, y: e.clientY };
        var d = Math.hypot(pts[k[0]].x - pts[k[1]].x, pts[k[0]].y - pts[k[1]].y);
        if (d0) S = Math.min(8, Math.max(1, s0 * d / d0));
      } else if (S > 1) {
        X += e.clientX - p.x; Y += e.clientY - p.y;
        pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      }
      if (S === 1) X = Y = 0;
      aplicar();
    });
    function soltar(e) { delete pts[e.pointerId]; }
    st.addEventListener("pointerup", soltar);
    st.addEventListener("pointercancel", soltar);

    v._cerrar = function () {
      window.removeEventListener("resize", alRedimensionar);
      v.remove();
      document.documentElement.style.overflow = "";
      if (origen.focus) { try { origen.focus({ preventScroll: true }); } catch (e) {} }
    };
    document.documentElement.style.overflow = "hidden";
    document.body.appendChild(v);
    aplicar();
    cerrarBtn.focus();
  }

  /* ---------- Activación y barra de herramientas ---------- */
  function activar(el) {
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest(".nl-fig__tools")) return;
      abrirVisor(el, el.dataset.sxNombre || "figura");
    });
    el.addEventListener("keydown", function (e) {
      if (e.target !== el) return;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrirVisor(el, el.dataset.sxNombre || "figura"); }
    });
  }

  function barraHerramientas(caja, nombre) {
    var tools = ce("div", "nl-fig__tools");
    function tb(icono, etiqueta, fn) {
      var b = ce("button", "nl-fig__btn", ICON[icono] + "<span>" + etiqueta + "</span>");
      b.type = "button"; b.title = etiqueta; b.setAttribute("aria-label", etiqueta);
      b.addEventListener("click", function (e) { e.stopPropagation(); fn(b); });
      tools.appendChild(b);
      return b;
    }
    tb("full", "Pantalla completa", function () { abrirVisor(caja, nombre); });
    tb("down", "PNG", function (b) {
      var osc = esOscuro();
      b.disabled = true;
      aPNG(caja._sxOriginal, osc, nombre + "-" + (osc ? "oscuro" : "claro") + ".png")
        .catch(function (e) { window.alert(e && e.message ? e.message : "No se pudo descargar la figura"); })
        .then(function () { b.disabled = false; });
    });
    return tools;
  }

  function preparar() {
    var pagina = (location.pathname.split("/").pop() || "figura").replace(/\.html?$/i, "") || "figura";
    var lista = document.querySelectorAll('.md-typeset img[src*="assets/figuras/"]');
    Array.prototype.forEach.call(lista, function (img, i) {
      if (img.dataset.zoomReady) return;
      img.dataset.zoomReady = "true";
      var nombre = pagina + "-imagen-" + (i < 9 ? "0" : "") + (i + 1);
      img.dataset.sxNombre = nombre;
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
        caja.dataset.sxNombre = nombre;
        var titulo = original.querySelector("title");
        caja.setAttribute("aria-label", img.alt || (titulo ? titulo.textContent : "Ampliar figura"));
        activar(caja);
        caja._sxTools = barraHerramientas(caja, nombre);
        pintar(caja);
        img.replaceWith(caja);
      }).catch(function () { /* se conserva la imagen original */ });
    });
  }

  function repintar() {
    document.querySelectorAll(".sx-fig").forEach(pintar);
    cerrarVisor();
  }

  document.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrarVisor(); });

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
