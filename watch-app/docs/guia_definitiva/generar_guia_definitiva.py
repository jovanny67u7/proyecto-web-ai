# Genera la guía definitiva del reloj (cómo funciona, cómo se comunica con la página y cómo cubre la rúbrica).
# Uso: python generar_guia_definitiva.py <ruta-salida.pdf>   (requiere reportlab)
import json
import os
import re
import statistics
import sys
from collections import defaultdict
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.pdfmetrics import registerFontFamily
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (BaseDocTemplate, CondPageBreak, Frame, Image, KeepTogether, PageBreak,
                                PageTemplate, Paragraph, Preformatted, Spacer, Table, TableStyle)

AQUI = os.path.dirname(os.path.abspath(__file__))
DOCS = os.path.join(AQUI, "..")
CIRC = os.path.join(DOCS, "capturas_circulares")
SALIDA = sys.argv[1]

F = "C:/Windows/Fonts/"
for nombre, archivo in [("Arial", "arial.ttf"), ("Arial-B", "arialbd.ttf"), ("Arial-I", "ariali.ttf"),
                        ("Arial-BI", "arialbi.ttf"), ("Mono", "consola.ttf"), ("Mono-B", "consolab.ttf")]:
    pdfmetrics.registerFont(TTFont(nombre, F + archivo))
registerFontFamily("Arial", normal="Arial", bold="Arial-B", italic="Arial-I", boldItalic="Arial-BI")

VERDE = colors.HexColor("#84BD00")
VERDE_OSC = colors.HexColor("#4E7000")
NEGRO = colors.HexColor("#2D2926")
GRIS = colors.HexColor("#6B6662")
GRIS_CLARO = colors.HexColor("#F3F2EF")
BORDE = colors.HexColor("#D9D6D1")
AZUL = colors.HexColor("#1F5F8B")
ANCHO = 7.3 * inch

st = {
    "titulo": ParagraphStyle("titulo", fontName="Arial-B", fontSize=25, leading=30, textColor=NEGRO),
    "sub": ParagraphStyle("sub", fontName="Arial", fontSize=12, leading=16, textColor=GRIS),
    "h1": ParagraphStyle("h1", fontName="Arial-B", fontSize=16, leading=20, textColor=NEGRO, spaceBefore=10, spaceAfter=6),
    "h2": ParagraphStyle("h2", fontName="Arial-B", fontSize=12, leading=15, textColor=VERDE_OSC, spaceBefore=9, spaceAfter=4),
    "p": ParagraphStyle("p", fontName="Arial", fontSize=9.5, leading=13.5, textColor=NEGRO, spaceAfter=5),
    "li": ParagraphStyle("li", fontName="Arial", fontSize=9.5, leading=13.5, textColor=NEGRO, leftIndent=14, bulletIndent=4, spaceAfter=2),
    "nota": ParagraphStyle("nota", fontName="Arial", fontSize=9, leading=12.5, textColor=NEGRO),
    "celda": ParagraphStyle("celda", fontName="Arial", fontSize=8.5, leading=11, textColor=NEGRO),
    "celda_b": ParagraphStyle("celda_b", fontName="Arial-B", fontSize=8.5, leading=11, textColor=colors.white),
    "codigo": ParagraphStyle("codigo", fontName="Mono", fontSize=7.6, leading=9.6, textColor=NEGRO),
    "archivo": ParagraphStyle("archivo", fontName="Mono-B", fontSize=7.6, leading=10, textColor=AZUL),
    "pie": ParagraphStyle("pie", fontName="Arial", fontSize=8, leading=10, textColor=GRIS, alignment=TA_CENTER),
    "crit": ParagraphStyle("crit", fontName="Arial-B", fontSize=10.5, leading=13, textColor=colors.white),
}

story = []
secciones = []


def md(t):
    t = escape(t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)
    return re.sub(r"`(.+?)`", r'<font name="Mono" color="#1F5F8B">\1</font>', t)


def h1(t, minimo=1.7, nueva_pagina=False):
    secciones.append(t)
    story.append(PageBreak() if nueva_pagina else CondPageBreak(minimo * inch))
    story.append(Paragraph(f"{len(secciones)}. {md(t)}", st["h1"]))
    story.append(Table([[""]], colWidths=[ANCHO], rowHeights=[2], style=[("BACKGROUND", (0, 0), (-1, -1), VERDE)]))
    story.append(Spacer(1, 6))


def h2(t):
    story.append(CondPageBreak(1.5 * inch))
    story.append(Paragraph(md(t), st["h2"]))


def p(t):
    story.append(Paragraph(md(t), st["p"]))


def lista(items, numerada=False):
    for i, it in enumerate(items, 1):
        story.append(Paragraph(md(it), st["li"], bulletText=f"{i}." if numerada else "•"))
    story.append(Spacer(1, 4))


def codigo(texto, archivo=None):
    filas = [[Paragraph(escape(archivo), st["archivo"])]] if archivo else []
    filas.append([Preformatted(texto.strip("\n"), st["codigo"])])
    t = Table(filas, colWidths=[ANCHO])
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), GRIS_CLARO), ("BOX", (0, 0), (-1, -1), 0.5, BORDE),
                           ("LINEBEFORE", (0, 0), (0, -1), 3, VERDE), ("LEFTPADDING", (0, 0), (-1, -1), 8),
                           ("TOPPADDING", (0, 0), (-1, -1), 4), ("BOTTOMPADDING", (0, 0), (-1, -1), 5)]))
    story.append(KeepTogether([t]))
    story.append(Spacer(1, 7))


def tabla(enc, filas, anchos):
    datos = [[Paragraph(md(h), st["celda_b"]) for h in enc]] + [[Paragraph(md(c), st["celda"]) for c in f] for f in filas]
    t = Table(datos, colWidths=[a * inch for a in anchos], repeatRows=1)
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), NEGRO), ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, GRIS_CLARO]),
                           ("GRID", (0, 0), (-1, -1), 0.4, BORDE), ("VALIGN", (0, 0), (-1, -1), "TOP"),
                           ("TOPPADDING", (0, 0), (-1, -1), 4), ("BOTTOMPADDING", (0, 0), (-1, -1), 4)]))
    story.append(t)
    story.append(Spacer(1, 8))


def nota(titulo, texto, aviso=False):
    t = Table([[Paragraph(f"<b>{escape(titulo)}</b><br/>{md(texto)}", st["nota"])]], colWidths=[ANCHO])
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#FDF1EF" if aviso else "#F4F9E8")),
                           ("LINEBEFORE", (0, 0), (0, -1), 3, colors.HexColor("#C62828") if aviso else VERDE),
                           ("LEFTPADDING", (0, 0), (-1, -1), 9), ("TOPPADDING", (0, 0), (-1, -1), 6),
                           ("BOTTOMPADDING", (0, 0), (-1, -1), 6)]))
    story.append(KeepTogether([t]))
    story.append(Spacer(1, 8))


def imagen(ruta, ancho, alto, pie=None):
    bloque = [Image(ruta, width=ancho, height=alto, mask="auto")]
    if pie:
        bloque += [Spacer(1, 3), Paragraph(escape(pie), st["pie"])]
    story.append(KeepTogether(bloque))
    story.append(Spacer(1, 8))


