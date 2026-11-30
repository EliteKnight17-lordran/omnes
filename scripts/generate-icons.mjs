// Generates simple self-hosted PNG icons (amber background, white open book) with no dependencies.
// Usage: node scripts/generate-icons.mjs
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
};

const AMBER = [245, 158, 11];
const WHITE = [255, 255, 255];
const BROWN = [120, 53, 15];

// maskable: fill the whole canvas and keep art inside the central 60% safe zone.
function makePng(size) {
  const raw = Buffer.alloc(size * (size * 3 + 1));
  const s = size;
  for (let y = 0; y < s; y++) {
    raw[y * (s * 3 + 1)] = 0;
    for (let x = 0; x < s; x++) {
      const u = x / s;
      const v = y / s;
      let px = AMBER;
      // two book pages
      const inBook = v > 0.32 && v < 0.68 && u > 0.22 && u < 0.78;
      if (inBook) px = WHITE;
      // spine
      if (inBook && Math.abs(u - 0.5) < 0.012) px = BROWN;
      // text lines
      if (inBook && Math.abs(u - 0.5) > 0.06) {
        for (const ly of [0.4, 0.48, 0.56]) {
          if (Math.abs(v - ly) < 0.01 && ((u > 0.28 && u < 0.45) || (u > 0.55 && u < 0.72))) px = BROWN;
        }
      }
      const o = y * (s * 3 + 1) + 1 + x * 3;
      raw[o] = px[0];
      raw[o + 1] = px[1];
      raw[o + 2] = px[2];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(s, 0);
  ihdr.writeUInt32BE(s, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

mkdirSync('public/icons', { recursive: true });
for (const [name, size] of [
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['apple-touch-icon.png', 180],
]) {
  writeFileSync(`public/icons/${name}`, makePng(size));
}
console.log('Icons written to public/icons');
