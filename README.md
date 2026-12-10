<p align="center">
  <img src="docs/assets/logo.png" alt="NETWORKING LAB" width="120">
</p>

<h1 align="center">NETWORKING LAB</h1>

<h2 align="center">
  <strong>Fundamentos, Arquitecturas y Despliegue Práctico</strong>
</h2>

<p align="center">
  <a href="https://asideloko.github.io/Fundamentos-de-Redes/">
    Acceder al sitio
  </a>
  &nbsp;·&nbsp;
  <a href="https://leanpub.com/networking-fundamentos">
    Conseguir el libro 
  </a>
</p>

---

Este repositorio presenta el contenido de mencionado Libro presentandolo desde una versión digital enfocada a la fácil consulta y navegación, así como integración de recursos y enlaces complementarios.

La documentación está organizada para ofrecer un recorrido progresivo por los principales componentes, tecnologías, protocolos y conceptos que intervienen en el diseño, funcionamiento, administración y despliegue de redes.

Su contenido se presenta mediante una publicación web estructurada, con navegación temática, material de referencia, diagramas, figuras, tablas y ejemplos técnicos.

**Autor:** Guillermo Castillo  
**Edición:** 1 · 2026  
**Identidad editorial:** SecOpsMX

## Contenido

La publicación comprende 15 temas organizados en tres bloques, además de secciones preliminares y material de consulta.

| Bloque | Temas | Ámbito |
|---|---|---|
| I | 01–05 | Fundamentos de redes, transmisión de datos, componentes, direccionamiento IP, subredes, conmutación y segmentación. |
| II | 06–10 | Enrutamiento, protocolos y servicios, seguridad, VPN, tunelización e infraestructura WAN y Core. |
| III | 11–15 | Arquitectura empresarial, arquitecturas modernas, monitoreo, diagnóstico, herramientas Linux e implementación práctica integral. |

El contenido se complementa con:

- Conclusión.
- Glosario técnico.
- Acrónimos.
- Anexos.
- Sistema gráfico.
- Referencias bibliográficas.
- Derechos de autor, licencia y aviso legal.

La publicación utiliza Zensical para organizar y presentar el contenido como un sitio documental.

## Organización

El contenido se distribuye en directorios según su función y relación con las distintas secciones de la publicación.

```text
Fundamentos-de-Redes/
│
├── docs/
│   ├── index.md
│   │
│   ├── 00-PRELIMINARES/
│   │
│   ├── 01-TEMAS/
│   │
│   ├── 02-REFERENCIA/
│   │
│   ├── 03-ANEXOS/
│   │
│   ├── assets/
│   │   └── figuras/
│   │
│   ├── stylesheets/
│   ├── javascripts/
│   └── fonts/
│
├── overrides/
│
├── scripts/
│   ├── validar.py
│   ├── exportar_pdf.py
│   └── print.css
│
├── .github/
│   └── workflows/
│       └── docs.yml
│
├── requirements.txt
├── requirements-pdf.txt
├── zensical.toml
└── README.md
```

## Entorno de trabajo

La documentación utiliza Zensical de modo estático mediante Github-pages 

Para consultar el contenido localmente, clona el repositorio:

```bash
git clone https://github.com/asideloko/Fundamentos-de-Redes.git

cd Fundamentos-de-Redes
```

Instala las dependencias:

```bash
python -m pip install -r requirements.txt
```

Inicia la vista previa:

```bash
zensical serve
```


Para generar la versión estática:

```bash
zensical build
```

El sitio estará disponible en:

```text
http://localhost:8000
```

## Exportación a PDF

La publicación también dispone de un procedimiento de exportación a PDF mediante `scripts/exportar_pdf.py`.

El script detalla sus características funciones y procesos que ejecuta, para validar y verificar los recursos dependencias y herramientas necesarias, construir un entorno virtual y realizar la ejecución y construcción del PDF, su ejecución contempla todo el procedimiento, a fin de resumir a una sola línea de comando para obtener el resultado. 


Para ejecutarlo:

```bash
python scripts/exportar_pdf.py
```

Las dependencias específicas para esta operación se encuentran en `requirements-pdf.txt`, y se integran en el propio flujo de ejecución del script.

## Recursos relacionados

Visita el sitio de laboratorios prácticos, que complementan este proyecto teórico-práctico 

[NETWORKING LAB — Laboratorios prácticos](https://asideloko.github.io/Networking-Lab/)


## Licencia y derechos de autor

La obra se distribuye bajo la licencia:

**Creative Commons Atribución-NoComercial-SinDerivadas 4.0 Internacional (CC BY-NC-ND 4.0).**

[Consultar la licencia](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.es).

Los avisos y condiciones de uso se encuentran en la sección de derechos de autor de la publicación.

---

<p align="center">
  <strong>NETWORKING LAB</strong>
  <br>
  <sub>SecOpsMX · Guillermo Castillo · 2026</sub>
</p>