def pantalla(izq, der, titulo, texto):
    a = 1.75 * inch
    fila = [Image(os.path.join(CIRC, izq), width=a, height=a, mask="auto"),
            Image(os.path.join(CIRC, der), width=a, height=a, mask="auto"),
            [Paragraph(f"<b>{escape(titulo)}</b>", st["p"]), Paragraph(md(texto), st["nota"])]]
    t = Table([fila], colWidths=[1.85 * inch, 1.85 * inch, 3.6 * inch])
    t.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("LEFTPADDING", (0, 0), (-1, -1), 2),
                           ("RIGHTPADDING", (0, 0), (-1, -1), 2), ("LINEBELOW", (0, 0), (-1, -1), 0.4, BORDE),
                           ("BOTTOMPADDING", (0, 0), (-1, -1), 6), ("TOPPADDING", (0, 0), (-1, -1), 6)]))
    story.append(KeepTogether([t]))


def criterio(clave, nombre, aplica, como, evidencia):
    color = VERDE_OSC if aplica.startswith("Sí") else colors.HexColor("#9A6B00")
    cab = Table([[Paragraph(f"{clave} · {escape(nombre)}", st["crit"]), Paragraph(f"<b>¿Aplica?</b> {escape(aplica)}", st["crit"])]],
                colWidths=[4.9 * inch, 2.4 * inch])
    cab.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), color), ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                             ("LEFTPADDING", (0, 0), (-1, -1), 8), ("TOPPADDING", (0, 0), (-1, -1), 5),
                             ("BOTTOMPADDING", (0, 0), (-1, -1), 5), ("ALIGN", (1, 0), (1, 0), "RIGHT"),
                             ("RIGHTPADDING", (0, 0), (-1, -1), 8)]))
    cuerpo = [Paragraph(md(c), st["li"], bulletText="•") for c in como]
    cuerpo.append(Spacer(1, 3))
    cuerpo.append(Paragraph("<b>Dónde se ve:</b> " + md(evidencia), st["nota"]))
    caja = Table([[cuerpo]], colWidths=[ANCHO])
    caja.setStyle(TableStyle([("BOX", (0, 0), (-1, -1), 0.5, BORDE), ("BACKGROUND", (0, 0), (-1, -1), colors.white),
                              ("LEFTPADDING", (0, 0), (-1, -1), 8), ("TOPPADDING", (0, 0), (-1, -1), 6),
                              ("BOTTOMPADDING", (0, 0), (-1, -1), 7)]))
    story.append(KeepTogether([cab, caja]))
    story.append(Spacer(1, 9))


# Latencias medidas en el Tercer Parcial (docs/tercer_parcial/latencia.jsonl).
grupos = defaultdict(list)
with open(os.path.join(DOCS, "tercer_parcial", "latencia.jsonl"), encoding="utf-8") as f:
    for linea in f:
        d = json.loads(linea)
        grupos[d["escenario"]].append(d)
TOTAL_LAT = sum(len(v) for v in grupos.values())
ENTREGADAS = sum(1 for v in grupos.values() for d in v if d.get("ackMs") is not None)


def fila_lat(clave, nombre):
    v = grupos[clave]
    acks = [d["ackMs"] for d in v if d.get("ackMs") is not None]
    med = statistics.median(acks)
    fmt = lambda ms: f"{ms / 1000:.2f} s" if ms >= 1000 else f"{ms:.0f} ms"
    return [nombre, str(len(v)), f"{len(acks)} de {len(v)}", fmt(med), fmt(max(acks))]


# ============================== CONTENIDO ==============================

h1("Qué es y qué problema resuelve")
p("**AsíDeSimple AI** es la página de un negocio de Querétaro que vende bots de WhatsApp, CRMs y automatizaciones. "
  "Un cliente entra a la página, elige un producto en el catálogo, marca los módulos que le interesan y pide una cotización.")
p("**El problema:** antes, esa cotización se guardaba en la base de datos y nadie se enteraba hasta abrir el panel de "
  "administración. En ventas, el primero que contesta suele quedarse con el cliente, y un prospecto que espera horas "
  "se enfría.")
p("**La solución:** un reloj Wear OS que el vendedor lleva puesto. En cuanto se guarda una cotización, el servidor "
  "**empuja** un aviso al reloj: vibra, enciende la pantalla con el nombre del cliente y el servicio, y desde ahí mismo "
  "el vendedor puede llamar o escribir por WhatsApp. El reloj le confirma al servidor que recibió el aviso y que el "
  "vendedor contactó al cliente, así el negocio sabe cuánto tardó en responder.")
tabla(["Pieza", "Tecnología", "Dónde vive"], [
    ["Página web", "React 18 + Vite + React Router", "`src/` · https://proyecto-web-ai.onrender.com"],
    ["Servidor (API + canal en tiempo real)", "Node.js + Express 5 + librería `ws`", "`server/` · mismo servicio de Render"],
    ["Base de datos", "PostgreSQL con Prisma ORM", "Base de Render (`DATABASE_URL`)"],
    ["App del reloj", "Kotlin + Jetpack Compose para Wear OS + OkHttp", "`watch-app/` · se instala como APK"],
], [2.0, 2.6, 2.7])

h1("Vocabulario mínimo")
tabla(["Término", "Qué significa en este proyecto"], [
    ["Lead", "Un cliente potencial. Aquí, cada cotización que entra desde la página."],
    ["WebSocket (ws / wss)", "Conexión que se queda abierta y deja hablar a los dos lados. A diferencia de HTTP, el servidor puede mandar algo sin que se lo pidan. `wss://` es la versión cifrada con TLS."],
    ["Push", "El servidor avisa al reloj en el momento. Lo contrario es *polling*: el reloj pregunta cada X segundos."],
    ["Notificación", "Fila de la tabla `notificaciones`: el aviso que debe llegar al reloj. Su `id` es el `notificacionId`."],
    ["ack", "Confirmación del reloj: “ya mostré la notificación N”. El servidor guarda la hora en `entregadaEn`."],
    ["Pendiente", "Notificación con `entregadaEn` vacío. Se reenvía cuando el reloj vuelve a conectarse."],
    ["Token de dispositivo", "Secreto que identifica a cada reloj. El servidor solo guarda su huella (hash SHA-256)."],
    ["JWT", "Credencial firmada que recibe el usuario de la página al iniciar sesión. Dura 2 horas."],
    ["Servicio en primer plano", "Parte de la app que Android mantiene viva con la pantalla apagada, a cambio de mostrar un aviso fijo."],
    ["Backoff exponencial", "Al perder la conexión, esperar 1 s, 2 s, 4 s… hasta 60 s antes de reintentar, para no saturar al servidor."],
], [1.7, 5.6])

h1("Arquitectura")
imagen(os.path.join(DOCS, "segundo_parcial", "diagrama_comunicacion.png"), ANCHO, ANCHO / 2,
       "Figura 1. Del servidor al reloj: la cotización se guarda, se emite por el canal WebSocket y el reloj confirma con un ack.")
p("Son cuatro piezas y todas viven en un solo repositorio (`github.com/jovanny67u7/proyecto-web-ai`):")
lista([
    "**La página (React)** no sabe nada del reloj. Solo hace `POST /api/cotizaciones` con el JWT del usuario, como cualquier formulario.",
    "**El servidor (Express)** atiende la API y, en el mismo puerto, el canal WebSocket `/ws/reloj`. Render solo expone un puerto, por eso comparten servidor.",
    "**PostgreSQL** guarda cotizaciones, notificaciones (con hora de emisión, de entrega y de contacto) y los relojes autorizados.",
    "**El reloj** abre su propia conexión a internet (Wi-Fi o LTE del reloj, o a través del teléfono emparejado). No necesita una app en el teléfono: es *standalone*.",
])
nota("¿Por qué WebSocket y no polling ni FCM?",
     "Con polling el aviso tarda hasta X segundos y el reloj gasta batería en peticiones vacías. Con WebSocket el aviso llega "
     "en milisegundos (mediana de 78 ms en Wi-Fi). FCM (Firebase Cloud Messaging) sería el respaldo para una app a gran escala, "
     "pero obliga a depender de Google Play Services y de una cuenta de Firebase; para un solo negocio el canal propio es suficiente "
     "y se controla de punta a punta.")

