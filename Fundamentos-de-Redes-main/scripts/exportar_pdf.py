#!/usr/bin/env python3
# -*- coding: utf-8 -*-

"""
EXPORTADOR DE DOCUMENTOS PDF
NETWORKING — Fundamentos, Arquitecturas y Despliegue Práctico

Este programa administra las dependencias necesarias para construir
el sitio documental y generar un único archivo PDF mediante Chromium.
"""

# ============================================================
# 1. IMPORTACIÓN DE MÓDULOS
# ============================================================

import argparse
import functools
import http.server
import os
import shutil
import subprocess
import sys
import threading
import venv

from pathlib import Path


# ============================================================
# 2. CONFIGURACIÓN DE RUTAS
# ============================================================

RAIZ = Path(__file__).resolve().parent.parent
DOCS = RAIZ / "docs"
SITE = RAIZ / "site"
SCRIPTS = RAIZ / "scripts"

REQUIREMENTS_MAIN = RAIZ / "requirements.txt"
REQUIREMENTS_PDF = RAIZ / "requirements-pdf.txt"
PRINT_CSS = SCRIPTS / "print.css"

VENV_DIR = RAIZ / ".venv-pdf"

if os.name == "nt":
    PYTHON_VENV = VENV_DIR / "Scripts" / "python.exe"
    BIN_VENV = VENV_DIR / "Scripts"
else:
    PYTHON_VENV = VENV_DIR / "bin" / "python"
    BIN_VENV = VENV_DIR / "bin"

VARIABLE_ENTORNO = "NETWORKING_PDF_VENV"


# ============================================================
# 3. MENSAJES DEL PROGRAMA
# ============================================================

def info(mensaje):
    print(f"\n[INFO] {mensaje}", flush=True)


def correcto(mensaje):
    print(f"[OK] {mensaje}", flush=True)


def advertencia(mensaje):
    print(f"[AVISO] {mensaje}", flush=True)


def error(mensaje):
    print(f"\n[ERROR] {mensaje}", file=sys.stderr, flush=True)
    raise SystemExit(1)


# ============================================================
# 4. EJECUCIÓN DE COMANDOS
# ============================================================

def ejecutar(comando, descripcion, cwd=RAIZ, entorno=None):
    """
    Ejecuta comandos del sistema y verifica su resultado.
    """

    info(descripcion)

    try:
        subprocess.run(
            comando,
            cwd=str(cwd),
            env=entorno,
            check=True
        )

    except FileNotFoundError:
        error(f"No se encontró el ejecutable: {comando[0]}")

    except subprocess.CalledProcessError as exc:
        error(
            f"No se pudo completar la operación: {descripcion}\n"
            f"Código de salida: {exc.returncode}"
        )


# ============================================================
# 5. VERIFICACIÓN DE PYTHON
# ============================================================

def comprobar_python():
    """
    Verifica la versión de Python disponible en el sistema.
    """

    if sys.version_info < (3, 9):
        error(
            "Se requiere Python 3.9 o superior.\n"
            f"Versión detectada: {sys.version.split()[0]}"
        )

    correcto(f"Python {sys.version.split()[0]} disponible.")


# ============================================================
# 6. VERIFICACIÓN DE ARCHIVOS DEL PROYECTO
# ============================================================

def comprobar_archivos():
    """
    Comprueba la disponibilidad de los archivos necesarios
    para construir el sitio y generar el documento PDF.
    """

    archivos = [
        REQUIREMENTS_MAIN,
        REQUIREMENTS_PDF,
        PRINT_CSS,
        DOCS,
    ]

    for archivo in archivos:
        if not archivo.exists():
            error(f"No se encontró: {archivo}")

    if not REQUIREMENTS_MAIN.is_file():
        error("requirements.txt no es un archivo válido.")

    if not REQUIREMENTS_PDF.is_file():
        error("requirements-pdf.txt no es un archivo válido.")

    if not PRINT_CSS.is_file():
        error("No se encontró scripts/print.css.")

    if not DOCS.is_dir():
        error("No se encontró el directorio docs/.")

    correcto("Archivos del proyecto verificados.")


# ============================================================
# 7. CREACIÓN DEL ENTORNO VIRTUAL
# ============================================================

