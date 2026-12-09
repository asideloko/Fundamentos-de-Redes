# NETWORKING · Fundamentos, Arquitecturas y Despliegue Práctico

Sitio web del libro (Edición 1, 2026) construido con [Zensical](https://zensical.org), con el mismo diseño del sitio de laboratorios.

- Autor: Guillermo Castillo · SecOpsMX
- Laboratorios: <https://asideloko.github.io/Networking-Lab/>

## Estructura

```
docs/
  index.md              Portada
  00-PRELIMINARES/      Laboratorio y apertura
  01-TEMAS/             Temas 1–15 y conclusión
  02-REFERENCIA/        Glosario y acrónimos
  03-ANEXOS/            Anexos y derechos de autor
  assets/figuras/       Figuras y tablas (SVG)
  stylesheets/ javascripts/ fonts/
overrides/              Plantillas del tema
scripts/validar.py      Validación de enlaces, imágenes y menú
zensical.toml           Configuración y menú
```

## Uso local

```bash
python -m pip install -r requirements.txt
python scripts/validar.py
zensical serve      # vista previa en http://localhost:8000
zensical build      # genera site/
```

La publicación en GitHub Pages se hace con el flujo de `.github/workflows/docs.yml` al subir a `main`.

## Exportar el libro a PDF

Conserva el estilo del sitio (tipografía, colores, figuras SVG, fórmulas, código y tablas):

```bash
pip install -r requirements-pdf.txt
playwright install chromium
python scripts/exportar_pdf.py          # genera NETWORKING.pdf (construye el sitio antes)
```

El orden es el de la edición impresa: portada, derechos de autor, laboratorio, apertura, los 15 temas,
conclusión, glosario, anexos y acrónimos (con sistema gráfico, aviso legal y referencias).
La hoja de impresión está en `scripts/print.css`; el orden, en la lista `ORDEN` de `scripts/exportar_pdf.py`.