h1("Recorrido completo de una cotización")
tabla(["#", "Quién", "Qué pasa"], [
    ["0", "Reloj → Servidor", "Al arrancar, el reloj abre `wss://proyecto-web-ai.onrender.com/ws/reloj` con el header `Authorization: Bearer <token>`. El servidor calcula el SHA-256 del token y lo busca en la tabla `dispositivos`. Si no existe o está revocado: **401**. Si ese reloj ya tenía una conexión, la vieja se cierra y entra la nueva. Si todo está bien: el WebSocket se abre."],
    ["1", "Servidor → Reloj", "Recién conectado, el servidor le manda las notificaciones que siguen sin ack (pendientes)."],
    ["2", "Página → Servidor", "El cliente inicia sesión y en el catálogo pulsa *Solicitar cotización*, marca módulos y escribe su WhatsApp (obligatorio). La página hace `POST /api/cotizaciones` con el JWT."],
    ["3", "Servidor", "Valida todo (producto existe, módulos del catálogo de ese producto, teléfono de 10 a 15 dígitos). Si algo falla: **400** con la lista de errores. Si es la misma solicitud de hace menos de 2 minutos: no la repite. Si todo está bien, la guarda."],
    ["4", "Servidor → Página", "Responde **201** al navegador, que abre WhatsApp de ventas con el resumen."],
    ["5", "Servidor", "Ya fuera de la petición (`setImmediate` + `EventEmitter`) crea la fila en `notificaciones`."],
    ["6", "Servidor → Reloj", "Envía `{\"tipo\":\"nueva_cotizacion\",\"payload\":{…}}` a cada reloj conectado."],
    ["7", "Reloj", "Si el `notificacionId` es nuevo: lo guarda cifrado en el historial, muestra la notificación, enciende la pantalla y vibra 200-100-200-100-400 ms. Si ya lo había visto, no vuelve a avisar."],
    ["8", "Reloj → Servidor", "Siempre responde `{\"tipo\":\"ack\",\"notificacionId\":N}`. El servidor guarda `entregadaEn` y qué reloj lo confirmó."],
    ["9", "Vendedor", "Toca la tarjeta → Acciones → **Llamar** (abre el marcador) o **WhatsApp** (abre el chat con un mensaje listo)."],
    ["10", "Reloj → Servidor", "Manda `{\"tipo\":\"contacto\",\"notificacionId\":N,\"canal\":\"LLAMADA\"}`. El servidor guarda `contactadoEn` y responde `contacto_ok`. Si no había red, el reloj lo guarda y lo reenvía al reconectar."],
    ["∞", "Ambos", "Cada 25 s el servidor manda un ping; si el reloj no contesta antes del siguiente, se da por muerto. El reloj manda su propio ping cada 20 s."],
], [0.3, 1.25, 5.75])

h1("El protocolo: mensajes JSON")
p("Todos los mensajes son texto JSON con un campo `tipo`. Así el reloj y el servidor saben qué hacer con cada uno.")
codigo("""{
  "tipo": "nueva_cotizacion",
  "payload": {
    "leadId": 41,                       // cotizaciones.id
    "notificacionId": 57,               // notificaciones.id: clave del ack y de la deduplicación
    "nombre": "Ana Ruiz",               // del usuario que inició sesión
    "servicio": "CRM Inteligente",      // productos.nombre
    "telefono": "+524425550101",        // WhatsApp del cliente (obligatorio): lo usan Llamar y WhatsApp
    "hora": "2026-11-30T18:41:53.450Z"  // UTC; el reloj la muestra en su hora local
  }
}""", "Servidor → reloj: lead nuevo")
tabla(["Mensaje", "Dirección", "Para qué"], [
    ["`nueva_cotizacion` / `nueva_compra`", "Servidor → reloj", "Aviso de un lead. El reloj ya soporta compras; hoy la página solo genera cotizaciones."],
    ["`{\"tipo\":\"ack\",\"notificacionId\":N}`", "Reloj → servidor", "Confirma que mostró el aviso. El servidor lo ignora si esa notificación no se envió por esa conexión."],
    ["`{\"tipo\":\"contacto\",\"notificacionId\":N,\"canal\":\"WHATSAPP\"}`", "Reloj → servidor", "El vendedor contactó al cliente. Canal: `LLAMADA` o `WHATSAPP`."],
    ["`{\"tipo\":\"contacto_ok\",\"notificacionId\":N}`", "Servidor → reloj", "Confirma que guardó el contacto; el reloj lo quita de su cola."],
    ["`ping` / `pong`", "Ambos", "Latido. Además existen los ping/pong propios del protocolo WebSocket, que OkHttp y `ws` contestan solos."],
], [2.6, 1.3, 3.4])

h1("El servidor por dentro")
h2("Autenticación del reloj al abrir el canal")
p("Un WebSocket empieza como una petición HTTP con el header `Upgrade: websocket`. El servidor intercepta ese momento y "
  "decide **antes** de abrir el canal: el reloj nunca llega a conectarse si el token no sirve.")
codigo("""const hashToken = (token) => crypto.createHash('sha256').update(String(token)).digest('hex');

server.on('upgrade', async (req, socket, head) => {
  if (url.pathname !== '/ws/reloj') return socket.destroy();
  const dispositivo = await buscarDispositivo(extraerToken(req, url));   // busca el hash en la tabla
  if (!dispositivo) return rechazar(socket, 401, 'Unauthorized');        // no existe o está revocado
  if (enProceso.has(dispositivo.id)) return rechazar(socket, 409, 'Conflict');
  enProceso.add(dispositivo.id);                                         // reserva: evita dos conexiones a la vez
  const anterior = conexiones.get(dispositivo.id);
  if (anterior) { conexiones.delete(dispositivo.id); anterior.terminate(); }   // la conexión nueva gana
  wss.handleUpgrade(req, socket, head, (ws) => { ws.dispositivo = dispositivo; wss.emit('connection', ws, req); });
});""", "server/realtime/reloj.js (resumido)")
lista([
    "El token del reloj nunca se guarda tal cual: solo su SHA-256. Si alguien roba la base, no obtiene tokens que sirvan.",
    "Cada reloj tiene su propio token y se puede **revocar** desde `PATCH /api/dispositivos/:id/revocar` (solo ADMIN). Al revocarlo, su conexión se corta en ese momento.",
    "Una sola conexión por reloj: si el mismo token se conecta otra vez, se cierra la conexión anterior. Así un reloj que cambió de Wi-Fi a Bluetooth nunca se queda fuera por una conexión vieja colgada.",
    "La variable `DEVICE_TOKEN` de Render se registra sola al arrancar como “Reloj principal”.",
])
h2("Emitir sin bloquear la respuesta")
codigo("""res.status(201).json({ ...cotizacion, modulosSeleccionados });   // 1) el navegador ya tiene su respuesta
emitirLead({ evento: 'nueva_cotizacion', origen: 'cotizacion', cotizacionId: cotizacion.id,
             nombre: req.usuario.nombre, servicio: producto.nombre, telefono, hora });   // 2) luego se avisa

function emitirLead(lead) { setImmediate(() => eventos.emit('lead', lead)); }
eventos.on('lead', async ({ evento, origen, cotizacionId, ...datos }) => {
  const notificacion = await prisma.notificacion.create({ data: { evento, origen, cotizacionId, payload } });
  relojes.forEach((ws) => enviar(ws, notificacion));
});""", "server/routes/cotizaciones.js + server/realtime/reloj.js")
p("Si el reloj está apagado o la base tarda en crear la notificación, el cliente de la página no se entera: su cotización ya quedó guardada.")
h2("Pendientes, ack y latido")
lista([
    "**Pendientes:** al conectarse un reloj, el servidor busca `notificaciones` con `entregadaEn = null` (hay un índice en esa columna) y se las manda en orden.",
    "**ack idempotente:** `updateMany({ where: { id, entregadaEn: null } })`. Un segundo ack no encuentra filas y no cambia la hora original.",
    "**Sin duplicados por conexión:** cada socket lleva un `Set` con los ids que ya recibió (`ws.enviadas`).",
    "**Latido de 25 s:** Render y los proxies cortan conexiones inactivas; además, si el reloj pierde la red sin cerrar, el servidor se entera en el siguiente ciclo.",
])
h2("Las tablas que usa el reloj")
tabla(["Tabla", "Campos clave", "Para qué"], [
    ["`cotizaciones`", "usuarioId, productoId, modulosSeleccionados, telefono, fecha", "La solicitud del cliente."],
    ["`notificaciones`", "evento, payload, emitidaEn, entregadaEn, dispositivoId, contactadoEn, canalContacto", "El aviso y sus tiempos: cuándo se emitió, cuándo llegó, quién lo recibió y cuándo se contactó al cliente."],
    ["`dispositivos`", "nombre, tokenHash (único), activo, ultimaConexion", "Relojes autorizados. Se revocan con `activo = false`."],
    ["`tokens_revocados`", "jti, expiraEn", "Sesiones de la página cerradas antes de vencer: el JWT deja de servir aunque no haya expirado."],
], [1.4, 3.0, 2.9])

