// Mide disparo -> ack (entregadaEn) con el reloj del emulador conectado al servidor del laboratorio.
// Uso: node latencia.mjs <escenario> <intentos> [rafaga]
import { createRequire } from 'module';
import crypto from 'crypto';
import fs from 'fs';
const R = 'C:/Users/jovan/Downloads/PROYECTO-WEB-PROFESIONAL/asidesimple-ai';
const AQUI = new URL('./', import.meta.url).pathname.replace(/^\//, '');
process.env.DATABASE_URL = 'postgresql://prueba:prueba_local@localhost:54329/transferencia';
const req = createRequire(R + '/server/index.js');
const prisma = req('./db'); const bcrypt = req('bcryptjs');
const B = 'http://localhost:3101';
const [escenario, intentosTxt, modo] = process.argv.slice(2);
const intentos = Number(intentosTxt);
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

const rol = (await prisma.rol.findUnique({ where: { nombre: 'USER' } })).id;
const pw = crypto.randomBytes(9).toString('hex'); const h = await bcrypt.hash(pw, 10);
const nombres = ['Ana López', 'Luis Pérez', 'Carla Ruiz', 'Diego Soto', 'Elena Mora', 'Fernando Gil', 'Gabriela Paz', 'Hugo Lara', 'Irene Vega', 'Jorge Ríos'];
const tokens = [];
for (const [i, nombre] of nombres.entries()) {
  const email = `latencia${i}@cliente-prueba.test`;
  await prisma.usuario.upsert({ where: { email }, update: { password: h, activo: true, nombre }, create: { nombre, email, password: h, roles: { create: [{ rolId: rol }] } } });
  tokens.push((await (await fetch(B + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: pw }) })).json()).token);
}
const productos = (await (await fetch(B + '/api/productos')).json()).filter((p) => p.caracteristicas.length >= 2);
let contador = Number(fs.existsSync(AQUI + 'contador.txt') ? fs.readFileSync(AQUI + 'contador.txt', 'utf8') : 0);

function siguiente() {
  contador++;
  const u = contador % tokens.length;
  const p = productos[Math.floor(contador / tokens.length) % productos.length];
  const n = p.caracteristicas.length;
  const mascara = (Math.floor(contador / (tokens.length * productos.length)) % ((1 << n) - 1)) + 1;
  const modulos = p.caracteristicas.filter((_, i) => mascara & (1 << i));
  return { token: tokens[u], cuerpo: { productoId: p.id, modulosSeleccionados: modulos, telefono: '52442' + String(1000000 + contador).slice(-7) }, servicio: p.nombre };
}

async function uno() {
  const { token, cuerpo, servicio } = siguiente();
  const t0 = Date.now();
  const r = await fetch(B + '/api/cotizaciones', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify(cuerpo) });
  const http = Date.now() - t0;
  const c = await r.json();
  if (r.status !== 201) return { escenario, estado: r.status, servicio, error: c.error };
  let n;
  for (let i = 0; i < 4000; i++) {
    n = await prisma.notificacion.findFirst({ where: { cotizacionId: c.id } });
    if (n?.entregadaEn) break;
    await dormir(50);
  }
  return {
    escenario, estado: r.status, servicio, cotizacionId: c.id, notificacionId: n?.id,
    inicio: new Date(t0).toISOString(), httpMs: http,
    emisionMs: n ? n.emitidaEn.getTime() - t0 : null,
    ackMs: n?.entregadaEn ? n.entregadaEn.getTime() - t0 : null,
  };
}

const res = [];
if (modo === 'rafaga') {
  const todos = await Promise.all(Array.from({ length: intentos }, () => uno()));
  res.push(...todos);
} else {
  for (let i = 0; i < intentos; i++) {
    res.push(await uno());
    await dormir(2500);
  }
}
fs.writeFileSync(AQUI + 'contador.txt', String(contador));
fs.appendFileSync(AQUI + 'latencia.jsonl', res.map((x) => JSON.stringify(x)).join('\n') + '\n');
const acks = res.map((x) => x.ackMs).filter((x) => x != null).sort((a, b) => a - b);
const med = acks.length ? acks[Math.floor((acks.length - 1) / 2)] : null;
console.log(escenario, 'ok', acks.length, '/', res.length, 'mediana', med, 'min', acks[0], 'max', acks[acks.length - 1], res.filter((x) => x.estado !== 201).map((x) => x.estado + ' ' + x.error));
await prisma.$disconnect(); process.exit(0);
