/* Lối Khám – dữ liệu bệnh viện mẫu và thuật toán tìm đường.
   Nguyên tắc: mã QR và câu chỉ dẫn gắn với VỊ TRÍ; dịch vụ (siêu âm, lấy máu...) chỉ trỏ tới vị trí.
   Khi bệnh viện dời phòng, chỉ cần đổi con trỏ đó, mọi lộ trình tự tính lại. */
(function (root) {
  'use strict';
  const SPEED = 0.8;   // m/s, tốc độ đi bộ giả định của người cao tuổi
  const N = [0, -1], S = [0, 1], E = [1, 0], W = [-1, 0];

  // face: hướng người đọc đang nhìn khi quét mã tại đó (dùng để nói rẽ trái / rẽ phải cho câu đầu tiên)
  const PLACES = {
    gate:     { name: 'Cổng chính', floor: 1, x: 300, y: 505, qr: true, zone: 'A', face: N },
    lobby:    { name: 'Sảnh A, giữa sảnh', floor: 1, x: 300, y: 410, qr: true, zone: 'A', face: N },
    intake:   { name: 'Quầy tiếp nhận', floor: 1, x: 165, y: 410, zone: 'A', face: W },
    help:     { name: 'Quầy hỗ trợ người bệnh', floor: 1, x: 235, y: 355, zone: 'A', face: N },
    cashier:  { name: 'Quầy thu ngân 5–8', floor: 1, x: 415, y: 410, qr: true, zone: 'A', face: E },
    junction: { name: 'Ngã ba hành lang', floor: 1, x: 300, y: 215, qr: true, zone: 'A', face: N },
    liftB1:   { name: 'Thang máy khu B, tầng trệt', floor: 1, x: 130, y: 215, qr: true, zone: 'B', face: W },
    labC:     { name: 'Lối vào khu C', floor: 1, x: 420, y: 215, qr: true, zone: 'C', face: E },
    c1:       { name: 'Phòng C1', short: 'C1', floor: 1, x: 462, y: 125, zone: 'C', room: true, face: N },
    c2:       { name: 'Phòng C2', short: 'C2', floor: 1, x: 566, y: 125, zone: 'C', room: true, face: N },
    pharmD:   { name: 'Lối vào khu D', floor: 1, x: 540, y: 410, qr: true, zone: 'D', face: E },
    pharmacy: { name: 'Quầy thuốc khu D', floor: 1, x: 590, y: 350, zone: 'D', face: N },
    liftB2:   { name: 'Thang máy khu B, tầng 2', floor: 2, x: 735, y: 215, qr: true, zone: 'B', face: S },
    hallB2:   { name: 'Hành lang B2', floor: 2, x: 960, y: 215, qr: true, zone: 'B', face: E },
    r201:     { name: 'Phòng 201', short: '201', floor: 2, x: 810, y: 125, zone: 'B', room: true, face: N },
    r203:     { name: 'Phòng 203', short: '203', floor: 2, x: 910, y: 125, zone: 'B', room: true, face: N },
    r205:     { name: 'Phòng 205', short: '205', floor: 2, x: 1010, y: 125, zone: 'B', room: true, face: N },
    r207:     { name: 'Phòng 207', short: '207', floor: 2, x: 1110, y: 125, zone: 'B', room: true, face: N }
  };

  /* Cạnh: a, b, mét, câu a→b, câu b→a, tuỳ chọn.
     {T} được thay bằng hướng rẽ tính từ hình học (rẽ trái / rẽ phải / đi thẳng / quay lại);
     {S} được thay bằng bên trái / bên phải / phía trước. */
  const EDGES = [
    ['gate', 'lobby', 25, '{T} qua cổng chính vào giữa Sảnh A', '{T} ra cổng chính'],
    ['lobby', 'intake', 14, 'Từ giữa sảnh, {T} tới quầy tiếp nhận', '{T} về giữa Sảnh A'],
    ['lobby', 'help', 9, 'Quầy hỗ trợ người bệnh có biển màu cam, ở {S}', '{T} về giữa Sảnh A', { via: [[235, 410]] }],
    ['lobby', 'cashier', 15, 'Từ giữa sảnh, {T} tới dãy quầy thu ngân 5–8', '{T} về giữa Sảnh A'],
    ['lobby', 'junction', 40, 'Từ giữa sảnh, {T} tới ngã ba hành lang', 'Tại ngã ba, {T} về Sảnh A'],
    ['junction', 'liftB1', 30, 'Tại ngã ba, {T} theo vạch sơn xanh lá tới thang máy khu B', '{T} ra ngã ba hành lang'],
    ['junction', 'labC', 30, 'Tại ngã ba, {T} theo vạch sơn tím tới khu C', '{T} ra ngã ba hành lang'],
    ['labC', 'c1', 14, 'Vào khu C, phòng C1 ở {S}', 'Ra khỏi phòng C1, {T} về lối vào khu C', { via: [[462, 215]] }],
    ['labC', 'c2', 26, 'Đi dọc hành lang khu C, phòng C2 ở cuối, {S}', 'Ra khỏi phòng C2, {T} về lối vào khu C', { via: [[566, 215]] }],
    ['cashier', 'pharmD', 25, '{T} qua cửa hông Sảnh A (có 3 bậc thềm), theo vạch sơn cam sang khu D', '{T} qua cửa hông về dãy quầy thu ngân', { steps: true, id: 'side' }],
    ['labC', 'pharmD', 55, '{T} theo lối dốc có tay vịn sang khu D', '{T} theo lối dốc sang khu C', { via: [[420, 275], [540, 275]] }],
    ['pharmD', 'pharmacy', 12, 'Quầy thuốc ở {S}', '{T} ra lối vào khu D', { via: [[590, 410]] }],
    ['liftB1', 'liftB2', 0, 'Đi thang máy khu B lên tầng 2', 'Đi thang máy khu B xuống tầng trệt', { fixed: 60, lift: true, id: 'lift' }],
    ['liftB1', 'liftB2', 0, 'Đi cầu thang bộ khu B lên tầng 2', 'Đi cầu thang bộ khu B xuống tầng trệt', { fixed: 85, steps: true, stairs: true, id: 'stairs' }],
    ['liftB2', 'hallB2', 22, 'Ra khỏi thang, {T} vào hành lang B2', '{T} theo hành lang về thang máy khu B'],
    ['liftB2', 'r201', 14, 'Ra khỏi thang, rẽ trái; phòng 201 là cửa đầu tiên {S}', 'Ra khỏi phòng 201, {T} về thang máy khu B', { via: [[810, 215]] }],
    ['liftB2', 'r203', 23, 'Ra khỏi thang, rẽ trái; phòng 203 là cửa thứ hai {S}', 'Ra khỏi phòng 203, {T} về thang máy khu B', { via: [[910, 215]] }],
    ['hallB2', 'r205', 12, 'Đi tiếp vài bước, phòng 205 ở {S}', 'Ra khỏi phòng 205, {T} về hành lang B2', { via: [[1010, 215]] }],
    ['hallB2', 'r207', 22, 'Đi tới cuối hành lang B2, phòng 207 ở {S}', 'Ra khỏi phòng 207, {T} về hành lang B2', { via: [[1110, 215]] }]
  ];
  EDGES.push(
    ['hallB2', 'r203', 11, '{T} về phía thang máy, phòng 203 ở {S}', 'Ra khỏi phòng 203, {T} vào hành lang B2', { via: [[910, 215]] }],
    ['hallB2', 'r201', 33, '{T} về phía thang máy, phòng 201 ở cuối, {S}', 'Ra khỏi phòng 201, {T} vào hành lang B2', { via: [[810, 215]] }]
  );
  // Các phòng cùng dãy đi thẳng qua nhau, không phải vòng ra đầu hành lang
  [['c1', 'c2'], ['r201', 'r203', 'r205', 'r207']].forEach(row => row.forEach((a, i) => row.slice(i + 1).forEach(b => {
    const text = (x, y) => `Ra khỏi phòng ${PLACES[x].short}, {T}; phòng ${PLACES[y].short} ở {S}`;
    EDGES.push([a, b, Math.round(Math.abs(PLACES[a].x - PLACES[b].x) * .22), text(a, b), text(b, a), { via: [[PLACES[a].x, 215], [PLACES[b].x, 215]] }]);
  })));

  const ADJ = {};
  for (const id in PLACES) ADJ[id] = [];
  EDGES.forEach(([a, b, m, ab, ba, o = {}], k) => {
    const A = [PLACES[a].x, PLACES[a].y], B = [PLACES[b].x, PLACES[b].y], via = o.via || [];
    const cost = o.fixed != null ? o.fixed : m / SPEED;
    const base = { k, m, cost, lift: !!o.lift, stairs: !!o.stairs, steps: !!o.steps, id: o.id || null };
    ADJ[a].push({ ...base, from: a, to: b, tpl: ab, pts: [A, ...via, B] });
    ADJ[b].push({ ...base, from: b, to: a, tpl: ba, pts: [B, ...via.slice().reverse(), A] });
  });

  // Dijkstra. opt.wheel: bỏ đoạn có bậc; opt.blocked: các đoạn bệnh viện tạm đóng
  function path(from, to, opt = {}) {
    const blocked = opt.blocked || [];
    if (from === to) return [];
    const dist = {}, prev = {}, seen = new Set();
    for (const id in PLACES) dist[id] = Infinity;
    dist[from] = 0;
    for (;;) {
      let u = null;
      for (const id in dist) if (!seen.has(id) && dist[id] < Infinity && (u === null || dist[id] < dist[u])) u = id;
      if (u === null) return null;
      if (u === to) break;
      seen.add(u);
      for (const e of ADJ[u]) {
        if (e.id && blocked.includes(e.id)) continue;
        if (opt.wheel && e.steps) continue;
        if (dist[u] + e.cost < dist[e.to]) { dist[e.to] = dist[u] + e.cost; prev[e.to] = e; }
      }
    }
    const legs = []; let c = to;
    while (c !== from) { legs.unshift(prev[c]); c = prev[c].from; }
    return legs;
  }

  const dir = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  function turnOf(hin, hout) {
    const cross = hin[0] * hout[1] - hin[1] * hout[0], dot = hin[0] * hout[0] + hin[1] * hout[1];
    const deg = Math.atan2(cross, dot) * 180 / Math.PI; // >0: sang phải (trục y hướng xuống)
    if (Math.abs(deg) <= 35) return 'straight';
    if (Math.abs(deg) >= 145) return 'back';
    return deg > 0 ? 'right' : 'left';
  }
  const TURN = { straight: 'đi thẳng', left: 'rẽ trái', right: 'rẽ phải', back: 'quay lại, đi' };
  const SIDE = { straight: 'ngay phía trước', left: 'bên trái', right: 'bên phải', back: 'phía sau' };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  function route(from, to, opt) {
    const legs = path(from, to, opt);
    if (!legs) return null;
    let h = opt?.heading || PLACES[from].face || N;
    const out = legs.map(e => {
      const n = e.pts.length;
      if (e.lift || e.stairs) { h = PLACES[e.to].face; return { ...e, turn: e.lift ? 'lift' : 'stairs', text: e.tpl + '.' }; }
      // từ trong phòng bước ra cửa rồi mới rẽ; còn lại tính theo hướng đang đi
      const turn = PLACES[e.from].room && n > 2 ? turnOf(dir(e.pts[0], e.pts[1]), dir(e.pts[1], e.pts[2])) : turnOf(h, dir(e.pts[0], e.pts[1]));
      const last = dir(e.pts[n - 2], e.pts[n - 1]);
      const side = n > 2 ? turnOf(dir(e.pts[n - 3], e.pts[n - 2]), last) : turn;
      h = last;
      const t = e.tpl.replace('{T}', TURN[turn]).replace('{S}', SIDE[side]);
      const s = /\{S\}/.test(e.tpl);
      return { ...e, go: turn, side: s ? side : null, turn: s && turn === 'straight' ? side : turn, text: cap(t) + '.' };
    });
    return { from, to, legs: out, nodes: [from, ...out.map(e => e.to)], m: out.reduce((s, e) => s + e.m, 0), s: out.reduce((s, e) => s + e.cost, 0) };
  }

  // Dịch vụ → vị trí mặc định. Bệnh viện đổi được trong mục "Bệnh viện cập nhật".
  const SERVICES = {
    intake:   { label: 'Tiếp nhận', place: 'intake', fixed: true },
    cashier:  { label: 'Thu ngân', place: 'cashier', fixed: true },
    exam:     { label: 'Khám Nội tim mạch', map: 'Nội tim mạch', place: 'r205' },
    ecg:      { label: 'Đo điện tim', map: 'Điện tim', place: 'r207' },
    blood:    { label: 'Lấy máu xét nghiệm', map: 'Lấy máu', place: 'c2' },
    imaging:  { label: 'Siêu âm, X-quang', map: 'Siêu âm, X-quang', place: 'c1' },
    pharmacy: { label: 'Nhận thuốc BHYT', place: 'pharmacy', fixed: true }
  };
  const ROOMS = Object.keys(PLACES).filter(id => PLACES[id].room);
  const CLOSABLE = { lift: 'Thang máy khu B', side: 'Cửa hông Sảnh A sang khu D' };

  // Đọc phiếu chỉ định: so khớp từ khoá gần đúng trên chữ đã bỏ dấu
  const KEYS = {
    ecg: ['dien tim', 'dien tam do', 'ecg'],
    blood: ['dinh luong', 'do hoat do', 'te bao mau', 'cong thuc mau', 'xet nghiem mau', 'sinh hoa mau', 'huyet hoc', 'duong huyet', 'dong mau', 'nhom mau', 'dien giai do', 'glucose', 'hba1c', 'creatinin', 'cholesterol', 'triglycerid', 'acid uric', 'troponin', 'lay mau'],
    imaging: ['sieu am', 'x quang', 'xquang', 'chup phoi', 'nguc thang']
  };
  const plain = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
  function near(text, key) {
    const tol = key.length >= 12 ? 2 : key.length >= 7 ? 1 : 0;
    if (text.includes(key)) return true;
    if (!tol) return false;
    const L = key.length;
    for (let i = 0; i + L - tol <= text.length; i++) for (let w = L - tol; w <= L + tol; w++) {
      const s = text.substr(i, w); let row = Array.from({ length: L + 1 }, (_, j) => j);
      for (let a = 1; a <= s.length; a++) { const r = [a]; for (let b = 1; b <= L; b++) r[b] = Math.min(row[b] + 1, r[b - 1] + 1, row[b - 1] + (s[a - 1] === key[b - 1] ? 0 : 1)); row = r; }
      if (row[L] <= tol) return true;
    }
    return false;
  }
  // "Mẫu" và "máu" đều thành "mau" khi bỏ dấu. Không suy diễn lấy máu
  // từ chỉ định cho loại mẫu khác. Câu phủ định cần đối chiếu thủ công.
  function readOrders(raw) {
    const lines = String(raw).split(/[\r\n;]+/).map(plain).filter(Boolean);
    const negative = /\b(khong|chua chi dinh|huy|tu choi|mien|ngung|bo qua|da huy|tam hoan)\b/;
    const otherSample = /\b(nieu|nuoc tieu|dich nao tuy|dich mang|dich khop|nuoc bot|mau dam|mau phan|tinh dich)\b/;
    const positive = lines.filter(l => !negative.test(l));
    return Object.keys(KEYS).filter(k => positive.some(line => {
      if (k === 'blood' && otherSample.test(line)) return false;
      return KEYS[k].some(key => near(line, key));
    }));
  }

  root.LK = { SPEED, PLACES, EDGES, ADJ, SERVICES, ROOMS, CLOSABLE, route, turnOf, dir, plain, readOrders };
  if (typeof module !== 'undefined') module.exports = root.LK;
})(typeof globalThis !== 'undefined' ? globalThis : this);
