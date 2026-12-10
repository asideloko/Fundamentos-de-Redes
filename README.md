<p align="center">
  <img src="docs/assets/logo.png" alt="SecOpsMX" width="112">
</p>

<h1 align="center">NETWORKING</h1>

<p align="center">
  <strong>Fundamentos, Arquitecturas y Despliegue Práctico</strong>
</p>

<p align="center">
  <a href="https://asideloko.github.io/Networking-Lab/">
    Laboratorios prácticos
  </a>
</p>

---

Sitio web del libro **NETWORKING** (Edición 1, 2026), construido con [Zensical](https://zensical.org/).

**Autor:** Guillermo Castillo · SecOpsMX

---

## Contenido

El libro recorre las redes de computadoras desde la capa física hasta las arquitecturas modernas:

- **15 temas**, de los fundamentos de redes a la implementación práctica integral.
- Conclusión, glosario y acrónimos.
- Anexos gráficos y sistema de diagramas.
- Figuras y tablas en SVG, fórmulas en LaTeX y bloques de código con resaltado.

## Estructura del repositorio

```text
docs/
├── index.md                Portada
├── 00-PRELIMINARES/        Laboratorio y apertura
├── 01-TEMAS/               Temas 1–15 y conclusión
├── 02-REFERENCIA/          Glosario y acrónimos
├── 03-ANEXOS/              Anexos y derechos de autor
├── assets/figuras/         Figuras y tablas (SVG)
└── stylesheets/, javascripts/, fonts/
overrides/                  Plantillas del tema
scripts/
├── validar.py              Valida enlaces, imágenes y menú
├── exportar_pdf.py         Exporta el libro a PDF
└── print.css               Hoja de estilo de impresión
zensical.toml               Configuración y menú de navegación
```

## Uso local

Instala las dependencias, valida el contenido y levanta la vista previa:

```bash
python -m pip install -r requirements.txt
python scripts/validar.py     # revisa enlaces, imágenes y menú
zensical serve                # vista previa en http://localhost:8000
```

Para generar el sitio estático en la carpeta `site/`:

```bash
zensical build
```

## Publicación

El sitio se publica en GitHub Pages de forma automática: el flujo
`.github/workflows/docs.yml` se ejecuta al subir cambios a la rama `main`.

El estado de cada despliegue se consulta en la pestaña **Actions** del repositorio.

## Exportar el libro a PDF

La exportación conserva el estilo del sitio: tipografía, colores, figuras SVG, fórmulas, código y tablas.

```bash
python scripts/exportar_pdf.py
```

La ejecución contempla todo lo necesario, solo realiza la descarga y descomprime, o clona este repositorio accede a la carpeta raíz y realiza la ejecución, el archivo exportar_pdf.py explica paso a paso y detalla su función paso a paso.

## Contribuir

Los textos están en Markdown dentro de `docs/`. Antes de subir cambios, ejecuta `python scripts/validar.py` para detectar enlaces o imágenes rotos y archivos que falten en el menú de `zensical.toml`.

## Licencia

Esta obra se distribuye bajo la licencia
[Creative Commons Atribución-NoComercial-SinDerivadas 4.0 Internacional (CC BY-NC-ND 4.0)](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.es).

El aviso legal completo está en la sección **Derechos de autor** del sitio.
