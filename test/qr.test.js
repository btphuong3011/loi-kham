// Kiểm tra ảnh QR số có viền trắng. Không đánh giá camera hoặc biển đã in.
const assert = require('node:assert/strict');
const jsQR = require('./jsQR.js');
const qrcode = require('../vendor/qrcode.js');
const { PLACES } = require('../data.js');
const base = 'https://btphuong3011.github.io/loi-kham/';
const ids = Object.keys(PLACES).filter(k => PLACES[k].qr);
assert.equal(ids.length,9);
for (const id of ids) {
  const href = base + '?tai=' + id;
  const qr = qrcode(0,'M');
  qr.addData(href);
  qr.make();
  const count = qr.getModuleCount(), scale = 7, margin = 4;
  const size = scale * (count + 2 * margin);
  const rgba = new Uint8ClampedArray(size * size * 4).fill(255);
  for (let y=0; y<count; y++) for (let x=0; x<count; x++) {
    if (!qr.isDark(y,x)) continue;
    for (let dy=0; dy<scale; dy++) for (let dx=0; dx<scale; dx++) {
      const at = 4 * (((y + margin) * scale + dy) * size + (x + margin) * scale + dx);
      rgba.fill(0,at,at+3);
    }
  }
  assert.equal(jsQR(rgba,size,size)?.data,href,'Sai mã '+id);
}
console.log('QR',ids.length,ids.join(', '));