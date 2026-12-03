const crypto = require('crypto');
const { EventEmitter } = require('events');
const { WebSocketServer, WebSocket } = require('ws');
const prisma = require('../db');

// Canal en tiempo real hacia el smartwatch (Wear OS).
//
// Flujo: una ruta guarda el lead y responde al cliente; después llama a
// emitirLead(). Fuera del ciclo de la petición (setImmediate) se crea la fila
// en `notificaciones` y se reenvía a todos los relojes conectados. El reloj
// contesta {"tipo":"ack","notificacionId":N} y aquí se marca entregadaEn.
// Al reconectarse, cada reloj recibe las notificaciones que siguen sin ack.

const RUTA_WS = '/ws/reloj';
const INTERVALO_PING_MS = 25_000;

const eventos = new EventEmitter();
const relojes = new Set(); // sockets autenticados y vivos

const conexiones = new Map(); // dispositivoId -> socket activo
const enProceso = new Set(); // dispositivos con una conexión a medio validar

const hashToken = (token) => crypto.createHash('sha256').update(String(token)).digest('hex');

async function buscarDispositivo(token) {
  if (!token) return null;
  const dispositivo = await prisma.dispositivo.findUnique({ where: { tokenHash: hashToken(token) } });
  return dispositivo?.activo ? dispositivo : null;
}

// DEVICE_TOKEN queda como token del primer reloj. Si ya se revocó, no se reactiva.
async function registrarDispositivoInicial() {
  const token = process.env.DEVICE_TOKEN;
  if (!token) return;
  await prisma.dispositivo.upsert({
    where: { tokenHash: hashToken(token) },
    update: {},
    create: { nombre: 'Reloj principal', tokenHash: hashToken(token) },
  });
}

// Responde si el socket anterior del mismo reloj sigue vivo (contesta el ping en 3 s).
function sigueVivo(ws) {
  if (ws.readyState !== WebSocket.OPEN) return Promise.resolve(false);
  return new Promise((resolve) => {
    const alPong = () => { clearTimeout(limite); resolve(true); };
    const limite = setTimeout(() => { ws.off('pong', alPong); resolve(false); }, 3000);
    ws.once('pong', alPong);
    ws.ping();
  });
}

function rechazar(socket, codigo, texto) {
  socket.write(`HTTP/1.1 ${codigo} ${texto}\r\nConnection: close\r\n\r\n`);
  socket.destroy();
}

// El reloj puede mandar el token como header (preferido) o como ?token=.
function extraerToken(req, url) {
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7);
  return req.headers['x-device-token'] || url.searchParams.get('token');
}

function enviar(ws, notificacion) {
  if (ws.readyState !== WebSocket.OPEN) return;
  // Evita mandar dos veces la misma notificación al mismo socket (p. ej. si
  // llega un lead nuevo justo mientras se reenvían los pendientes).
  if (ws.enviadas.has(notificacion.id)) return;
  ws.enviadas.add(notificacion.id);
  ws.send(JSON.stringify({
    tipo: notificacion.evento,
    payload: { ...notificacion.payload, notificacionId: notificacion.id },
  }));
}

async function reenviarPendientes(ws) {
  const pendientes = await prisma.notificacion.findMany({
    where: { entregadaEn: null },
    orderBy: { emitidaEn: 'asc' },
    take: 50,
  });
  pendientes.forEach((n) => enviar(ws, n));
  if (pendientes.length) console.log(`[reloj] ${pendientes.length} pendiente(s) reenviada(s)`);
}

async function registrarAck(ws, notificacionId) {
  const id = Number(notificacionId);
  if (!Number.isInteger(id) || id <= 0) return;
  if (!ws.enviadas.has(id)) {
    console.warn(`[reloj] ack ignorado: la notificación ${id} no se envió al dispositivo ${ws.dispositivo.id}`);
    return;
  }
  // updateMany con entregadaEn: null => idempotente: un ack repetido no
  // sobrescribe la primera hora de entrega.
  const { count } = await prisma.notificacion.updateMany({
    where: { id, entregadaEn: null },
    data: { entregadaEn: new Date(), dispositivoId: ws.dispositivo.id },
  });
  if (count) console.log(`[reloj] ack notificacion ${id}`);
}

const CANALES_CONTACTO = ['LLAMADA', 'WHATSAPP'];

// Solo cuenta el primer contacto y solo desde el reloj que confirmó el aviso.
async function registrarContacto(ws, notificacionId, canal) {
  const id = Number(notificacionId);
  if (!Number.isInteger(id) || id <= 0 || !CANALES_CONTACTO.includes(canal)) return;
  const { count } = await prisma.notificacion.updateMany({
    where: { id, dispositivoId: ws.dispositivo.id, contactadoEn: null },
    data: { contactadoEn: new Date(), canalContacto: canal },
  });
  if (count) console.log(`[reloj] contacto ${canal} notificacion ${id}`);
  // El reloj guarda el contacto hasta recibir esta confirmación.
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ tipo: 'contacto_ok', notificacionId: id }));
}