def crear_entorno_virtual():
    """
    Crea un entorno virtual independiente para las dependencias
    del exportador y reinicia el programa con su intérprete.
    """

    if (
        os.environ.get(VARIABLE_ENTORNO) == "1"
        and Path(sys.prefix).resolve() == VENV_DIR.resolve()
    ):
        correcto("Entorno virtual activo.")
        return

    if not PYTHON_VENV.is_file():

        info("Creando entorno virtual de Python...")

        try:
            venv.EnvBuilder(
                system_site_packages=False,
                clear=False,
                with_pip=True
            ).create(VENV_DIR)

        except Exception as exc:
            error(
                "No se pudo crear el entorno virtual.\n"
                "En distribuciones Debian o Kali Linux puede ser "
                "necesario instalar el paquete python3-venv:\n\n"
                "sudo apt update\n"
                "sudo apt install python3-venv\n\n"
                f"Detalle: {exc}"
            )

    if not PYTHON_VENV.is_file():
        error("No se encontró el intérprete del entorno virtual.")

    correcto("Entorno virtual disponible.")

    # Configura las variables de entorno para utilizar el
    # intérprete y los ejecutables instalados en el entorno virtual.

    nuevo_entorno = os.environ.copy()

    nuevo_entorno[VARIABLE_ENTORNO] = "1"
    nuevo_entorno["VIRTUAL_ENV"] = str(VENV_DIR)

    nuevo_entorno["PATH"] = (
        str(BIN_VENV)
        + os.pathsep
        + nuevo_entorno.get("PATH", "")
    )

    info("Iniciando el programa con el entorno virtual...")

    argumentos = [
        str(PYTHON_VENV),
        str(Path(__file__).resolve()),
        *sys.argv[1:]
    ]

    os.execve(
        str(PYTHON_VENV),
        argumentos,
        nuevo_entorno
    )


# ============================================================
# 8. PREPARACIÓN DE PIP
# ============================================================

def preparar_pip():
    """
    Actualiza pip, setuptools y wheel dentro del entorno virtual.
    """

    if Path(sys.prefix).resolve() != VENV_DIR.resolve():
        error("No se puede ejecutar pip fuera del entorno virtual.")

    ejecutar(
        [
            sys.executable,
            "-m",
            "pip",
            "install",
            "--upgrade",
            "pip",
            "setuptools",
            "wheel"
        ],
        "Actualizando herramientas de instalación de Python."
    )

    correcto("Herramientas de instalación preparadas.")


# ============================================================
# 9. INSTALACIÓN DE DEPENDENCIAS
# ============================================================

def instalar_dependencias():
    """
    Instala los paquetes declarados en los archivos de requisitos.

    requirements.txt:
        Dependencias principales del proyecto.

    requirements-pdf.txt:
        Dependencias necesarias para la exportación PDF.
    """

    ejecutar(
        [
            sys.executable,
            "-m",
            "pip",
            "install",
            "-r",
            str(REQUIREMENTS_MAIN)
        ],
        "Instalando dependencias principales."
    )

    ejecutar(
        [
            sys.executable,
            "-m",
            "pip",
            "install",
            "-r",
            str(REQUIREMENTS_PDF)
        ],
        "Instalando dependencias de exportación PDF."
    )

    correcto("Dependencias instaladas.")


# ============================================================
# 10. VERIFICACIÓN DE DEPENDENCIAS
# ============================================================

def comprobar_dependencias():
    """
    Comprueba que Playwright y Zensical estén disponibles.
    """

    if Path(sys.prefix).resolve() != VENV_DIR.resolve():
        error("El intérprete activo no pertenece al entorno virtual.")

    try:
        import playwright.sync_api
    except ImportError:
        error("No se pudo importar Playwright.")

    zensical = shutil.which("zensical")

    if not zensical:
        error("No se encontró el ejecutable de Zensical.")

    correcto("Playwright disponible.")
    correcto("Zensical disponible.")


# ============================================================
# 11. INSTALACIÓN DE CHROMIUM
# ============================================================

def instalar_chromium():
    """
    Instala Chromium mediante el módulo de Playwright.

    El navegador se instala utilizando el mismo intérprete
    de Python que administra las dependencias del proyecto.
    """

    ejecutar(
        [
            sys.executable,
            "-m",
            "playwright",
            "install",
            "chromium"
        ],
        "Comprobando e instalando Chromium."
    )

    correcto("Chromium disponible.")


# ============================================================
# 12. PREPARACIÓN DEL ENTORNO DE EJECUCIÓN
# ============================================================

def preparar_entorno():

    comprobar_python()
    comprobar_archivos()

    crear_entorno_virtual()

    preparar_pip()
    instalar_dependencias()
    comprobar_dependencias()
    instalar_chromium()


# ============================================================
# 13. IMPORTACIÓN DE PLAYWRIGHT
# ============================================================

preparar_entorno()

from playwright.sync_api import sync_playwright


# ============================================================
# 14. ORDEN EDITORIAL DEL DOCUMENTO
# ============================================================

