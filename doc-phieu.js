// Làm sạch ảnh phiếu trước khi đọc chữ: san đều ánh sáng, bỏ đường kẻ bảng và mép giấy, chỉnh thẳng dòng.
// Chạy ngay trong trình duyệt, ảnh không rời khỏi máy.
(root => {
  // Trung bình ô vuông cạnh 2r+1 quanh từng điểm
  function boxMean(src, W, H, r) {
    const sum = new Float64Array((W + 1) * (H + 1)), out = new Float32Array(W * H);
    for (let y = 0; y < H; y++) { let a = 0; for (let x = 0; x < W; x++) { a += src[y * W + x]; sum[(y + 1) * (W + 1) + x + 1] = sum[y * (W + 1) + x + 1] + a; } }
    for (let y = 0; y < H; y++) {
      const t = Math.max(0, y - r), b = Math.min(H, y + r + 1);
      for (let x = 0; x < W; x++) { const l = Math.max(0, x - r), q = Math.min(W, x + r + 1); out[y * W + x] = (sum[b * (W + 1) + q] - sum[t * (W + 1) + q] - sum[b * (W + 1) + l] + sum[t * (W + 1) + l]) / ((b - t) * (q - l)); }
    }
    return out;
  }

  // Bỏ các mảng mực quá lớn (khung bảng, mép giấy, bóng) và hạt quá nhỏ
  function dropShapes(ink, W, H, big) {
    const seen = new Uint8Array(W * H), stack = new Int32Array(W * H), keep = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) {
      if (!ink[i] || seen[i]) continue;
      let n = 0, top = 0, x0 = W, x1 = 0, y0 = H, y1 = 0; stack[top++] = i; seen[i] = 1; const from = n; let end = 0; const list = [];
      while (top) {
        const p = stack[--top], x = p % W, y = (p / W) | 0; list.push(p); end++;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const q = Y * W + X; if (ink[q] && !seen[q]) { seen[q] = 1; stack[top++] = q; } }
      }
      if (end - from >= 10 && x1 - x0 < big && y1 - y0 < big) for (const p of list) keep[p] = 1;
    }
    return keep;
  }

  // Góc nghiêng của các dòng chữ: góc nào làm mực dồn thành dòng rõ nhất
  function skew(keep, W, H) {
    const pts = []; for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (keep[y * W + x]) pts.push(x, y);
    if (pts.length < 400) return 0;
    const score = deg => { const t = Math.tan(deg * Math.PI / 180), bin = new Float32Array(Math.ceil(H / 3) + 1200); for (let i = 0; i < pts.length; i += 2) { const k = Math.round((pts[i + 1] - pts[i] * t) / 3) + 500; if (k >= 0 && k < bin.length) bin[k]++; } let s = 0; for (const v of bin) s += v * v; return s; };
    let best = 0, top = -1; for (let d = -12; d <= 12; d += .5) { const s = score(d); if (s > top) { top = s; best = d; } }
    const mid = best; for (let d = mid - .4; d <= mid + .41; d += .1) { const s = score(d); if (s > top) { top = s; best = d; } }
    return best;
  }

  function cleanSlip(bmp, size = 2500) {
    const k = Math.min(2, size / Math.max(bmp.width, bmp.height)), W = Math.round(bmp.width * k), H = Math.round(bmp.height * k);
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(bmp, 0, 0, W, H);
    const im = g.getImageData(0, 0, W, H), px = im.data, gray = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) gray[i] = .3 * px[i * 4] + .59 * px[i * 4 + 1] + .11 * px[i * 4 + 2];
    const soft = boxMean(gray, W, H, 1), light = boxMean(gray, W, H, Math.round(W / 45)), ink = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) ink[i] = light[i] - soft[i] > Math.max(13, light[i] * .14) ? 1 : 0; // ngưỡng tuyệt đối để không nhặt hạt nhiễu ở vùng tối
    const keep = dropShapes(ink, W, H, W / 11), near = boxMean(keep, W, H, 2);
    for (let i = 0; i < W * H; i++) { const v = near[i] > 0 ? Math.max(0, Math.min(255, (gray[i] / light[i] - .45) / .5 * 255)) : 255; px[i * 4] = px[i * 4 + 1] = px[i * 4 + 2] = v; px[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
    const deg = skew(keep, W, H); if (Math.abs(deg) < .3) return c;
    const r = document.createElement('canvas'); r.width = W; r.height = H; const q = r.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, W, H); q.translate(W / 2, H / 2); q.rotate(-deg * Math.PI / 180); q.drawImage(c, -W / 2, -H / 2); return r;
  }
  root.cleanSlip = cleanSlip;
})(window);
