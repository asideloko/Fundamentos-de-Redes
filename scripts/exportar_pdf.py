#!/usr/bin/env python3
"""Exporta el libro completo a un solo PDF conservando el estilo del sitio (Zensical).

Uso:
    pip install playwright pypdf && playwright install chromium
    python scripts/exportar_pdf.py                 # construye el sitio y genera NETWORKING.pdf
    python scripts/exportar_pdf.py --sin-build     # reutiliza ./site ya construido
    python scripts/exportar_pdf.py -o salida.pdf

Cómo funciona: sirve ./site en local, descarga el contenido de cada sección en el orden del libro,
lo junta en una sola página con las hojas de estilo reales del sitio (+ scripts/print.css),
espera a las fuentes, imágenes SVG y fórmulas MathJax y la imprime con Chromium.
"""
import argparse, functools, http.server, os, subprocess, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parent.parent

# Orden de aparición (referencia: PDF de la edición). Rutas relativas a docs/.
ORDEN = (["00-PRELIMINARES/derechos-de-autor.md",
          "00-PRELIMINARES/laboratorio.md",
          "00-PRELIMINARES/apertura.md"]
         + [f"01-TEMAS/tema-{i:02d}.md" for i in range(1, 16)]
         + ["01-TEMAS/conclusion.md",
            "02-REFERENCIA/glosario.md",
            "03-ANEXOS/anexos.md",
            "02-REFERENCIA/acronimos.md",
            "03-ANEXOS/sistema-grafico.md",
            "03-ANEXOS/derechos-de-autor.md",
            "03-ANEXOS/referencias.md"])

PORTADA = """<section class="pdf-portada md-typeset">
  <div class="p-linea"></div>
  <p class="p-titulo">NETWORKING</p>
  <p class="p-sub">Fundamentos, Arquitecturas<br>y Despliegue Práctico.</p>
  <p class="p-desc">Una aproximación técnico-didáctica desde la capa física hasta las arquitecturas
  modernas (Zero Trust, SASE, SD-WAN), VPN, monitoreo y herramientas Linux.</p>
  <p class="p-ed">Edición 1, 2026.<br>SecOpsMX. | Guillermo Castillo.</p>
</section>"""

def url_de(md): return "/" + md[:-3] + ".html"   # el sitio se genera sin URLs de directorio

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("-o", "--salida", default=str(RAIZ / "NETWORKING.pdf"))
    ap.add_argument("--sin-build", action="store_true")
    ap.add_argument("--sin-portada", action="store_true")
    a = ap.parse_args()

    if not a.sin_build:
        subprocess.run(["zensical", "build"], cwd=RAIZ, check=True)
    site = RAIZ / "site"
    for md in ORDEN:
        if not (RAIZ / "docs" / md).exists():
            sys.exit(f"Falta docs/{md}")
        if not (site / (md[:-3] + ".html")).exists():
            sys.exit(f"Falta site/{md[:-3]}.html (ejecuta sin --sin-build)")

    class Silencioso(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args, **kw): pass
    handler = functools.partial(Silencioso, directory=str(site))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_address[1]}"

    opts = {}
    if os.environ.get("CHROMIUM_PATH"):
        opts["executable_path"] = os.environ["CHROMIUM_PATH"]
        opts["args"] = os.environ.get("CHROMIUM_ARGS", "--no-sandbox").split()
    css = (RAIZ / "scripts" / "print.css").read_text(encoding="utf8")

    with sync_playwright() as p:
        br = p.chromium.launch(**opts)
        pg = br.new_page()
        pg.set_default_timeout(600_000)
        # 1) Contenido de cada sección (HTML ya generado por Zensical)
        trozos = []
        for md in ORDEN:
            pg.goto(base + url_de(md), wait_until="domcontentloaded")
            html = pg.evaluate("document.querySelector('.md-content__inner').innerHTML")
            trozos.append((md, html))
            print("·", md)
        # 2) Página-armazón con las hojas de estilo reales del sitio (todas las secciones están a la misma profundidad)
        pg.goto(base + url_de("01-TEMAS/conclusion.md"), wait_until="networkidle")
        pg.emulate_media(media="print")
        pg.evaluate("""([portada, trozos, css, conPortada]) => {
            document.body.setAttribute('data-md-color-scheme', 'default');
            document.documentElement.setAttribute('data-md-color-scheme', 'default');
            const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
            const cont = document.querySelector('.md-content__inner');
            cont.innerHTML = (conPortada ? portada : '') +
              trozos.map(([md, h]) => `<section class="pdf-seccion" data-src="${md}">${h}</section>`).join('');
            cont.querySelectorAll('.headerlink, .md-content__button').forEach(e => e.remove());
            cont.querySelectorAll('img[loading]').forEach(i => i.loading = 'eager');
        }""", [PORTADA, trozos, css, not a.sin_portada])
        # 3) Fórmulas, fuentes e imágenes antes de imprimir
        pg.evaluate("""async () => {
            if (window.MathJax && MathJax.typesetPromise) { await MathJax.typesetPromise(); }
            await document.fonts.ready;
            await Promise.all([...document.images].map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; })));
        }""")
        pg.wait_for_timeout(1500)
        pg.pdf(path=a.salida, format="Letter", print_background=True, prefer_css_page_size=True,
               display_header_footer=True, outline=True, tagged=True,
               header_template="<span></span>",
               footer_template='<div style="width:100%;text-align:center;font-size:8px;color:#5b18cc;'
                               'font-family:Arial,sans-serif;"><span class="pageNumber"></span></div>')
        br.close()
    srv.shutdown()
    print("PDF:", a.salida)

if __name__ == "__main__":
    main()
