# Arma la parrilla de 30 días (11 dic - 9 ene) de las dos cuentas de TikTok en un Excel.
# Con --aplicar tambien reordena produccion/temas.json para que las curiosidades salgan en ese orden.
import json, sys, zipfile, datetime as dt
from xml.sax.saxutils import escape

NUEVAS = """Animales|Los delfines duermen con medio cerebro despierto|Los delfines duermen… pero solo con la mitad del cerebro.
Cuerpo humano|Por qué se arrugan los dedos en el agua|Tus dedos no se arrugan porque se llenen de agua.
Espacio|En el espacio los astronautas crecen unos centímetros|En el espacio te volverías más alto.
Animales|Las jirafas casi no duermen|Hay un animal que vive durmiendo apenas un ratico.
Comida|Por qué el picante quema si no está caliente|El ají no está caliente, pero tu cerebro cree que sí.
Mente|Por qué sientes que ya viviste un momento|¿Te ha pasado que esto ya lo viviste?
Océano|El caballito de mar: el papá es el que queda embarazado|En el mar hay un papá que da a luz.
Cuerpo humano|Por qué se te eriza la piel|Tu piel de gallina es un recuerdo de tus antepasados peludos.
Animales|Las huellas del koala se parecen a las humanas|Un koala podría confundir a un detective.
Planeta Tierra|Colombia tiene miles de especies de orquídeas|Colombia es el país de las orquídeas.
Inventos|La nota adhesiva nació de un pegamento que falló|El pegamento era un fracaso… y se volvió famoso.
Cuerpo humano|Por qué te da hipo|El hipo es un error de un músculo que no ves.
Animales|Los elefantes se reconocen en un espejo|Un elefante sabe que el del espejo es él.
Mente|Por qué una canción se te queda pegada|Esa canción que no sales de repetir tiene explicación.
Espacio|En Marte el atardecer es azul|En Marte el atardecer es al revés.
Comida|Por qué el pan huele tan bien al hornearse|El olor del pan caliente es pura química.
Cuerpo humano|Tu estómago renueva su capa protectora todo el tiempo|Tu estómago tiene ácido… ¿por qué no se come a sí mismo?
Animales|Los gatos no sienten el sabor dulce|Tu gato no sabe a qué sabe un postre.
Planeta Tierra|El monte Everest sigue creciendo|La montaña más alta del mundo todavía crece.
Historia|Oxford enseñaba antes de que existieran los aztecas|Una universidad es más vieja que el imperio azteca.
Animales|Las abejas bailan para avisar dónde hay flores|Las abejas se dan direcciones bailando.
Tecnología|Cómo funciona un código QR|Ese cuadrado raro guarda mucha información.
Mente|Por qué cuesta tanto levantarse temprano|Tu cuerpo tiene su propio reloj, y no usa alarma.
Espacio|La huella en la Luna puede durar millones de años|En la Luna tus pisadas casi no se borran.
Cuerpo humano|Por qué lloramos de felicidad|Lloras cuando estás feliz… y no es raro.
Navidad|El origen de la Novena de Aguinaldos|La novena que rezas tiene siglos de historia.
Animales|El perezoso nada mejor de lo que camina|El animal más lento tiene un talento escondido.
Mente|Empezar el año: el efecto del nuevo comienzo|El primero de enero tu cerebro se siente nuevo.
Planeta Tierra|En enero la Tierra está más cerca del Sol|En enero estamos más cerca del Sol, y no hace más calor.
Cuerpo humano|Cuántas veces late tu corazón en un día|Tu corazón trabajó muchísimo mientras dormías.
Animales|Los cuervos usan herramientas|Este pájaro fabrica sus propias herramientas.
Comida|Por qué el café quita el sueño|El café no te da energía: engaña a tu cerebro.
Espacio|Por qué las estrellas titilan y los planetas casi no|Así puedes saber si es estrella o planeta.
Historia|De dónde vienen los nombres de los meses|Septiembre significa siete, pero es el mes nueve.
Océano|La medusa que puede volver a ser joven|Hay un animal que puede devolver su reloj.
Cuerpo humano|Por qué estornudas al mirar el sol|Hay gente que estornuda por culpa de la luz.
Animales|Las ranas que se congelan y reviven|Se congela en invierno y después sigue saltando.
Inventos|El inventor de las papitas y la leyenda del cliente quejón|Dicen que nacieron por un cliente molesto… ¿será verdad?
Mente|Por qué procrastinamos|No es pereza: es tu cerebro evitando sentirse mal.
Planeta Tierra|Caño Cristales: el río de cinco colores|Colombia tiene un río que parece pintado.
Tradiciones|El Carnaval de Negros y Blancos de Pasto|En enero hay una ciudad donde todos se pintan.
Tradiciones|De dónde viene la fiesta de Reyes|¿De verdad eran tres reyes?
Animales|La mariposa saborea con las patas|Hay un animal que prueba la comida pisándola.
Cuerpo humano|Tienes más bacterias que células tuyas, o casi|Casi la mitad de las células que cargas no son tuyas.
Espacio|Júpiter es el escudo y también el gigante del sistema solar|En Júpiter caben más de mil Tierras.
Comida|Por qué las palomitas explotan|Dentro de cada maíz hay una olla a presión.
Animales|El camaleón no cambia de color solo para esconderse|Te contaron mal por qué cambia de color.
Mente|Por qué olvidas los nombres|No es mala memoria: es que los nombres no dicen nada.
Planeta Tierra|Los árboles se avisan cuando hay peligro|Las plantas también mandan alertas.
Tecnología|Cómo reconoce tu cara el celular|Tu celular te mide la cara.
Historia|El reloj de arena y cómo se medía el tiempo antes|Antes del reloj, la gente miraba sombras.
Cuerpo humano|Por qué parpadeas sin darte cuenta|Pasas buena parte del día con los ojos cerrados."""