h1("La app del reloj por dentro")
tabla(["Archivo", "Qué hace"], [
    ["`MainActivity.kt`", "Pide el permiso de notificaciones, arranca el servicio y decide qué pantalla mostrar. Si el reloj está bloqueado, muestra la tarjeta en modo privado."],
    ["`RelojService.kt`", "Servicio en primer plano: mantiene el WebSocket vivo con la pantalla apagada y escucha los cambios de red."],
    ["`ClienteReloj.kt`", "WebSocket con OkHttp: conexión con token, reconexión con backoff, envío de ack y cola de contactos."],
    ["`Lead.kt`", "Modelo del lead y lectura del JSON."],
    ["`EstadoReloj.kt`", "Estado compartido (`StateFlow`) entre el servicio y la interfaz."],
    ["`Almacen.kt` + `Cifrado.kt`", "Historial (máx. 20 leads, 7 días) cifrado con AES-GCM y una llave del Android Keystore; lista de ids ya vistos."],
    ["`Avisos.kt`", "Canales de notificación, aviso privado en la pantalla bloqueada y patrón de vibración."],
    ["`Acciones.kt`", "Llamar (abre el marcador con el número) y WhatsApp (abre `wa.me` en el reloj o en el teléfono emparejado)."],
    ["`ui/Pantallas.kt`, `ui/Tema.kt`", "Las pantallas en Compose para pantalla redonda y la paleta (negro #2D2926, verde #84BD00)."],
], [2.0, 5.3])
h2("Reconexión: backoff y cambio de red")
codigo("""val espera = min(60_000L, 1_000L shl min(intentos, 6)) + Random.nextLong(0, 1_000)   // 1 s, 2 s, 4 s… 60 s + azar
principal.postDelayed(tareaConectar, espera)""", "ClienteReloj.kt")
lista([
    "`1_000L shl n` es 1000 × 2 elevado a n. El azar (jitter) evita que muchos relojes reintenten al mismo tiempo.",
    "Cuando Android avisa que volvió la red (`onAvailable`), el reloj reconecta **en ese momento**, sin esperar el backoff.",
    "**Cambio de red** (por ejemplo de datos a Wi-Fi): Android apaga la red anterior unos 30 s después sin avisar y el socket queda muerto. El servicio lo detecta comparando la red actual con la anterior y reconecta de inmediato.",
    "`START_STICKY`: si Android mata el proceso, vuelve a crear el servicio y este reconecta solo.",
])
h2("Por qué nunca vibra dos veces por el mismo lead")
p("El servidor garantiza que el aviso llega **al menos una vez** (lo reenvía mientras no tenga ack). El reloj guarda los "
  "`notificacionId` que ya mostró (los últimos 200) y, si llega uno repetido, no avisa de nuevo pero **sí** manda el ack. "
  "Para el vendedor, el resultado es que cada lead llega exactamente una vez.")

h1("Las pantallas del reloj")
pantalla("01_reposo_conectado_circular.png", "06_reposo_con_historial_circular.png", "Reposo",
         "Hora, fecha y estado del canal en vivo (CONECTADO / DESCONECTADO con punto de color). Botón de historial con el número de leads.")
pantalla("02_tarjeta_nueva_cotizacion_circular.png", "11_aviso_con_pantalla_apagada_circular.png", "Tarjeta del lead",
         "Etiqueta NUEVA COTIZACIÓN, nombre en grande, servicio y hora. Con la pantalla apagada, el aviso la enciende. Si el reloj está bloqueado, la tarjeta oculta los datos hasta desbloquear.")
pantalla("03_acciones_circular.png", "04_accion_llamar_marcador_circular.png", "Acciones",
         "Botones circulares grandes: Llamar, WhatsApp, Detalles y Ahora no. Al pulsar, el botón se encoge, aparece un halo y el reloj da un toque háptico.")
pantalla("07_historial_circular.png", "08_sin_conexion_circular.png", "Historial y sin conexión",
         "Lista de los últimos leads con botón Borrar historial. Sin red aparece un aviso con botón Reintentar: los pendientes llegan al reconectar.")
story.append(Spacer(1, 6))

h1("La página web y cómo se conecta con el reloj")
imagen(os.path.join(AQUI, "web_inicio_escritorio.png"), ANCHO, ANCHO * 900 / 1440,
       "Figura 2. Inicio del sitio en producción (escritorio).")
p("El sitio se rediseñó a partir del logo de la marca (Poppins, blanco y negro, el degradado del “AI” como acento) y se "
  "convirtió en un sitio de varias páginas: inicio, catálogo, clientes, opiniones, nosotros, login, panel y páginas legales. "
  "Las piezas que tocan al reloj son estas:")
tabla(["Parte de la página", "Qué hace", "Relación con el reloj"], [
    ["Login y registro", "`POST /api/auth/login` devuelve un JWT de 2 h; contraseñas con bcrypt.", "El nombre del usuario que llega al reloj sale del JWT."],
    ["Catálogo + QuoteModal", "Elegir módulos y WhatsApp obligatorio; `POST /api/cotizaciones`.", "Dispara el aviso al reloj. El WhatsApp del cliente activa Llamar y WhatsApp en el reloj."],
    ["Panel de administración", "CRUD de productos, clientes y cotizaciones (ADMIN / EDITOR).", "Desde aquí se ven las cotizaciones que llegaron al reloj."],
    ["`/api/dispositivos` (ADMIN)", "Dar de alta relojes con su propio token, listarlos y revocarlos.", "Controla qué relojes pueden conectarse."],
    ["`/api/salud`", "Estado de la base y número de relojes conectados.", "Sirve para comprobar en vivo que el reloj está en línea."],
    ["`POST /api/dev/notificacion-prueba` (ADMIN)", "Dispara un aviso de prueba sin crear una cotización.", "Útil para la demostración."],
], [1.9, 2.9, 2.5])
a = 1.55 * inch
t = Table([[Image(os.path.join(AQUI, "web_inicio_movil.png"), width=a * 390 / 844 * 2.1, height=a * 2.1, mask="auto"),
            Image(os.path.join(AQUI, "web_cotizacion.png"), width=4.6 * inch, height=4.6 * inch * 860 / 1280, mask="auto")]],
          colWidths=[2.3 * inch, 5.0 * inch])