function adjuntarCanalReloj(server) {
  const wss = new WebSocketServer({ noServer: true });
  const inicial = registrarDispositivoInicial()
    .catch((e) => console.error('[reloj] no se pudo registrar DEVICE_TOKEN:', e.message));

  server.on('upgrade', async (req, socket, head) => {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname !== RUTA_WS) return socket.destroy();

    await inicial;
    let dispositivo;
    try {
      dispositivo = await buscarDispositivo(extraerToken(req, url));
    } catch (e) {
      console.error('[reloj] no se pudo validar el dispositivo:', e.message);
      return rechazar(socket, 503, 'Service Unavailable');
    }
    if (!dispositivo) return rechazar(socket, 401, 'Unauthorized');

    // Se reserva el dispositivo de inmediato: dos intentos simultáneos con el
    // mismo token no pueden pasar los dos mientras se revisa la conexión anterior.
    if (enProceso.has(dispositivo.id)) return rechazar(socket, 409, 'Conflict');
    enProceso.add(dispositivo.id);
    try {
      const anterior = conexiones.get(dispositivo.id);
      if (anterior && await sigueVivo(anterior)) {
        console.warn(`[reloj] segunda conexión rechazada para el dispositivo ${dispositivo.id}`);
        return rechazar(socket, 409, 'Conflict');
      }
      if (anterior) anterior.terminate();

      wss.handleUpgrade(req, socket, head, (ws) => {
        ws.dispositivo = dispositivo;
        wss.emit('connection', ws, req);
      });
    } finally {
      enProceso.delete(dispositivo.id);
    }
  });

  wss.on('connection', (ws) => {
    ws.vivo = true;
    ws.enviadas = new Set();
    relojes.add(ws);
    conexiones.set(ws.dispositivo.id, ws);
    console.log(`[reloj] dispositivo ${ws.dispositivo.id} conectado (${relojes.size} en línea)`);
    prisma.dispositivo.update({ where: { id: ws.dispositivo.id }, data: { ultimaConexion: new Date() } })
      .catch((e) => console.error('[reloj] error guardando la conexión:', e.message));

    ws.on('pong', () => { ws.vivo = true; });

    ws.on('message', (data) => {
      let msg;
      try { msg = JSON.parse(data.toString()); } catch { return; }
      if (msg.tipo === 'ack') {
        registrarAck(ws, msg.notificacionId).catch((e) => console.error('[reloj] error en ack:', e));
      } else if (msg.tipo === 'contacto') {
        registrarContacto(ws, msg.notificacionId, msg.canal).catch((e) => console.error('[reloj] error en contacto:', e));
      } else if (msg.tipo === 'ping') {
        ws.send(JSON.stringify({ tipo: 'pong' }));
      }
    });

    ws.on('close', () => {
      relojes.delete(ws);
      if (conexiones.get(ws.dispositivo.id) === ws) conexiones.delete(ws.dispositivo.id);
      console.log(`[reloj] desconectado (${relojes.size} en línea)`);
    });
    ws.on('error', (e) => console.error('[reloj] error de socket:', e.message));

    reenviarPendientes(ws).catch((e) => console.error('[reloj] error reenviando pendientes:', e));
  });

  // Render (y casi cualquier proxy) corta conexiones inactivas: un ping cada
  // 25 s las mantiene abiertas y además detecta relojes caídos sin "close".
  const intervalo = setInterval(() => {
    for (const ws of relojes) {
      if (!ws.vivo) { relojes.delete(ws); ws.terminate(); continue; }
      ws.vivo = false;
      ws.ping();
    }
  }, INTERVALO_PING_MS);
  wss.on('close', () => clearInterval(intervalo));

  return wss;
}

// API para las rutas: se llama DESPUÉS de responder al cliente.
// lead = { evento, origen, cotizacionId?, nombre, servicio, telefono, hora }
function emitirLead(lead) {
  setImmediate(() => eventos.emit('lead', lead));
}

eventos.on('lead', async ({ evento, origen, cotizacionId = null, ...datos }) => {
  try {
    const payload = { leadId: cotizacionId, ...datos };
    const notificacion = await prisma.notificacion.create({
      data: { evento, origen, cotizacionId, payload },
    });
    relojes.forEach((ws) => enviar(ws, notificacion));
    console.log(`[reloj] ${evento} #${notificacion.id} emitida a ${relojes.size} reloj(es)`);
    eventos.emit('emitida', notificacion);
  } catch (e) {
    console.error('[reloj] no se pudo emitir la notificación:', e);
  }
});

// Al revocar un reloj se corta su conexión en ese momento.
function desconectarDispositivo(id) {
  const ws = conexiones.get(id);
  if (ws) ws.close(4001, 'Dispositivo revocado');
}

module.exports = { adjuntarCanalReloj, hashToken, desconectarDispositivo, dispositivoConectado: (id) => conexiones.has(id), emitirLead, eventos, relojesConectados: () => relojes.size, RUTA_WS };
