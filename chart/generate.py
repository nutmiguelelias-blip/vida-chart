"""Patrón de resolución V.I.D.A. 01 · Dibujo vectorial en unidades físicas."""
from pathlib import Path
import json, math, hashlib
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.pagesizes import A4, letter

# Fuentes estándar de PDF. No se distribuyen archivos de tipografías.
AQUI = Path(__file__).resolve().parent
APP = AQUI.parent / "app"
FUENTES = {"S":"Helvetica", "SB":"Helvetica-Bold", "B":"Helvetica-Bold",
           "M":"Courier", "MB":"Courier-Bold"}
TRADUCCION = {
    "Carta de resolución": "Resolution chart",
    "PATRÓN  01    /    R1": "TARGET  01    /    R1",
    "Franjas verticales y horizontales": "Vertical and horizontal bars",
    "Pares de líneas por milímetro": "Line pairs per millimetre",
    "Bordes a 5° y estrella radial": "5° edges and radial star",
    "Enfoca en la cruz del centro": "Focus on the centre cross",
    "72 PARES": "72 PAIRS",
    "Lectura y textura aleatoria": "Text and random patterns",
    "Texto en puntos   /   Celda en milímetros": "Type in points   /   Cell in millimetres",
    "Escala de grises": "Grey scale",
    "Porcentaje nominal de negro": "Nominal percentage of black",
    "Verifica las dos reglas de 100 mm con una regla física.": "Check both 100 mm bars with a ruler."
}
def hoja(formato,nombre,destino,ingles=False):
    W,H=formato
    c=canvas.Canvas(str(AQUI/destino),pagesize=formato,pageCompression=1,invariant=1)
    c.setTitle("V.I.D.A. Carta · 01 R1 · "+nombre)
    c.setAuthor("V.I.D.A. Carta · nutmiguelelias-blip")
    c.setSubject("V.I.D.A. Carta · 100 % · MIT · github.com/nutmiguelelias-blip/vida-chart")
    c.setKeywords((AQUI.parent / "LICENSE").read_text(encoding="utf8").strip())
    c.translate((W-180*mm)/2,(H-244*mm)/2)
    c.scale(mm,mm)
    c.setLineCap(0)
    def texto(x,y,s,t=8,f="S",tono=0,a="left"):
        c.setFillGray(tono)
        c.setFont(FUENTES[f],t/mm)
        if ingles:
            s=TRADUCCION.get(s,s)
        {"left":c.drawString,"center":c.drawCentredString,"right":c.drawRightString}[a](x,244-y,s)
    def caja(x,y,w,h,g=0):
        c.setFillGray(g)
        c.rect(x,244-y-h,w,h,fill=1,stroke=0)
    def linea(x1,y1,x2,y2,ancho=.15,g=0):
        c.setStrokeGray(g)
        c.setLineWidth(ancho)
        c.line(x1,244-y1,x2,244-y2)
    def poligono(pts,g=0):
        p=c.beginPath()
        for i,(x,y) in enumerate(pts):
            (p.lineTo if i else p.moveTo)(x,244-y)
        p.close()
        c.setFillGray(g)
        c.drawPath(p,fill=1,stroke=0)
    def mmnum(x,n=2):
        return f"{x:.{n}f}".replace(".","." if ingles else ",")
    def seccion(y,id,txt,leyenda):
        caja(10,y-3.5,7,4.65)
        texto(13.5,y-.03,id,7.65,"MB",1,"center")
        texto(19.5,y,txt,9.4,"B")
        texto(170,y,leyenda,7.6,"S",.16,"right")
    m={"id":"VIDA-01-r1","papel":nombre,"hoja_mm":[W/mm,H/mm],
       "origen":"mm desde la esquina superior izquierda de un rectángulo virtual de 180 × 244 mm centrado en el papel. x a la derecha, y hacia abajo.",
       "margen_xy_mm":[(W/mm-180)/2,(H/mm-244)/2],"marcas":[],"bandas":[],
       "reglas_mm":[[[40,229],[140,229]],[[2,72],[2,172]]],
       "bordes":[],"texturas":[],"texto":[],"grises":[]}
    # Marcas cuadradas con anillo blanco, fondo negro y una clave central, para recuperar la orientación.
    for clave,x,y,code in [
         ("A",10,12,["111","101","111"]),("B",170,12,["010","111","010"]),
         ("C",170,232,["101","010","101"]),("D",10,232,["111","010","010"])]:
        caja(x-7,y-7,14,14)
        caja(x-5,y-5,10,10,1)
        for j,row in enumerate(code):
            for i,k in enumerate(row):
                if k=="1":caja(x-3+2*i,y-3+2*j,2,2)
        m["marcas"].append({"clave":clave,"centro":[x,y],"lado":14,"modulo":2,"interior_3x3":code})
    texto(22,8,"V.I.D.A.   /   CARTA",8.9,"MB")
    texto(22,16.6,"Carta de resolución",19.3,"B")
    texto(158,8,"PATRÓN  01    /    R1",8.7,"MB",0,"right")
    texto(158,16.4,nombre+("    ·    ACTUAL SIZE    100 %" if ingles else "    ·    TAMAÑO REAL    100 %"),8.25,"SB",0,"right")
    linea(10,23,170,23,.36)
    seccion(28, "01","Franjas verticales y horizontales","Pares de líneas por milímetro")
    # Cada grupo tiene exactamente el mismo número de franjas negras y huecos blancos.
    for i,dots in enumerate((12,10,8,6,5,4,3,2)):
        w=dots*25.4/600
        fr=1/(2*w)
        x=20+20*i
        n=int(16/(2*w))
        texto(x,33,mmnum(fr),8.55,"MB",0,"center")
        for orden,y in (("vertical",43),("horizontal",63)):
            v=orden=="vertical"
            for k in range(n):
                a=(2*k-n)*w
                if v:caja(x+a,y-8,w,16)
                else:caja(x-8,y+a,16,w)
            m["bandas"].append({"direccion_de_las_rayas":orden,"centro":[x,y],"pares_mm":fr,
                  "ancho_raya_mm":w,"n_pares":n,"longitud_linea":16,"inicio_negro":True})
    # Regla vertical a la izquierda y horizontal al pie. Marcas de milímetro enteras.
    linea(2,72,2,172,.21)
    linea(40,229,140,229,.21)
    for i in range(101):
        a=3.3 if i%10==0 else (2.35 if i%5==0 else 1.15)
        linea(2,72+i,2+a,72+i,.22 if i%10==0 else .14)
        linea(40+i,229,40+i,229-a,.22 if i%10==0 else .14)
        if i%10==0:
            texto(40+i,233.2,str(i),7.5,"M",0,"center")
    for i in (0,50,100):
        texto(6.5,72+i+.65,str(i),6.2,"MB")
    c.saveState()
    c.translate(6.3,244-97)
    c.rotate(90)
    c.setFont(FUENTES["MB"],7/mm)
    c.setFillGray(0)
    c.drawCentredString(0,0,"100 mm")
    c.restoreState()
    linea(10,75,170,75,.17,.36)
    seccion(80,"02","Bordes a 5° y estrella radial","Enfoca en la cruz del centro")
    # Bordes rectos con una inclinación conocida en ambas direcciones.
    for y,oscuro,claro in [(101.5,0,1),(135.5,.26,.76)]:
        for x in (32,148):
            ancho,alto=37,25
            l=x-ancho/2
            t=y-alto/2
            caja(l,t,ancho,alto,claro)
            pendiente=math.tan(math.radians(5))
            if x<90:
                a=(x-pendiente*alto/2,t)
                b=(x+pendiente*alto/2,t+alto)
                pts=[(l,t),a,b,(l,t+alto)]
            else:
                a=(l,y+pendiente*ancho/2)
                b=(l+ancho,y-pendiente*ancho/2)
                pts=[(l,t), (l+ancho,t),b,a]
            poligono(pts,oscuro)
            m["bordes"].append({"centro":[x,y],"dimensiones_mm":[ancho,alto],"segmento":[a,b],
                "gris_nominal_0_negro":[oscuro,claro]})
            if claro==1:
                for sx in (l,l+ancho):
                    for sy in (t,t+alto):
                        linea(sx-1,sy,sx-.25,sy,.14,.3)
                        linea(sx,sy+(-.85 if sy==t else .85),sx,sy+(-.20 if sy==t else .20),.14,.3)
    # 72 pares angulares, radio interior reservado para la cruz de enfoque.
    X,Y,R=90,122,28.6
    c.setFillGray(0)
    for j in range(72):
        ang=math.radians(j*5)
        v=math.radians(j*5+2.5)
        poligono([(X,Y),(X+R*math.cos(ang),Y+R*math.sin(ang)),(X+R*math.cos(v),Y+R*math.sin(v))])
    c.setFillGray(1)
    c.circle(X,244-Y,2.5,fill=1,stroke=0)
    caja(X-1.8,Y-.36,3.6,.72)
    caja(X-.36,Y-1.8,.72,3.6)
    m["estrella"]={"centro":[X,Y],"pares":72,"radio_interno":2.5,"radio_externo":R,"sentido":"horario desde el eje x positivo"}
    texto(90,89,"72 PARES",7.6,"MB",0,"center")
    texto(32,119.8,"VERTICAL",7.6,"MB",0,"center")
    texto(148,119.8,"HORIZONTAL",7.6,"MB",0,"center")
    linea(10,155,170,155,.17,.36)
    seccion(160,"03","Lectura y textura aleatoria","Texto en puntos   /   Celda en milímetros")
    # Contenido deliberadamente no predecible. Las cadenas incluyen formas parecidas.
    for j,(pt,contenido) in enumerate([(11,"K7P2  X9AH  36VC"),(9,"8BS5  FR2E  6GQ9"),(7,"J43V  2ZMN  5RT8"),(5,"P9DF  H3XC  64EW"),(4,"Z8TA  N74G  BQ6Y"),(3,"3VR9  XY5M  7P2J")]):
        y=168+4.4*j
        texto(17.8,y,str(pt),6.9,"M",.1,"right")
        texto(21,y,contenido,pt,"M")
        m["texto"].append({"puntos":pt,"cadena":contenido,"inicio_linea_base":[21,y],"letra":"Courier"})
    # Tres matrices binarias de 20 mm. Se generan por SHA-256, sin imágenes incrustadas.
    for j,(n,x) in enumerate([(40,100),(80,129),(160,158)]):
        ancho=20/n
        bits=[]
        for k in range((n*n+255)//256):
            d=hashlib.sha256(f"VIDA01-T{j}-{k}".encode("ascii")).digest()
            bits.extend(int(z) for byte in d for z in f"{byte:08b}")
        p=c.beginPath()
        rows=[]
        for r in range(n):
            row=bits[r*n:(r+1)*n]
            rows.append("".join(map(str,row)))
            a=0
            while a<n:
                if row[a]==0:
                    a+=1
                    continue
                b=a+1
                while b<n and row[b]:b+=1
                p.rect(x-10+ancho*a,244-165-(r+1)*ancho,(b-a)*ancho,ancho)
                a=b
        c.setFillGray(0)
        c.drawPath(p,fill=1,stroke=0,fillMode=1)
        texto(x,189.65,mmnum(ancho,3),7.65,"MB",0,"center")
        m["texturas"].append({"arriba_izquierda":[x-10,165],"lado":20,"celda":ancho,"filas_1_negro":rows})
    linea(10,194,170,194,.17,.36)
    seccion(199,"04","Escala de grises","Porcentaje nominal de negro")
    for i in range(11):
        x=17.5+i*14.5
        caja(x-6.25,203,12.5,10,1-i/10)
        if not i:
            c.setLineWidth(.14);c.setStrokeGray(.55)
            c.rect(x-6.25,244-213,12.5,10,fill=0,stroke=1)
        texto(x,217.1,str(i*10),7.4,"M",0,"center")
        m["grises"].append({"centro":[x,208],"tamano":[12.5,10],"negro_pct":i*10})
    linea(10,221,170,221,.32)
    texto(90,239.2,"Verifica las dos reglas de 100 mm con una regla física.",8.1,"SB",0,"center")
    texto(90,243,"MIT  /  2026 nutmiguelelias-blip  /  github.com/nutmiguelelias-blip/vida-chart",5.8,"M",.22,"center")
    c.showPage()
    c.save()
    return m

def generar():
    APP.mkdir(exist_ok=True)
    # A4 y Carta usan el mismo rectángulo de prueba. Solo cambia el margen.
    a=hoja(A4,"A4","a4.pdf")
    b=hoja(letter,"CARTA","carta.pdf")
    en=hoja(A4,"A4","a4-en.pdf",True)
    us=hoja(letter,"LETTER","letter-en.pdf",True)
    for clave in ("marcas","texturas","estrella","bandas","reglas_mm","bordes","grises"):
        assert a[clave]==b[clave]==en[clave]==us[clave]
    publico={
        "id":a["id"],
        "marks":[m["centro"] for m in a["marcas"]],
        "symbols":[m["interior_3x3"] for m in a["marcas"]],
        "blocks":[dict(left=t["arriba_izquierda"][0],top=t["arriba_izquierda"][1],
                       n=len(t["filas_1_negro"]),pitch=t["celda"],bits=t["filas_1_negro"])
                  for t in a["texturas"]]
    }
    assert [b["n"] for b in publico["blocks"]]==[40,80,160]
    for b in publico["blocks"]:
        assert all(len(fila)==b["n"] for fila in b["bits"])
        assert b["n"]*b["pitch"]==20
    (APP/"target.js").write_bytes((
        "// Datos generados por chart/generate.py. Un 1 representa negro.\n"
        "globalThis.VidaTarget = "+json.dumps(publico,indent=2)+";\n"
    ).encode("utf8"))

if __name__=="__main__":
    generar()