t.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("ALIGN", (0, 0), (-1, -1), "CENTER")]))
story.append(KeepTogether([t, Spacer(1, 3), Paragraph("Figura 3. El sitio en un teléfono (390 px) y el formulario de cotización que dispara el aviso al reloj.", st["pie"])]))
story.append(Spacer(1, 8))

h1("Seguridad y protección de la información")
tabla(["Riesgo", "Cómo se cubre"], [
    ["Alguien se conecta como si fuera el reloj", "Token por dispositivo, guardado como SHA-256; 401 antes de abrir el canal; una sola conexión por reloj; revocación inmediata."],
    ["Escuchar el tráfico", "En producción todo va por `wss://` y `https://` (TLS). El tráfico sin cifrar solo se permite en la variante `local` del emulador."],
    ["Robo del reloj o miradas ajenas", "Historial cifrado con AES-GCM (llave en el Android Keystore, no se puede extraer); máximo 7 días; botón Borrar historial; notificación privada en la pantalla bloqueada; los datos piden desbloquear el reloj."],
    ["Datos personales en registros", "Los logs del reloj no imprimen nombres ni teléfonos, solo ids."],
    ["Sesiones robadas en la página", "JWT de 2 h con `jti`; al cerrar sesión el `jti` se bloquea en `tokens_revocados`."],
    ["Datos falsos o manipulados", "El servidor valida todo: producto existente, módulos que pertenecen a ese producto, teléfono, correo y nombre."],
    ["Permisos de más", "RBAC con roles ADMIN, EDITOR y USER; rutas de administración con `autorizarRoles`."],
    ["Secretos en el repositorio", "`.env`, `local.properties`, keystores y `google-services.json` están en `.gitignore`. El APK no se publica porque lleva el token; en CI el token viene de GitHub Secrets."],
], [2.1, 5.2])

h1("Pruebas y resultados", minimo=3)
h2("Pruebas automáticas del servidor (15 de 15)")
p("Levantan el servidor real contra una base PostgreSQL de pruebas y usan un cliente WebSocket que se comporta como el reloj. "
  "También corren en GitHub Actions (`.github/workflows/watch-app.yml`), que además compila los APK.")
tabla(["Prueba", "Resultado"], [
    ["`/api/salud` responde 200 con el estado de la base", "Pasa"],
    ["El canal rechaza conexiones sin token o con token inválido (401)", "Pasa"],
    ["Cotización válida: 201, aviso emitido y el ack guarda `entregadaEn`", "Pasa"],
    ["Cotización inválida: 400 con lista de errores y no se emite nada", "Pasa"],
    ["Cotización sin WhatsApp: 400 y no se guarda", "Pasa"],
    ["Cotización duplicada: no se emite un segundo aviso", "Pasa"],
    ["Pendientes: lo emitido sin reloj llega al reconectar, una sola vez", "Pasa"],
    ["Endpoint de prueba: 401 sin token, 403 sin ADMIN, 202 con ADMIN", "Pasa"],
    ["Una conexión nueva con el mismo token reemplaza a la anterior", "Pasa"],
    ["Dos conexiones simultáneas con el mismo token: solo una queda abierta", "Pasa"],
    ["Ack de una notificación que no se envió a esa conexión: se ignora", "Pasa"],
    ["Dispositivos: alta con token propio, conexión y revocación", "Pasa"],
    ["Cerrar sesión invalida el token", "Pasa"],
    ["Módulo que no pertenece al producto: 400", "Pasa"],
    ["Contacto: se guarda hora y canal solo desde el reloj que confirmó el aviso", "Pasa"],
], [6.3, 1.0])
h2("Pruebas funcionales de la página (21 de 21, Chrome)")
p("Navegación con teclado, mega menú, demo del bot, preguntas frecuentes, botón flotante y chat, login real, cotización "
  "guardada con teléfono, panel de ADMIN y consola sin errores. Además: sin desborde horizontal de 360 a 1440 px, un solo "
  "`h1` por página y Lighthouse móvil del inicio 97 / 100 / 100 / 100 (rendimiento, accesibilidad, buenas prácticas, SEO; "
  "medido en local antes de la Fase 1 del sitio multipágina).")
h2("Latencia de punta a punta con distintas redes")
p(f"Se midió desde que la página envía la cotización hasta que el ack del reloj queda guardado en la base, con un proxy que "
  f"simula cada tipo de red frente al emulador. **{ENTREGADAS} de {TOTAL_LAT} cotizaciones llegaron**; ninguna se perdió.")
tabla(["Escenario", "Envíos", "Entregadas", "Mediana", "Peor caso"], [
    fila_lat("wifi", "Wi-Fi"), fila_lat("lte", "LTE"), fila_lat("3g", "3G"), fila_lat("edge", "EDGE"), fila_lat("gprs", "GPRS"),
    fila_lat("cambio_red", "Cambio de red (datos ↔ Wi-Fi)"), fila_lat("rafaga20_wifi", "Ráfaga de 20 en Wi-Fi"),
    fila_lat("rafaga50_wifi", "Ráfaga de 50 en Wi-Fi"), fila_lat("rafaga20_3g", "Ráfaga de 20 en 3G"),
    fila_lat("sin_red_60s", "Reloj sin red 60 s"),
], [2.6, 0.9, 1.2, 1.2, 1.4])
p("En el caso “sin red 60 s” el tiempo es el que el reloj estuvo apagado de la red: la cotización quedó pendiente y llegó "
  "sola al reconectar. Datos: `watch-app/docs/tercer_parcial/latencia.jsonl`.")
h2("Pruebas manuales en el emulador y en producción")
lista([
    "Modo avión → pantalla “Sin conexión” → cotización pendiente → reconexión → llega una sola vez.",
    "Ack perdido a propósito → el servidor reenvía → el reloj escribe “Duplicado ignorado” y manda el ack.",
    "Pantalla apagada → llega el lead → la pantalla se enciende con la tarjeta.",
    "Llamar abre el marcador con el número; WhatsApp abre el chat o avisa si no hay app.",
    "Producción: una cotización hecha en la página pública llegó al reloj por `wss://` con ack.",
    "3 de diciembre de 2026: después del deploy del sitio nuevo, el servidor de producción aceptó la conexión con el token del APK.",
])

h1("Desconexiones y permisos")
tabla(["Situación", "Qué hace el sistema"], [
    ["El reloj pierde la red", "Pantalla “Sin conexión”; el servidor guarda la cotización como pendiente; al volver la red, reconecta en ese momento y la recibe."],
    ["Cambia de red (datos ↔ Wi-Fi)", "Detecta el cambio y reconecta sin esperar a que el socket viejo muera."],
    ["El servidor se reinicia o Render lo duerme", "Reconexión con backoff (1 s … 60 s); al volver, recibe los pendientes. Si Render estaba dormido puede tardar cerca de 1 minuto."],
    ["Se pierde un ack o un contacto", "El servidor reenvía el aviso; el reloj reenvía el contacto hasta recibir `contacto_ok`."],
    ["Android mata la app", "`START_STICKY` vuelve a crear el servicio."],
    ["Pantalla apagada o reloj bloqueado", "El servicio en primer plano sigue recibiendo; la pantalla se enciende; los datos quedan ocultos hasta desbloquear."],
], [2.3, 5.0])
tabla(["Permiso", "Por qué se pide"], [
    ["`INTERNET`, `ACCESS_NETWORK_STATE`", "Abrir el WebSocket y enterarse cuando se pierde o cambia la red."],
    ["`FOREGROUND_SERVICE` + `…_REMOTE_MESSAGING`", "Servicio en primer plano. Desde Android 14 se declara el tipo; `remoteMessaging` es el de mensajería con un servidor."],
    ["`POST_NOTIFICATIONS`", "Mostrar avisos. Desde Android 13 se pide al usuario al abrir la app."],
    ["`VIBRATE`", "Patrón de vibración propio."],
    ["`USE_FULL_SCREEN_INTENT`", "Encender la pantalla con la tarjeta. Si Android 14+ no lo concede, queda como notificación normal."],
    ["`<queries>` VIEW https", "Saber si alguna app del reloj abre enlaces `wa.me` (Android 11+)."],
], [2.6, 4.7])