ORDEN = (
    [
        "00-PRELIMINARES/derechos-de-autor.md",
        "00-PRELIMINARES/laboratorio.md",
        "00-PRELIMINARES/apertura.md",
    ]
    + [
        f"01-TEMAS/tema-{i:02d}.md"
        for i in range(1, 16)
    ]
    + [
        "01-TEMAS/conclusion.md",
        "02-REFERENCIA/glosario.md",
        "03-ANEXOS/anexos.md",
        "02-REFERENCIA/acronimos.md",
        "03-ANEXOS/sistema-grafico.md",
        "03-ANEXOS/derechos-de-autor.md",
        "03-ANEXOS/referencias.md",
    ]
)


# ============================================================
# 15. DISEÑO DE PORTADA
# ============================================================

PORTADA = """<section class="pdf-portada md-typeset">
  <div class="p-linea"></div>
  <p class="p-titulo">NETWORKING</p>
  <p class="p-sub">Fundamentos, Arquitecturas<br>y Despliegue Práctico.</p>
  <p class="p-desc">Una aproximación técnico-didáctica desde la capa física hasta las arquitecturas
  modernas (Zero Trust, SASE, SD-WAN), VPN, monitoreo y herramientas Linux.</p>
  <p class="p-ed">Edición 1, 2026.<br>SecOpsMX. | Guillermo Castillo.</p>
</section>"""


# ============================================================
# 16. CONVERSIÓN DE RUTAS
# ============================================================

def url_de(md):
    """
    Convierte la ruta de un documento Markdown en su página HTML.
    """

    return "/" + md[:-3] + ".html"


# ============================================================
# 17. VERIFICACIÓN DE SECCIONES
# ============================================================

def comprobar_secciones():
    """
    Verifica la existencia de los documentos originales y
    sus correspondientes páginas HTML generadas por Zensical.
    """

    for md in ORDEN:

        archivo_md = DOCS / md
        archivo_html = SITE / (md[:-3] + ".html")

        if not archivo_md.is_file():
            error(f"Falta el documento: docs/{md}")

        if not archivo_html.is_file():
            error(f"Falta la página generada: site/{md[:-3]}.html")

    correcto("Secciones del documento verificadas.")


# ============================================================
# 18. SERVIDOR HTTP LOCAL
# ============================================================

class Silencioso(http.server.SimpleHTTPRequestHandler):
    """
    Atiende las solicitudes locales de Chromium sin generar
    mensajes individuales de acceso en la terminal.
    """

    def log_message(self, *args, **kwargs):
        pass


# ============================================================
# 19. PROCESO PRINCIPAL DE EXPORTACIÓN
# ============================================================

