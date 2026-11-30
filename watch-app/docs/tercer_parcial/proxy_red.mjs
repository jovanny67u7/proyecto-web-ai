// Proxy TCP 3001 -> 3101 que simula una red lenta. Lee el perfil de perfil.txt en cada paquete.
import net from 'net';
import fs from 'fs';
const AQUI = new URL('./', import.meta.url).pathname.replace(/^\//, '');
// retardo en un sentido (ms), bajada y subida (kbps)
const PERFILES = {
  wifi: [0, 0, 0],
  lte: [25, 20000, 10000],
  '3g': [100, 384, 128],
  edge: [200, 236, 118],
  gprs: [350, 80, 40],
};
const perfil = () => PERFILES[(fs.readFileSync(AQUI + 'perfil.txt', 'utf8').trim())] || PERFILES.wifi;

function tubo(origen, destino, sentido) {
  let libre = 0; // momento en que termina de "transmitirse" lo anterior
  origen.on('data', (datos) => {
    const [retardo, bajada, subida] = perfil();
    const kbps = sentido === 'bajada' ? bajada : subida;
    const ahora = Date.now();
    const transmision = kbps ? (datos.length * 8) / kbps : 0;
    libre = Math.max(ahora, libre) + transmision;
    const salida = libre + retardo;
    setTimeout(() => { if (!destino.destroyed) destino.write(datos); }, Math.max(0, salida - ahora));
  });
  origen.on('close', () => setTimeout(() => destino.destroy(), perfil()[0] + 50));
  origen.on('error', () => destino.destroy());
}

net.createServer((cliente) => {
  const servidor = net.connect(3101, '127.0.0.1');
  tubo(cliente, servidor, 'subida');
  tubo(servidor, cliente, 'bajada');
}).listen(3001, () => console.log('PROXY LISTO'));