POLITICA = """Qué es el plebiscito|Qué es un referendo y cuándo se usa|Qué es la consulta popular|Qué es el cabildo abierto|Cómo proponer una ley siendo ciudadano
Qué es la Registraduría|Qué hace el Consejo Nacional Electoral|Qué hace un jurado de votación|Qué es la segunda vuelta|Cómo se elige el Congreso
Qué es una circunscripción|Qué hace la Cámara de Representantes que no hace el Senado|Qué hace el Senado que no hace la Cámara|Qué es la moción de censura|Qué es un ministro
Qué es un decreto|Diferencia entre ley y decreto|Qué es una ordenanza y un acuerdo municipal|Qué es la Corte Suprema de Justicia|Qué es el Consejo de Estado
Qué es la JEP|Qué hace un personero|Qué es una Junta de Acción Comunal|Qué es un edil y qué son las JAL|Qué es el presupuesto de la Nación
Para qué sirven los impuestos|Qué es el Banco de la República|Qué es el DANE y por qué hace censos|Qué es el Sisbén|Qué es una veeduría ciudadana
Qué es el derecho a la igualdad|Qué es la libertad de expresión|Qué es el libre desarrollo de la personalidad|Qué es el debido proceso|Qué es la presunción de inocencia
Derecho a la salud: cómo defenderlo|Derecho a la educación|Derechos de los niños en la Constitución|Qué es la objeción de conciencia|Derecho a la protesta pacífica
Qué es el derecho a la consulta previa|Qué es una acción popular|Qué es una acción de cumplimiento|Qué es una acción de grupo|Los deberes del ciudadano
Qué dice el preámbulo de la Constitución|Cómo nació la Constitución de 1991|Qué es un Estado social de derecho|Qué es la soberanía popular|Cómo está dividido el territorio
Qué es un departamento|Qué es un distrito|Qué es un resguardo indígena|Qué significa la separación entre Iglesia y Estado|Los símbolos patrios
Qué es un partido político|Qué es la oposición política|Qué es una coalición|Qué es el umbral electoral|Cómo funciona la cifra repartidora
Qué es la ley de garantías|Qué es la doble militancia|Qué es un conflicto de intereses|Qué es el fuero|Qué es la extradición
Qué es un estado de excepción|Cómo se reforma la Constitución|Qué es un tratado internacional|Repaso: 10 cosas de la Constitución"""
politica = [t.strip() for linea in POLITICA.splitlines() for t in linea.split("|")]

HORAS = ["08:00", "12:00", "19:00"]
DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]
ini = dt.date(2026, 12, 11)
slots = [f"{ini + dt.timedelta(d)} {h}" for d in range(30) for h in HORAS]

