// NETWORKING · Fórmulas con MathJax (salida SVG, archivo local: no depende de CDN ni de tipografías externas)
window.MathJax = {
  tex: {
    inlineMath: [["\\(", "\\)"]],
    displayMath: [["\\[", "\\]"]],
    processEscapes: true,
    processEnvironments: true
  },
  options: {
    ignoreHtmlClass: ".*|",
    processHtmlClass: "arithmatex"
  }
};

// Compatible con navigation.instant: se vuelven a procesar las fórmulas en cada página cargada
document$.subscribe(function () {
  if (window.MathJax && MathJax.startup && MathJax.typesetPromise) {
    var salida = MathJax.startup.output;
    if (salida && typeof salida.clearCache === "function") salida.clearCache();
    if (typeof MathJax.typesetClear === "function") MathJax.typesetClear();
    if (typeof MathJax.texReset === "function") MathJax.texReset();
    MathJax.typesetPromise();
  }
});
