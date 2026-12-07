// Genera los íconos de la PWA, el favicon y la imagen Open Graph sin dependencias externas.
// Por qué un script y no imágenes sueltas: el dibujo queda versionado y se regenera igual en cualquier PC.
// Uso: node scripts/generar-iconos.mjs   (escribe en public/ y public/icons/)
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

const VERDE = [46, 125, 50];
const SOL = [255, 193, 7];
const CREMA = [255, 248, 225];
const SUPERMUESTREO = 3; // bordes suaves sin librería de dibujo

const TABLA_CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(bytes) {
  let c = 0xffffffff;
  for (const b of bytes) c = TABLA_CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function bloque(tipo, datos) {
  const largo = Buffer.alloc(4);
  largo.writeUInt32BE(datos.length);
  const tipoYDatos = Buffer.concat([Buffer.from(tipo, 'ascii'), datos]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(tipoYDatos));
  return Buffer.concat([largo, tipoYDatos, crc]);
}

function codificarPng(ancho, alto, pixel) {
  const filas = Buffer.alloc((ancho * 3 + 1) * alto);
  let i = 0;
  for (let y = 0; y < alto; y++) {
    filas[i++] = 0; // filtro "ninguno"
    for (let x = 0; x < ancho; x++) {
      const [r, g, b] = pixel(x, y);
      filas[i++] = r;
      filas[i++] = g;
      filas[i++] = b;
    }
  }
  const cabecera = Buffer.alloc(13);
  cabecera.writeUInt32BE(ancho, 0);
  cabecera.writeUInt32BE(alto, 4);
  cabecera[8] = 8; // bits por canal
  cabecera[9] = 2; // RGB
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    bloque('IHDR', cabecera),
    bloque('IDAT', deflateSync(filas)),
    bloque('IEND', Buffer.alloc(0)),
  ]);
}

// Sol: disco + 12 rayos. Devuelve el color del punto (x, y) con el sol centrado en (cx, cy) y radio r.
function colorDelSol(x, y, cx, cy, r, fondo) {
  const dx = x - cx;
  const dy = y - cy;
  const distancia = Math.hypot(dx, dy);
  if (distancia <= r) return SOL;
  const angulo = Math.atan2(dy, dx);
  const enRayo = Math.cos(angulo * 12) > 0.55;
  if (enRayo && distancia >= r * 1.25 && distancia <= r * 1.7) return SOL;
  return fondo;
}

function dibujar(ancho, alto, figura) {
  return codificarPng(ancho, alto, (x, y) => {
    const suma = [0, 0, 0];
    for (let sy = 0; sy < SUPERMUESTREO; sy++) {
      for (let sx = 0; sx < SUPERMUESTREO; sx++) {
        const c = figura(x + (sx + 0.5) / SUPERMUESTREO, y + (sy + 0.5) / SUPERMUESTREO);
        suma[0] += c[0];
        suma[1] += c[1];
        suma[2] += c[2];
      }
    }
    const n = SUPERMUESTREO * SUPERMUESTREO;
    return suma.map((v) => Math.round(v / n));
  });
}

// proporcion: radio del disco respecto del lado. Los maskable usan menos para quedar dentro de la zona segura.
const icono = (lado, proporcion = 0.24) =>
  dibujar(lado, lado, (x, y) => colorDelSol(x, y, lado / 2, lado / 2, lado * proporcion, VERDE));

// Open Graph 1200×630: franja verde abajo (el jardín) y sol a la izquierda sobre fondo crema.
const imagenOpenGraph = () =>
  dibujar(1200, 630, (x, y) => {
    if (y > 470) return VERDE;
    return colorDelSol(x, y, 330, 260, 120, CREMA);
  });

// ICO con un PNG embebido (formato válido desde Windows Vista y en todos los navegadores).
function icoDesdePng(png, lado) {
  const cabecera = Buffer.alloc(6);
  cabecera.writeUInt16LE(0, 0);
  cabecera.writeUInt16LE(1, 2); // tipo ícono
  cabecera.writeUInt16LE(1, 4); // una imagen
  const entrada = Buffer.alloc(16);
  entrada[0] = lado;
  entrada[1] = lado;
  entrada.writeUInt16LE(1, 4); // planos
  entrada.writeUInt16LE(32, 6); // bits por píxel
  entrada.writeUInt32LE(png.length, 8);
  entrada.writeUInt32LE(6 + 16, 12);
  return Buffer.concat([cabecera, entrada, png]);
}

mkdirSync('public/icons', { recursive: true });
writeFileSync('public/icons/icon-192.png', icono(192));
writeFileSync('public/icons/icon-512.png', icono(512));
writeFileSync('public/icons/icon-maskable-512.png', icono(512, 0.17));
writeFileSync('public/icons/apple-touch-icon.png', icono(180));
writeFileSync('public/icons/favicon-32.png', icono(32, 0.3));
writeFileSync('public/favicon.ico', icoDesdePng(icono(32, 0.3), 32));
writeFileSync('public/og.png', imagenOpenGraph());
console.log('Íconos, favicon y og.png generados en public/.');