h1("Instalarlo en el Galaxy Watch")
p("Las apps de prueba no se descargan desde GitHub en el reloj: se instalan desde la computadora con `adb` por Wi-Fi. "
  "El APK no se sube al repositorio porque lleva dentro el token del reloj y el repositorio es público.")
lista([
    "En el reloj: **Ajustes → Información del reloj → Software** y tocar 5 veces *Versión de software* (ya hecho).",
    "**Ajustes → Opciones de desarrollador**: activar *Depuración ADB* y *Depuración inalámbrica* (reloj y computadora en la misma Wi-Fi).",
    "En *Depuración inalámbrica → Vincular nuevo dispositivo* el reloj muestra IP, puerto y un código de 6 dígitos.",
    "En la computadora, desde `%LOCALAPPDATA%\\Android\\Sdk\\platform-tools`: `adb pair IP:PUERTO CÓDIGO`, después `adb connect IP:PUERTO` (el puerto de la pantalla principal) y `adb install -r asidesimple-reloj.apk`.",
    "Abrir *Leads AsíDeSimple* (ícono “AI”), aceptar el permiso de notificaciones y pedir una cotización desde la página.",
], numerada=True)
tabla(["Dato", "Dónde se configura"], [
    ["URL del canal (`wss://proyecto-web-ai.onrender.com/ws/reloj`)", "`watch-app/local.properties` → `reloj.wsUrl.prod` (no se versiona)"],
    ["Token del reloj", "`local.properties` → `reloj.deviceToken`; en Render, variable `DEVICE_TOKEN` con el mismo valor"],
    ["Compilar el APK", "`gradlew assembleProdDebug` → `app/build/outputs/apk/prod/debug/app-prod-debug.apk`"],
    ["Variables del servidor en Render", "`DATABASE_URL`, `JWT_SECRET`, `DEVICE_TOKEN`"],
], [3.3, 4.0])

h1("Guion para la demostración")
lista([
    "Mostrar el reloj en reposo: **Canal en vivo: CONECTADO**. En otra pestaña, `/api/salud` dice `relojesConectados: 1`.",
    "En la página (escritorio o teléfono): Servicios → una categoría → Catálogo. Iniciar sesión como cliente.",
    "Solicitar cotización, marcar módulos y escribir un teléfono. Enviar.",
    "El reloj vibra y enciende la pantalla con el nombre y el servicio (normalmente en menos de medio segundo).",
    "Tocar la tarjeta → **WhatsApp** o **Llamar**: se abre el chat o el marcador con el número del cliente.",
    "Entrar al panel como ADMIN y mostrar la cotización. Opcional: mostrar en la base `entregadaEn` y `contactadoEn`.",
    "Desconexión: activar modo avión en el reloj → “Sin conexión”. Pedir otra cotización. Quitar el modo avión → llega sola, una vez.",
    "Seguridad: bloquear el reloj y mostrar que la tarjeta oculta los datos; mostrar que un token falso recibe 401.",
], numerada=True)
nota("Antes de presentar",
     "Render Free duerme el servicio tras unos 15 minutos sin tráfico: abre la página 2 o 3 minutos antes para despertarlo y "
     "espera a que el reloj diga CONECTADO. La base Free de Render caduca a los 30 días de crearla.", aviso=True)

h1("Decisiones y cambios documentados")
tabla(["Decisión", "Alternativa descartada", "Por qué"], [
    ["WebSocket propio (`ws` + OkHttp)", "Polling o FCM", "Aviso en milisegundos, sin peticiones vacías y sin depender de Firebase."],
    ["App standalone en el reloj", "App compañera en el teléfono", "Menos piezas; el reloj sale a internet por sí mismo o a través del teléfono."],
    ["Responder 201 y luego emitir", "Emitir dentro de la petición", "La página no depende de que el reloj esté conectado."],
    ["Entrega “al menos una vez” + deduplicación", "Enviar una sola vez sin confirmación", "Nada se pierde con cortes de red y nunca se avisa doble."],
    ["Token por dispositivo con hash (P11-12)", "Un solo token compartido en texto plano", "Se puede revocar un reloj perdido y la base no guarda secretos útiles."],
    ["Historial cifrado con Keystore (P11-12)", "SharedPreferences en texto plano", "Si roban el reloj, el historial no se puede leer."],
    ["`startService` en lugar de `startForegroundService`", "Lo que recomienda la documentación por defecto", "Android exige pasar a primer plano en 10 s; un arranque lento cerraba la app."],
    ["Reconectar al cambiar de red (Tercer Parcial)", "Esperar a que el socket muera solo", "Android apaga la red anterior unos 30 s después sin avisar; la latencia en ese caso bajó a una mediana de 159 ms."],
    ["Registrar contacto del vendedor (Tercer Parcial)", "Solo saber que llegó", "Medir cuánto tarda el negocio en responder a cada lead."],
    ["`prisma db push` en el build", "`prisma migrate`", "Las migraciones antiguas eran de SQLite; los cambios han sido aditivos y no borran datos."],
    ["La conexión nueva reemplaza a la anterior", "Rechazar con 409 a la nueva", "En el Galaxy Watch real, una conexión vieja quedó colgada al cambiar de red y el reloj se quedaba fuera; ahora siempre entra el que se reconecta."],
    ["WhatsApp obligatorio al cotizar", "Teléfono opcional", "Sin número, Llamar y WhatsApp del reloj no servían; ahora todo lead se puede contactar."],
    ["Sitio de varias páginas", "Una sola página larga", "Catálogo, clientes y opiniones necesitan su propia URL, navegación y SEO."],
    ["APK fuera de GitHub", "Publicarlo como release", "Lleva el token del reloj y el repositorio es público."],
], [2.3, 1.9, 3.1])

h1("Limitaciones y siguientes pasos")
lista([
    "Falta probar en el Galaxy Watch real: permisos de notificación y pantalla completa pueden comportarse distinto que en el emulador.",
    "El sitio no es una PWA instalable todavía: falta el manifiesto y el service worker.",
    "Render Free duerme el servidor y su base caduca a los 30 días.",
    "No hay límite de peticiones (rate limit) en el login ni en las cotizaciones, y CORS acepta cualquier origen.",
    "La contraseña inicial del admin está escrita en `server/prisma/seed.js`; conviene moverla a una variable de entorno.",
    "No hay respaldo por FCM para modos de ahorro extremo de batería.",
])

# ============================== RÚBRICA ==============================
h1("Cómo cubre el proyecto cada punto de la evaluación", nueva_pagina=True)
p("Para cada criterio: si aplica, qué hay en el proyecto que lo cumple y dónde se puede ver. “Parcial” significa que "
  "existe, pero tiene huecos que se explican con honestidad.")

