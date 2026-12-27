// 작은 PNG 읽기·쓰기 (바깥 도구 없이 node 의 zlib 만 써요)
// 크롬이 찍은 PNG(8비트 RGB/RGBA)를 읽어서, 알파 없는 24비트(RGB) 또는 32비트(RGBA)로 다시 써요.
import zlib from 'node:zlib';

const SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = b => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

export function chunks(buf) {
  if (!buf.subarray(0, 8).equals(SIG)) throw new Error('PNG 가 아니에요');
  const out = []; let o = 8;
  while (o < buf.length) { const len = buf.readUInt32BE(o), type = buf.toString('latin1', o + 4, o + 8); out.push({ type, data: buf.subarray(o + 8, o + 8 + len) }); o += 12 + len; }
  return out;
}
// → { w, h, data(RGBA, Uint8Array) }
export function decode(buf) {
  const cs = chunks(buf), ih = cs[0].data;
  const w = ih.readUInt32BE(0), h = ih.readUInt32BE(4), depth = ih[8], ctype = ih[9], lace = ih[12];
  if (depth !== 8 || (ctype !== 2 && ctype !== 6) || lace) throw new Error(`읽을 수 없는 PNG 종류예요 (비트 ${depth}, 색 종류 ${ctype}, 인터레이스 ${lace})`);
  const bpp = ctype === 6 ? 4 : 3, stride = w * bpp;
  const raw = zlib.inflateSync(Buffer.concat(cs.filter(c => c.type === 'IDAT').map(c => c.data)));
  const px = new Uint8Array(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, dst = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[dst + x - bpp] : 0, b = y ? px[dst + x - stride] : 0, c = y && x >= bpp ? px[dst + x - stride - bpp] : 0;
      let v = raw[src + x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      px[dst + x] = v;
    }
  }
  if (bpp === 4) return { w, h, data: px };
  const data = new Uint8Array(w * h * 4);
  for (let i = 0, j = 0; i < px.length; i += 3, j += 4) { data[j] = px[i]; data[j + 1] = px[i + 1]; data[j + 2] = px[i + 2]; data[j + 3] = 255; }
  return { w, h, data };
}
// alpha:false → 24비트 RGB(알파 없음) · alpha:true → 32비트 RGBA
export function encode({ w, h, data }, { alpha = false } = {}) {
  const bpp = alpha ? 4 : 3, stride = w * bpp, px = new Uint8Array(h * stride);
  if (alpha) px.set(data); else for (let i = 0, j = 0; j < px.length; i += 4, j += 3) { px[j] = data[i]; px[j + 1] = data[i + 1]; px[j + 2] = data[i + 2]; }
  const raw = Buffer.alloc(h * (stride + 1)), cand = [0, 1, 2, 3, 4].map(() => new Uint8Array(stride));
  for (let y = 0; y < h; y++) {
    const dst = y * stride; let best = 0, bs = Infinity;
    for (let f = 0; f < 5; f++) {
      const o = cand[f]; let s = 0;
      for (let x = 0; x < stride; x++) {
        const a = x >= bpp ? px[dst + x - bpp] : 0, b = y ? px[dst + x - stride] : 0, c = y && x >= bpp ? px[dst + x - stride - bpp] : 0;
        let p = 0;
        if (f === 1) p = a; else if (f === 2) p = b; else if (f === 3) p = (a + b) >> 1;
        else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); p = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
        const v = (px[dst + x] - p) & 255; o[x] = v; s += v < 128 ? v : 256 - v;
      }
      if (s < bs) { bs = s; best = f; }
    }
    raw[y * (stride + 1)] = best; raw.set(cand[best], y * (stride + 1) + 1);
  }
  const chunk = (type, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(type, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = alpha ? 6 : 2;
  return Buffer.concat([SIG, chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
