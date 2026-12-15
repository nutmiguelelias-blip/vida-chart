"""Paquetes de distribución de Carta. Solo incluye archivos de la lista de publicación."""
from pathlib import Path
import base64
import hashlib
import re
import zipfile

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "dist"
OUT.mkdir(exist_ok=True)
FILES = ["index.html", "LICENSE", "README.md", "README.en.md", "docs/METODO.md", "docs/METHOD.md",
         "docs/demo.png", "docs/RESULTS.md", "docs/FIELD.md", "CONTRIBUTING.md",
         "chart/a4.pdf", "chart/a4-en.pdf", "chart/carta.pdf", "chart/letter-en.pdf"]
SCRIPTS = ["app/target.js", "app/geometry.js", "app/measure.js", "app/demo.js",
           "app/print-sample.js", "app/language.js", "app/ui.js"]

def dataurl(name, mime):
    return "data:" + mime + ";base64," + base64.b64encode((ROOT/name).read_bytes()).decode("ascii")

def digest(s):
    b=hashlib.sha256(s.encode("utf-8")).digest()
    return "'sha256-" + base64.b64encode(b).decode("ascii") + "'"

def standalone():
    html=(ROOT/"index.html").read_text(encoding="utf-8")
    css=(ROOT/"app/style.css").read_text(encoding="utf-8")
    html=html.replace('<link rel="stylesheet" href="app/style.css">',"<style>"+css+"</style>")
    paths=re.findall(r'<script src="([^"]+)" defer></script>',html)
    assert paths==SCRIPTS
    html=re.sub(r'  <script src="[^"]+" defer></script>\n',"",html)
    resources={p:dataurl(p,"application/pdf") for p in FILES if p.endswith(".pdf")}
    import json
    code="globalThis.VidaPDF="+json.dumps(resources,separators=(",",":"))+";\n"
    code+="\n".join((ROOT/p).read_text(encoding="utf8") for p in paths)
    assert "</script" not in code.lower()
    html=html.replace("</body>","<script>"+code+"</script>\n</body>")
    html=html.replace("app/mark.svg",dataurl("app/mark.svg","image/svg+xml"))
    html=html.replace('href="./index.html"','href="#main"')
    html=html.replace("script-src 'self'","script-src "+digest(code))
    html=html.replace("style-src 'self'","style-src "+digest(css))
    html=html.replace("img-src 'self' data: blob:","img-src data: blob:")
    notice=(ROOT/"LICENSE").read_text(encoding="utf8")
    html=html.replace("<head>","<head>\n<!--\n"+notice+"-->")
    file=OUT/"vida-chart.html"
    file.write_bytes(html.encode("utf8"))
    return file

def contenido(name):
    if name=="index.html":
        return (OUT/"vida-chart.html").read_bytes()
    if name.endswith(".md"):
        # Dentro del ZIP, los enlaces al código se abren en el repositorio.
        s=(ROOT/name).read_text(encoding="utf8")
        def enlace(m):
            path=((ROOT/name).parent/m.group(1)).resolve().relative_to(ROOT).as_posix()
            if path in FILES:
                return m.group(0)
            return "](https://github.com/nutmiguelelias-blip/vida-chart/blob/main/"+path+")"
        return re.sub(r"\]\(((?!https?://)[^)]+)\)",enlace,s).encode("utf8")
    return (ROOT/name).read_bytes()

def package():
    pages=OUT/"vida-chart.zip"
    with zipfile.ZipFile(pages,"w",zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for name in FILES:
            info=zipfile.ZipInfo(name, date_time=(2026,12,15,0,0,0))
            info.create_system=3
            info.external_attr=0o100644 << 16
            z.writestr(info,contenido(name),compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
    with zipfile.ZipFile(pages) as z:
        assert not z.testzip() and z.namelist()==FILES
        for name in FILES:
            assert z.read(name)==contenido(name)
    return pages

if __name__=="__main__":
    files=[standalone(),package()]
    sums="".join(hashlib.sha256(f.read_bytes()).hexdigest()+"  "+f.name+"\n" for f in files)
    (OUT/"SHA256SUMS.txt").write_bytes(sums.encode("ascii"))
    print(sums)