criterio("A1", "Planteamiento del problema", "Sí", [
    "Las cotizaciones se quedaban en la base sin que nadie se enterara; en ventas, responder tarde significa perder al cliente.",
    "Usuario objetivo: el vendedor del negocio, que no está frente a la computadora pero sí trae el reloj.",
    "Objetivo medible: que el aviso llegue en segundos y que se registre cuándo llegó y cuándo se contactó al cliente.",
], "Sección 1 de esta guía; campos `entregadaEn` y `contactadoEn` en la tabla `notificaciones`.")
criterio("A2", "Seguimiento de avances", "Sí", [
    "Historial en Git con ramas por tema (`feature/reloj-notificaciones`, `redesign/asi-de-simple`) y commits por fase.",
    "Entregables por parcial en el documento del curso: Segundo Parcial (payload, diagrama, mockup, bitácora) y Tercer Parcial (contacto, latencias, reconexión).",
    "Bitácoras con datos reales: `segundo_parcial/bitacora_recepcion_*.json` y `tercer_parcial/latencia.jsonl`.",
], "GitHub `jovanny67u7/proyecto-web-ai` (historial de commits); Google Doc del curso; carpeta `watch-app/docs/`.")
criterio("A3", "Decisiones y cambios documentados", "Sí", [
    "Cada decisión importante tiene su alternativa y su porqué (WebSocket vs FCM, standalone, token por dispositivo, cifrado, `startService`, cambio de red, sitio multipágina).",
    "Los cambios por seguridad (Prácticas 11 y 12) y por el Tercer Parcial quedaron en commits separados y en el documento.",
], "Sección 15 de esta guía; `REDESIGN.md`; `watch-app/README.md`; mensajes de los commits.")
criterio("B1", "Arquitectura y componentes", "Sí", [
    "Cuatro piezas con responsabilidades claras: página React, API Express, canal WebSocket en el mismo servidor y app Wear OS.",
    "En el servidor, el tiempo real vive en un solo módulo (`realtime/reloj.js`) desacoplado de las rutas con un `EventEmitter`.",
    "En el reloj: servicio (red y canal), estado compartido (`StateFlow`) e interfaz separados.",
], "Figura 1 y secciones 3, 6 y 7.")
criterio("B2", "Interfaz y experiencia de usuario", "Sí", [
    "Reloj: pantallas diseñadas para pantalla redonda, textos grandes, botones circulares grandes con respuesta visual y háptica, estado del canal siempre visible y pantalla “Sin conexión” con Reintentar.",
    "Web: sitio rediseñado con el logo de la marca, navegación con mega menú, menú móvil a pantalla completa, migas de pan y accesibilidad (teclado, contraste, Lighthouse 100 en accesibilidad).",
], "Sección 8 (capturas del reloj) y sección 9 (capturas del sitio); https://proyecto-web-ai.onrender.com.")
criterio("C1", "Funcionalidades principales", "Sí", [
    "Web: registro e inicio de sesión, catálogo con cotización por módulos, panel de administración con CRUD y roles.",
    "Reloj: aviso en tiempo real con vibración y pantalla encendida, Llamar, WhatsApp, detalles, historial, borrar historial y confirmación de contacto.",
    "Servidor: entrega garantizada con pendientes, ack y deduplicación; gestión de relojes autorizados.",
], "Secciones 4, 7 y 9; guion de demostración (sección 14).")
criterio("C2", "Organización del código", "Sí", [
    "Servidor dividido en `routes/`, `middlewares/`, `realtime/` y `prisma/`.",
    "Web en `pages/`, `components/` (por área: `sitio/`, `home/`), `content/` (textos separados del código) y `utils/`.",
    "Reloj con un archivo por responsabilidad (cliente, servicio, almacén, cifrado, avisos, acciones, pantallas).",
    "Configuración y secretos fuera del código (`local.properties`, variables de entorno).",
], "Estructura del repositorio; tabla de archivos de la sección 7.")
criterio("C3", "Diseño responsivo y compatibilidad", "Sí", [
    "La página se probó de 360 a 1440 px sin desborde horizontal y con menú móvil propio.",
    "El reloj usa componentes de Wear Compose para pantallas redondas; `minSdk 30` (Wear OS 3 en adelante) y `targetSdk 37`.",
    "Compatibilidad entre versiones de Android: permiso de notificaciones solo en 13+, tipo de servicio solo en 14+, `<queries>` para 11+.",
], "Figura 3; `watch-app/app/build.gradle.kts`; `AndroidManifest.xml`.")
criterio("C4", "Características PWA o capacidades web", "Parcial", [
    "Sí usa capacidades web modernas: WebSocket, `fetch` con JWT, `localStorage` para la sesión, carga de páginas bajo demanda (code splitting), fuentes precargadas, enlaces `wa.me` y `tel:`, y `prefers-reduced-motion`.",
    "Falta para ser PWA instalable: manifiesto web y service worker (funcionamiento sin conexión). Es la mejora pendiente más directa.",
], "`src/App.jsx` (`React.lazy`), `index.html` (precarga), `src/utils/authApi.js`.")
criterio("D1", "Comunicación con dispositivo", "Sí", [
    "Canal bidireccional WebSocket cifrado (`wss://`) entre el servidor y el reloj, con protocolo JSON propio (lead, ack, contacto, contacto_ok, ping).",
    "Autenticación por dispositivo en el momento del upgrade; una conexión por reloj (la nueva reemplaza a la vieja).",
    "El reloj además se comunica con el teléfono emparejado para abrir WhatsApp (`RemoteActivityHelper`).",
], "Secciones 4, 5 y 6; `server/realtime/reloj.js`; `ClienteReloj.kt`.")
criterio("D2", "Sensores o capacidades físicas", "Parcial", [
    "Usa capacidades físicas del reloj: motor de vibración con patrón propio, retroalimentación háptica en los botones, encendido de pantalla, detección de bloqueo (keyguard), estado de la red y el Android Keystore por hardware.",
    "No usa sensores biométricos ni de movimiento (ritmo cardiaco, acelerómetro): el problema del negocio no los necesita, y leerlos agregaría datos personales sin un uso claro.",
], "`Avisos.kt` (vibración), `Pantallas.kt` (háptico), `MainActivity.kt` (keyguard), `RelojService.kt` (red), `Cifrado.kt` (Keystore).")
criterio("D3", "Transferencia y procesamiento", "Sí", [
    "Datos en JSON pequeños (menos de 1 KB por lead); el reloj los procesa, guarda cifrados y confirma.",
    f"Latencia medida en 5 tipos de red y en ráfagas: {ENTREGADAS} de {TOTAL_LAT} entregadas; mediana de 78 ms en Wi-Fi y peor caso de 4.95 s con 50 cotizaciones seguidas.",
    "El servidor procesa sin bloquear: responde primero y emite después.",
], "Sección 11 (tabla de latencias); `watch-app/docs/tercer_parcial/`.")
criterio("D4", "Integración web/PWA/móvil", "Sí", [
    "Una acción en la página web (cotizar) produce en segundos una acción en el dispositivo (aviso), y una acción en el dispositivo (contactar) vuelve a la base que ve el panel web.",
    "La misma API sirve a la página, al panel y al reloj; el sitio funciona en escritorio y en teléfono.",
], "Sección 4 (recorrido completo) y sección 9.")
criterio("D5", "Permisos y desconexiones", "Sí", [
    "Permisos declarados y pedidos en tiempo de ejecución solo cuando la versión de Android lo exige.",
    "Desconexiones cubiertas: pendientes, reconexión con backoff, reconexión inmediata al volver o cambiar la red, cola de contactos, `START_STICKY` y pantalla “Sin conexión”.",
], "Sección 12; pruebas de modo avión y “sin red 60 s”.")
criterio("E1", "Seguridad y protección de información", "Sí", [
    "Tokens de reloj con hash y revocables, TLS, JWT con revocación al cerrar sesión, bcrypt, RBAC, validación del lado del servidor.",
    "En el reloj: historial cifrado con AES-GCM y Keystore, borrado a los 7 días o a mano, aviso privado en pantalla bloqueada, sin datos personales en logs.",
    "Pendientes honestos: rate limit, CORS abierto y contraseña inicial del admin en el código.",
], "Sección 10; auditoría de las Prácticas 11 y 12 en el documento del curso.")
criterio("E2", "Pruebas funcionales y de integración", "Sí", [
    "15 pruebas automáticas de integración que levantan el servidor real con base de datos y un cliente WebSocket que actúa como reloj; corren también en GitHub Actions.",
    "21 pruebas funcionales del sitio en Chrome.",
    "Pruebas manuales en el emulador y una de punta a punta en producción.",
], "Sección 11; `server/test/reloj.test.js`; `.github/workflows/watch-app.yml`.")
criterio("E3", "Rendimiento y estabilidad", "Sí", [
    f"Sin pérdidas en {TOTAL_LAT} envíos medidos, incluidas ráfagas de 50 y cambios de red.",
    "Latido cada 25 s para detectar conexiones muertas; deduplicación; carreras corregidas (dos conexiones simultáneas con el mismo token).",
    "Web: Lighthouse de rendimiento 97 en móvil; páginas cargadas bajo demanda.",
], "Secciones 11 y 12.")
criterio("F1", "Demostración del proyecto", "Sí", [
    "Sitio en producción y APK listo para el Galaxy Watch.",
    "Guion de 8 pasos que cubre el flujo normal, la desconexión y la seguridad.",
], "Secciones 13 y 14.")
criterio("F2", "Dominio técnico y explicación", "Sí", [
    "Esta guía explica cada pieza con el código real y el porqué de cada decisión.",
    "La sección final trae preguntas de repaso con respuesta para preparar la explicación.",
], "Secciones 3 a 7 y 18.")
criterio("G1", "Innovación y utilidad", "Sí", [
    "Lleva el CRM a la muñeca: el vendedor se entera y contacta sin sacar el teléfono ni abrir el panel.",
    "Mide el tiempo de respuesta real a cada cliente (emisión → entrega → contacto), un dato que antes no existía.",
    "Resuelve un problema concreto de un negocio real de Querétaro con herramientas que ya usa (WhatsApp).",
], "Secciones 1 y 4.")