hist = json.load(open("produccion/historial.json", encoding="utf-8"))
def local(iso): return (dt.datetime.fromisoformat(iso.replace("Z", "")[:19]) - dt.timedelta(hours=5)).strftime("%Y-%m-%d %H:%M")
hechos = {local(h["publicarEn"]): h["tema"] for h in hist if h.get("publicarEn")}
cola = json.load(open("produccion/temas.json", encoding="utf-8"))
libres = [s for s in slots if s not in hechos]
fijos = {t["fecha"]: t for t in cola if t.get("fecha") in libres}
sueltos = [t for t in cola if t.get("fecha") not in fijos]
nuevos = [dict(zip(("area", "tema", "gancho"), l.split("|"))) for l in NUEVAS.splitlines()]
resto = iter(sueltos + nuevos)
plan = []
for s in libres:
    t = fijos.get(s) or next(resto, None)
    if t: plan.append({**t, "fecha": s})
porslot = {t["fecha"]: t for t in plan}

guiones = json.load(open("politica/guiones.json", encoding="utf-8"))
titulos = [g["tema"] for g in guiones] + politica
assert len(titulos) >= 90 and len(set(titulos)) == len(titulos), (len(titulos), len(set(titulos)))

def fila(s):
    d = dt.date.fromisoformat(s[:10]); return [d.strftime("%d/%m/%Y"), DIAS[d.weekday()], s[11:]]
curi = [["Fecha", "Día", "Hora", "Área", "Tema", "Frase de inicio", "Estado"]]
for s in slots:
    if s in hechos: curi.append(fila(s) + ["", hechos[s], "", "Ya creado"])
    else:
        t = porslot[s]; curi.append(fila(s) + [t["area"], t["tema"], t["gancho"], "En lista (automático)"])
poli = [["Fecha", "Día", "Hora", "Tema", "Estado"]]
for i, s in enumerate(slots):
    estado = "Guion listo, falta activar" if i < len(guiones) else "Guion por escribir y verificar"
    poli.append(fila(s) + [titulos[i], estado])

def hoja(filas, anchos):
    letras = "ABCDEFG"
    cols = "".join(f'<col min="{i+1}" max="{i+1}" width="{a}" customWidth="1"/>' for i, a in enumerate(anchos))
    cuerpo = ""
    for r, f in enumerate(filas, 1):
        celdas = "".join(f'<c r="{letras[c]}{r}" t="inlineStr" s="{1 if r == 1 else 2}"><is><t>{escape(str(v))}</t></is></c>' for c, v in enumerate(f))
        cuerpo += f'<row r="{r}">{celdas}</row>'
    fin = f"{letras[len(anchos)-1]}{len(filas)}"
    return ('<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
            f'<cols>{cols}</cols><sheetData>{cuerpo}</sheetData><autoFilter ref="A1:{fin}"/></worksheet>')

NS = "http://schemas.openxmlformats.org"
estilos = (f'<?xml version="1.0" encoding="UTF-8"?><styleSheet xmlns="{NS}/spreadsheetml/2006/main">'
 '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>'
 '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F4E78"/></patternFill></fill></fills>'
 '<borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/>'
 '<xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs></styleSheet>')
salida = "../Parrilla TikTok - 11 dic a 9 ene.xlsx"
with zipfile.ZipFile(salida, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("[Content_Types].xml", f'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="{NS}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + "".join(f'<Override PartName="/xl/worksheets/sheet{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' for i in (1, 2)) + "</Types>")
    z.writestr("_rels/.rels", f'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="{NS}/package/2006/relationships"><Relationship Id="rId1" Type="{NS}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>')
    z.writestr("xl/workbook.xml", f'<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="{NS}/spreadsheetml/2006/main" xmlns:r="{NS}/officeDocument/2006/relationships"><sheets><sheet name="Curi Col" sheetId="1" r:id="rId1"/><sheet name="Unrandom (política)" sheetId="2" r:id="rId2"/></sheets></workbook>')
    z.writestr("xl/_rels/workbook.xml.rels", f'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="{NS}/package/2006/relationships">' + "".join(f'<Relationship Id="rId{i}" Type="{NS}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{i}.xml"/>' for i in (1, 2)) + f'<Relationship Id="rId3" Type="{NS}/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>')
    z.writestr("xl/styles.xml", estilos)
    z.writestr("xl/worksheets/sheet1.xml", hoja(curi, [12, 11, 7, 16, 55, 65, 22]))
    z.writestr("xl/worksheets/sheet2.xml", hoja(poli, [12, 11, 7, 55, 30]))
if "--aplicar" in sys.argv:
    json.dump(plan, open("produccion/temas.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("Curi Col", len(curi) - 1, "| política", len(poli) - 1, "| temas en cola", len(plan), "| nuevos disponibles", len(nuevos), "| sobran", len(list(resto)))