def main():

    # --------------------------------------------------------
    # 19.1. Argumentos de ejecución
    # --------------------------------------------------------

    ap = argparse.ArgumentParser(
        description="Exportación del documento completo a PDF."
    )

    ap.add_argument(
        "-o",
        "--salida",
        default=str(RAIZ / "NETWORKING.pdf"),
        help="Ruta del archivo PDF de salida."
    )

    ap.add_argument(
        "--sin-build",
        action="store_true",
        help="Utiliza el sitio existente sin reconstruirlo."
    )

    ap.add_argument(
        "--sin-portada",
        action="store_true",
        help="Omite la portada del documento."
    )

    a = ap.parse_args()

    # --------------------------------------------------------
    # 19.2. Construcción del sitio documental
    # --------------------------------------------------------

    if not a.sin_build:

        zensical = shutil.which("zensical")

        if not zensical:
            error("No se encontró Zensical.")

        ejecutar(
            [zensical, "build"],
            "Construyendo el sitio documental con Zensical."
        )

    else:
        advertencia("Se utilizará el sitio existente.")

    # --------------------------------------------------------
    # 19.3. Verificación de las páginas HTML
    # --------------------------------------------------------

    comprobar_secciones()

    # --------------------------------------------------------
    # 19.4. Inicio del servidor local
    # --------------------------------------------------------

    handler = functools.partial(
        Silencioso,
        directory=str(SITE)
    )

    srv = http.server.ThreadingHTTPServer(
        ("127.0.0.1", 0),
        handler
    )

    hilo_servidor = threading.Thread(
        target=srv.serve_forever,
        daemon=True
    )

    hilo_servidor.start()

    base = f"http://127.0.0.1:{srv.server_address[1]}"

    # --------------------------------------------------------
    # 19.5. Configuración de Chromium
    # --------------------------------------------------------

    opts = {}

    if os.environ.get("CHROMIUM_PATH"):

        opts["executable_path"] = os.environ["CHROMIUM_PATH"]

        opts["args"] = os.environ.get(
            "CHROMIUM_ARGS",
            "--no-sandbox"
        ).split()

    # --------------------------------------------------------
    # 19.6. Lectura de la hoja de estilos de impresión
    # --------------------------------------------------------

    css = PRINT_CSS.read_text(encoding="utf8")

    # --------------------------------------------------------
    # 19.7. Extracción y composición del documento
    # --------------------------------------------------------

    try:

        with sync_playwright() as p:

            br = p.chromium.launch(**opts)

            try:

                pg = br.new_page()

                pg.set_default_timeout(600_000)

                trozos = []

                # Extrae el contenido HTML de cada sección
                # siguiendo el orden editorial establecido.

                for md in ORDEN:

                    pg.goto(
                        base + url_de(md),
                        wait_until="domcontentloaded"
                    )

                    html = pg.evaluate(
                        "document.querySelector("
                        "'.md-content__inner'"
                        ").innerHTML"
                    )

                    if html is None:
                        error(
                            "No se pudo extraer el contenido de "
                            f"la sección: {md}"
                        )

                    trozos.append((md, html))

                    print("·", md, flush=True)

                # Utiliza la página de conclusión como estructura
                # base para conservar los estilos del sitio.

                pg.goto(
                    base + url_de("01-TEMAS/conclusion.md"),
                    wait_until="networkidle"
                )

                pg.emulate_media(media="print")

                # Inserta las secciones extraídas y los estilos
                # adicionales en el documento de impresión.

                pg.evaluate(
                    """([portada, trozos, css, conPortada]) => {

                        document.body.setAttribute(
                            'data-md-color-scheme',
                            'default'
                        );

                        document.documentElement.setAttribute(
                            'data-md-color-scheme',
                            'default'
                        );

                        const st = document.createElement('style');
                        st.textContent = css;
                        document.head.appendChild(st);

                        const cont = document.querySelector(
                            '.md-content__inner'
                        );

                        cont.innerHTML = (conPortada ? portada : '') +
                          trozos.map(([md, h]) =>
                            `<section class="pdf-seccion"
                                      data-src="${md}">${h}</section>`
                          ).join('');

                        cont.querySelectorAll(
                            '.headerlink, .md-content__button'
                        ).forEach(e => e.remove());

                        cont.querySelectorAll(
                            'img[loading]'
                        ).forEach(i => i.loading = 'eager');

                    }""",
                    [
                        PORTADA,
                        trozos,
                        css,
                        not a.sin_portada
                    ]
                )

                # Procesa las fórmulas MathJax, espera la carga
                # de las fuentes y comprueba las imágenes.

                pg.evaluate(
                    """async () => {

                        if (
                            window.MathJax &&
                            MathJax.typesetPromise
                        ) {
                            await MathJax.typesetPromise();
                        }

                        await document.fonts.ready;

                        await Promise.all(
                            [...document.images].map(i =>
                                i.complete
                                    ? 1
                                    : new Promise(r => {
                                        i.onload = i.onerror = r;
                                    })
                            )
                        );

                    }"""
                )

                pg.wait_for_timeout(1500)

                # Genera el documento PDF en formato Letter,
                # conservando los fondos, estilos y numeración.

                pg.pdf(
                    path=a.salida,
                    format="Letter",
                    print_background=True,
                    prefer_css_page_size=True,
                    display_header_footer=True,
                    outline=True,
                    tagged=True,

                    header_template="<span></span>",

                    footer_template=(
                        '<div style="width:100%;'
                        'text-align:center;'
                        'font-size:8px;'
                        'color:#5b18cc;'
                        'font-family:Arial,sans-serif;">'
                        '<span class="pageNumber"></span>'
                        '</div>'
                    )
                )

                correcto("Documento PDF generado.")

            finally:
                br.close()

    finally:
        # Finaliza el servidor HTTP y libera sus recursos.

        srv.shutdown()
        srv.server_close()
        hilo_servidor.join(timeout=5)

    # --------------------------------------------------------
    # 19.8. VERIFICACIÓN DEL ARCHIVO GENERADO
    # --------------------------------------------------------

    archivo_pdf = Path(a.salida).expanduser().resolve()

    if not archivo_pdf.is_file():
        error("No se encontró el archivo PDF generado.")

    if archivo_pdf.stat().st_size == 0:
        error("El archivo PDF generado está vacío.")

    correcto(f"Archivo generado: {archivo_pdf}")


# ============================================================
# 20. INICIO DEL PROGRAMA
# ============================================================

if __name__ == "__main__":
    main()