h1("Preguntas de repaso")
for pregunta, respuesta in [
    ("¿Por qué el servidor responde 201 antes de crear la notificación?", "Para que la página no dependa del reloj: si emitir falla o tarda, el cliente ya tiene su respuesta (`setImmediate` + `EventEmitter`)."),
    ("¿Qué une el aviso del reloj con su confirmación?", "El `notificacionId`, que es el `id` de la tabla `notificaciones`."),
    ("¿Cómo sabe el servidor qué reenviar?", "Las notificaciones con `entregadaEn` vacío; hay un índice en esa columna."),
    ("Si llega dos veces el mismo aviso, ¿vibra dos veces?", "No. El reloj guarda los ids ya vistos; al repetido no lo muestra, pero sí manda el ack."),
    ("¿Por qué el servidor guarda el hash del token y no el token?", "Si alguien lee la base, el hash no le sirve para conectarse."),
    ("¿Qué pasa si el reloj se reconecta y su conexión vieja sigue colgada?", "La conexión nueva gana: el servidor cierra la vieja. Si alguien robara el token, el admin revoca ese reloj y su conexión se corta."),
    ("¿Para qué sirve el ping cada 25 s?", "Mantener la conexión frente a proxies que cortan la inactividad y detectar relojes caídos sin evento `close`."),
    ("¿Por qué un servicio en primer plano y no solo la pantalla de la app?", "La pantalla muere al apagarla o salir de la app; el servicio sigue recibiendo."),
    ("¿Qué hace `1_000L shl min(intentos, 6)`?", "Calcula 1 s × 2 elevado a los intentos, con tope: backoff exponencial."),
    ("¿Qué problema resolvió el ajuste de cambio de red?", "Android apaga la red anterior unos 30 s después sin avisar; el socket quedaba muerto. Ahora se reconecta al detectar el cambio."),
    ("¿Cómo se protege el historial si roban el reloj?", "Va cifrado con AES-GCM y una llave del Android Keystore que no se puede extraer; dura máximo 7 días y se puede borrar."),
    ("¿Por qué el APK no está en GitHub?", "Lleva el token del reloj y el repositorio es público; se instala con `adb` desde la computadora."),
]:
    story.append(KeepTogether([Paragraph(f"<b>P.</b> {md(pregunta)}", st["p"]),
                               Paragraph(f"<b>R.</b> {md(respuesta)}", st["li"]), Spacer(1, 3)]))

# ============================== PORTADA ==============================
portada = [
    Spacer(1, 1.0 * inch),
    Table([[""]], colWidths=[1.2 * inch], rowHeights=[6], style=[("BACKGROUND", (0, 0), (-1, -1), VERDE)]),
    Spacer(1, 14),
    Paragraph("Guía definitiva del reloj", st["titulo"]),
    Spacer(1, 6),
    Paragraph("Cómo funciona, cómo se comunica con la página y cómo cubre la evaluación · AsíDeSimple AI", st["sub"]),
    Spacer(1, 4),
    Paragraph("Jovanny Guadalupe López Cebreros · Desarrollo para Dispositivos Inteligentes · IDGS17 · Diciembre de 2026", st["sub"]),
    Spacer(1, 20),
]
a = 1.6 * inch
fila = [[Image(os.path.join(CIRC, n), width=a, height=a, mask="auto") for n in
         ("01_reposo_conectado_circular.png", "02_tarjeta_nueva_cotizacion_circular.png",
          "03_acciones_circular.png", "08_sin_conexion_circular.png")]]
tp = Table(fila, colWidths=[ANCHO / 4] * 4)
tp.setStyle(TableStyle([("ALIGN", (0, 0), (-1, -1), "CENTER")]))
portada += [tp, Spacer(1, 20), Paragraph("Contenido", st["h2"])]
portada += [Paragraph(f"{i}. {escape(s)}", st["li"]) for i, s in enumerate(secciones, 1)]
portada.append(PageBreak())


def decorar(canvas, doc):
    canvas.saveState()
    if doc.page > 1:
        canvas.setFont("Arial", 7.5)
        canvas.setFillColor(GRIS)
        canvas.drawString(0.6 * inch, 0.45 * inch, "Guía definitiva del reloj · AsíDeSimple AI")
        canvas.drawRightString(letter[0] - 0.6 * inch, 0.45 * inch, f"Página {doc.page}")
        canvas.setStrokeColor(BORDE)
        canvas.line(0.6 * inch, 0.6 * inch, letter[0] - 0.6 * inch, 0.6 * inch)
    canvas.restoreState()


doc = BaseDocTemplate(SALIDA, pagesize=letter, leftMargin=0.6 * inch, rightMargin=0.6 * inch, topMargin=0.6 * inch,
                      bottomMargin=0.75 * inch, title="Guía definitiva del reloj - AsíDeSimple AI",
                      author="Jovanny Guadalupe López Cebreros")
doc.addPageTemplates([PageTemplate(id="todas", frames=[Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="n")], onPage=decorar)])
doc.build(portada + story)
print("OK", SALIDA)
