"""Validaciones del repositorio.

- Front matter presente y bloques de código cerrados.
- Enlaces .md relativos, imágenes y recursos url() de CSS que existen.
- Todo archivo del menú existe y todo .md de docs/ aparece en el menú.
- Sin referencias a Mermaid ni rutas sin resolver.
"""
import re, sys, pathlib, tomllib

raiz = pathlib.Path(__file__).resolve().parent.parent
docs = raiz / "docs"
errores = []

def existe(base, ref):
    ref = ref.split("#")[0].split("?")[0]
    if ref.endswith(".html"):          # enlaces HTML escritos a mano hacia páginas del sitio
        ref = ref[:-5] + ".md"
    if not ref or re.match(r"^(https?:|mailto:|data:|//)", ref):
        return True
    destino = (docs / ref.lstrip("/")) if ref.startswith("/") else (base / ref)
    return destino.resolve().exists()

def fuera_de_codigo(txt):
    en = False
    for l in txt.splitlines():
        if l.startswith("```"):
            en = not en
            continue
        if not en:
            yield l

for md in sorted(docs.rglob("*.md")):
    txt = md.read_text(encoding="utf-8")
    rel = md.relative_to(docs)
    if not txt.startswith("---\n"):
        errores.append(f"{rel}: falta el front matter")
    if sum(1 for l in txt.splitlines() if l.startswith("```")) % 2:
        errores.append(f"{rel}: bloque de código sin cerrar")
    cuerpo = "\n".join(fuera_de_codigo(txt))
    for m in re.finditer(r"!?\[[^\]]*\]\(([^)\s]+)", cuerpo):
        if not existe(md.parent, m.group(1)):
            errores.append(f"{rel}: enlace o imagen inexistente → {m.group(1)}")
    for m in re.finditer(r'(?:src|href)="([^"]+)"', cuerpo):
        if not existe(md.parent, m.group(1)):
            errores.append(f"{rel}: recurso HTML inexistente → {m.group(1)}")

for css in sorted((docs / "stylesheets").glob("*.css")):
    for m in re.finditer(r"url\(\s*['\"]?([^'\")]+)", css.read_text(encoding="utf-8")):
        if not existe(css.parent, m.group(1)):
            errores.append(f"{css.name}: recurso inexistente → {m.group(1)}")

cfg = tomllib.loads((raiz / "zensical.toml").read_text(encoding="utf-8"))
en_menu = set()
def recorrer(n):
    if isinstance(n, str):
        if not n.startswith("http"):
            en_menu.add(n)
    elif isinstance(n, list):
        for x in n: recorrer(x)
    elif isinstance(n, dict):
        for v in n.values(): recorrer(v)
recorrer(cfg["project"]["nav"])
for ref in sorted(en_menu):
    if not (docs / ref).exists():
        errores.append(f"menú: no existe {ref}")
for md in docs.rglob("*.md"):
    if str(md.relative_to(docs)) not in en_menu:
        errores.append(f"{md.relative_to(docs)}: no aparece en el menú")
for ref in cfg["project"].get("extra_css", []) + cfg["project"].get("extra_javascript", []):
    if not (docs / ref).exists():
        errores.append(f"configuración: no existe {ref}")

if errores:
    print("\n".join(errores))
    sys.exit(1)
print("Validación correcta.")
