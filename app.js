(() => {
'use strict';
const L = window.LKLang || { on: false, t: x => x };
const { PLACES, SERVICES, ROOMS, CLOSABLE, SPEED, route, turnOf, dir, plain, readOrders } = LK;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ZONE = { A: '#2f6fb0', B: '#2a8552', C: '#7a4fb0', D: '#bd6410' };
const QRS = Object.keys(PLACES).filter(id => PLACES[id].qr);
const CODE = 'LK-1047';
const LIVE_SITE = 'https://btphuong3011.github.io/loi-kham/';
const local = location.protocol !== 'https:' || /^(localhost|127\.)/.test(location.hostname);
const SITE = local ? LIVE_SITE : location.origin + location.pathname.replace(/index\.html$/, '');
const params = new URLSearchParams(location.search);
const STAGE = 'q7m2x9t4k8v3n6w1'; // phòng trình diễn chung, tên ngẫu nhiên

/* ---------- Trạng thái ---------- */
const cfg = { place: Object.fromEntries(Object.entries(SERVICES).map(([k, v]) => [k, v.place])), closed: [], last: null, history: [] };
const fresh = () => ({
  view: 'home', heading: null, loc: null, t: 7 * 3600 + 30 * 60, i: 1, off: false, goal: null, news: null, picks: [], hand: false, ocr: null, fl: 0, first: false,
  steps: [{ svc: 'intake', label: 'Tiếp nhận' }, { svc: 'exam', label: 'Khám Nội tim mạch' }, { svc: 'cashier', label: 'Thanh toán' }, { svc: 'pharmacy', label: 'Nhận thuốc' }],
  started: false, ordered: false, log: [], sig: {}, reports: [], large: false, speak: false, wheel: false
});
let S = fresh();
const patient = params.has('tai') || params.has('nb') || (innerWidth < 760 && !location.hash && params.has('p'));
const step = () => S.steps[S.i];
const goal = () => S.goal || (S.started && step() ? { place: cfg.place[step().svc], label: step().label } : null);
const way = () => { const g = goal(); return g && S.loc ? route(S.loc, g.place, { heading: S.heading, wheel: S.wheel, blocked: cfg.closed }) : null; };
const hm = t => `${String(Math.floor(t / 3600)).padStart(2, '0')}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}`;
const mins = s => s < 45 ? 'chưa tới 1 phút' : `khoảng ${Math.max(1, Math.round(s / 60))} phút`;
const low = s => /^(Phòng|Quầy|Lối|Ngã|Thang|Hành|Cổng|Sảnh)/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
const log = (text, kind = '') => { S.log.unshift({ t: S.t, text, kind }); };
const signal = id => { if (id) S.sig[id] = (S.sig[id] || 0) + 1; };

/* ---------- Câu ngắn cho màn hình; câu đầy đủ dùng khi đọc to và trên phiếu giấy ---------- */
const SHORT = { gate: 'cổng chính', lobby: 'giữa sảnh', intake: 'quầy tiếp nhận', help: 'quầy hỗ trợ', cashier: 'quầy thu ngân', junction: 'ngã ba', liftB1: 'thang máy', labC: 'khu C', pharmD: 'khu D', pharmacy: 'quầy thuốc', liftB2: 'thang máy', hallB2: 'hành lang B2' };
const nm = id => SHORT[id] || low(PLACES[id].name), Nm = id => nm(id).charAt(0).toUpperCase() + nm(id).slice(1);
const GO = { straight: 'Đi thẳng', left: 'Rẽ trái', right: 'Rẽ phải', back: 'Quay lại' };
const SIDE = { straight: 'phía trước', left: 'bên trái', right: 'bên phải', back: 'phía sau' };
const up = l => PLACES[l.to].floor === 2 ? 'lên tầng 2' : 'xuống tầng trệt';
const brief = l => l.lift ? `Đi thang máy ${up(l)}` : l.stairs ? `Đi thang bộ ${up(l)}`
  : l.side ? (l.go === 'straight' ? `${Nm(l.to)} ở ${SIDE[l.side]}` : `${GO[l.go]}, ${nm(l.to)} ${SIDE[l.side]}`) : `${GO[l.go]}, tới ${nm(l.to)}`;
const reached = l => l.lift || l.stairs ? `Tôi đã ${up(l)}` : `Tôi đã tới ${nm(l.to)}`;
const where = id => `Khu ${PLACES[id].zone}, ${PLACES[id].floor === 1 ? 'tầng trệt' : 'tầng 2'}`;

/* ---------- Hình vẽ ---------- */
const ico = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  large: ico('<path d="M4 7V4h16v3M9 20h6M12 4v16"/>'), speak: ico('<path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>'),
  next: ico('<path d="M5 12h14M12 5l7 7-7 7"/>', 2.5), prev: ico('<path d="M19 12H5M12 19l-7-7 7-7"/>'), ok: ico('<path d="M5 12.5l5 5L19 7"/>', 3),
  door: ico('<path d="M13 4H7a2 2 0 0 0-2 2v14h14V6a2 2 0 0 0-2-2h-4M3 20h18"/><circle cx="15" cy="12" r="1"/>'), qr: ico('<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2"/>'),
  dir: ico('<path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>', 1.8), map: ico('<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>', 1.8), cal: ico('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>', 1.8),
  help: ico('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.8.8c0 1.7-2.3 2.2-2.3 3.7M12 17.5v.01"/>', 1.8),
  staff: ico('<circle cx="12" cy="7" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>'), lost: ico('<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2"/>'), find: ico('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'),
  wheel: ico('<circle cx="10" cy="16" r="5"/><circle cx="10" cy="4" r="1.5"/><path d="M10 7v5h5l3 6h2M10 9h4"/>'), warn: ico('<path d="M12 3l10 18H2zM12 10v4M12 17.5v.01"/>'), paper: ico('<path d="M6 3h9l4 4v14H6zM9 9h6M9 13h6M9 17h4"/>'),
  swap: ico('<path d="M4 8h15l-4-4M20 16H5l4 4"/>'), block: ico('<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>'), heat: ico('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="9"/>'),
  play: ico('<path d="M7 4l13 8-13 8z"/>'), pause: ico('<path d="M8 5v14M16 5v14"/>', 3), redo: ico('<path d="M4 4v6h6M4.5 10a8 8 0 1 1-.5 5"/>'), hos: ico('<path d="M4 21V5h16v16M2 21h20M12 8v6M9 11h6M10 21v-4h4v4"/>'),
  law: ico('<path d="M8 12l3 3 9-9"/><path d="M20 12v8H4V4h11"/>'), mic: ico('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'), phone: ico('<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>'), x: ico('<path d="M6 6l12 12M18 6L6 18"/>')
};
const ART = {
  left: '<path class="draw" d="M116 136V64q0-20-20-20H36"/><path class="draw" d="M64 18L36 44l28 26"/>',
  right: '<path class="draw" d="M44 136V64q0-20 20-20h60"/><path class="draw" d="M96 18l28 26-28 26"/>',
  straight: '<path class="draw" d="M80 140V30"/><path class="draw" d="M46 60l34-34 34 34"/>',
  back: '<path class="draw" d="M48 138V62a30 30 0 0 1 60 0v52"/><path class="draw" d="M80 90l28 28 28-28"/>',
  lift: '<rect class="thin" x="26" y="14" width="108" height="132" rx="18"/><path class="draw" d="M80 114V50M56 72l24-24 24 24"/>',
  down: '<rect class="thin" x="26" y="14" width="108" height="132" rx="18"/><path class="draw" d="M80 46v64M56 88l24 24 24-24"/>',
  stairs: '<path class="draw" d="M18 134h34v-34h34V66h34V32h24"/>', ok: '<path class="draw" d="M34 84l32 32 62-70"/>',
  ticket: '<path class="thin" d="M14 44V24a10 10 0 0 1 10-10h20M116 14h20a10 10 0 0 1 10 10v20M146 116v20a10 10 0 0 1-10 10h-20M44 146H24a10 10 0 0 1-10-10v-20M48 48h24v24H48zM90 48h24v24H90zM48 90h24v24H48zM92 92h4M112 112h4M112 92h.1M92 112h.1"/>',
  slip: '<path class="thin" d="M36 14h62l28 28v104H36zM60 66h42M60 92h42M60 118h22"/>',
  staff: '<circle class="thin" cx="80" cy="48" r="28"/><path class="thin" d="M24 142v-6a36 36 0 0 1 36-36h40a36 36 0 0 1 36 36v6"/>',
  press: '<rect class="thin" x="10" y="48" width="140" height="64" rx="18" style="fill:#ffe600"/><path class="thin" d="M58 80l14 14 28-30"/>'
};
const art = (k, cls = '') => `<div class="arrow-panel ${cls}"><svg class="big" viewBox="0 0 160 160" aria-hidden="true">${ART[k]}</svg></div>`;
const artOf = l => l.lift ? (PLACES[l.to].floor === 2 ? 'lift' : 'down') : l.stairs ? 'stairs' : l.turn;
const mark = k => `<svg viewBox="0 0 160 160" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ART[k].replace(/class="draw"/g, '')}</svg>`;
const QRD = 'M6 6h5v5H6zM15 6h5v5h-5zM6 15h5v5H6zM15 15h2v2h-2zM18 18h2v2h-2z';
function qrSVG(text) {
  const q = qrcode(0, 'M'); q.addData(text); q.make();
  const n = q.getModuleCount(); let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + 3} ${r + 3}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n + 6} ${n + 6}" shape-rendering="crispEdges" role="img" aria-label="Mã QR"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#1d2351"/></svg>`;
}
const qrLink = (place, room) => `${SITE}?tai=${place}${room ? '&p=' + (room === STAGE ? '1' : room) : ''}`;

/* ---------- Sơ đồ bệnh viện mẫu ---------- */
const QLAB = { // nhãn mã QR: chữ, lệch x, lệch y, căn lề
  gate: ['Cổng chính', 24, 6, 'start'], lobby: ['Giữa sảnh', -24, 36, 'end'], cashier: ['Thu ngân', 0, 38, 'middle'], junction: ['Ngã ba', 0, -24, 'middle'],
  liftB1: ['Thang máy', 0, 40, 'middle'], labC: ['Khu C', 24, 38, 'start'], pharmD: ['Khu D', 10, 38, 'middle'], liftB2: ['Thang máy', 0, 38, 'middle'], hallB2: ['Hành lang B2', 0, 38, 'middle']
};
const halves = s => { const w = s.split(' '); if (w.length < 3) return [s]; const c = Math.ceil(w.length / 2); return [w.slice(0, c).join(' '), w.slice(c).join(' ')]; };
function baseMap() {
  const box = (x, y, w, h, z, t, tx, ty) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${ZONE[z]}14"/><text x="${tx}" y="${ty}" font-size="19" font-weight="700" fill="${ZONE[z]}">${t}</text>`;
  const cross = (x, y) => `<g transform="translate(${x} ${y})"><circle r="15" fill="#1d2351" stroke="#fff" stroke-width="3"/><path d="M-5-5l10 10M5-5L-5 5" stroke="#ffe600" stroke-width="3.5" stroke-linecap="round"/></g>`;
  const desk = (x, y, w, t, z) => `<rect x="${x - w / 2}" y="${y - 16}" width="${w}" height="32" rx="10" fill="${z}"/><text x="${x}" y="${y + 6}" font-size="16" font-weight="700" fill="#fff" text-anchor="middle">${t}</text>`;
  let s = `<rect width="1200" height="560" fill="#f7f7fb"/>
  <rect x="40" y="24" width="622" height="500" rx="22" fill="#fff"/><rect x="684" y="24" width="490" height="268" rx="22" fill="#fff"/>
  <text x="58" y="53" font-size="20" font-weight="700" fill="#1d2351">Tầng trệt</text><text x="702" y="53" font-size="20" font-weight="700" fill="#1d2351">Tầng 2</text>
  ${box(56, 168, 150, 106, 'B', 'Khu B', 68, 192)}${box(404, 64, 244, 192, 'C', 'Khu C', 584, 246)}${box(100, 330, 368, 158, 'A', 'Sảnh A', 114, 476)}${box(492, 298, 156, 190, 'D', 'Khu D', 584, 476)}${box(694, 64, 470, 214, 'B', '', 0, 0)}
  <g stroke="#e3e4ee" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M130 215H600M300 215V505M165 410H590V360M235 410V365M735 215H1125M462 215V165M566 215V165M810 215V165M910 215V165M1010 215V165M1110 215V165"/><path d="M420 215V275H540V410" stroke-width="20"/></g>
  <path d="M472 398v24M480 398v24M488 398v24" stroke="#5b6082" stroke-width="2.5"/>`;
  for (const id of ROOMS) {
    const p = PLACES[id], sv = Object.keys(cfg.place).filter(k => cfg.place[k] === id), z = ZONE[p.zone];
    const lines = sv.length ? (sv.length > 1 ? sv.map(k => SERVICES[k].map) : halves(SERVICES[sv[0]].map)) : ['Trống'], y0 = lines.length === 1 ? 141 : lines.length === 2 ? 132 : 125;
    s += `<rect x="${p.x - 47}" y="72" width="94" height="94" rx="12" fill="#fff" stroke="${z}" stroke-width="2"/><path d="M${p.x - 47} 104V84a12 12 0 0 1 12-12h70a12 12 0 0 1 12 12v20z" fill="${z}"/><text x="${p.x}" y="96" font-size="21" font-weight="700" fill="#fff" text-anchor="middle">${p.short}</text>${lines.slice(0, 3).map((l, i) => `<text x="${p.x}" y="${y0 + i * 18}" font-size="${l.length > 11 ? 12.5 : 15.5}" fill="${sv.length ? '#1d2351' : '#62657a'}" text-anchor="middle">${l}</text>`).join('')}<path d="M${p.x - 12} 166h24" stroke="#e3e4ee" stroke-width="5"/>`;
  }
  s += desk(160, 378, 96, 'Tiếp nhận', ZONE.A) + desk(246, 347, 80, 'Hỗ trợ', '#5b6082') + desk(590, 336, 96, 'Quầy thuốc', ZONE.D);
  if (cfg.closed.includes('lift')) s += cross(160, 186) + cross(765, 186);
  if (cfg.closed.includes('side')) s += cross(480, 380);
  return s;
}
// Đang có đường đi thì chỉ ghi tên các mã nằm trên đường đó
const marks = (r, still) => QRS.map(id => {
  const p = PLACES[id], [t, dx, dy, a] = QLAB[id], on = !r || r.nodes.includes(id);
  return `<g class="qm${on ? '' : ' dim'}"${still ? '' : ` data-act="scan" data-id="${id}" role="button" tabindex="0" aria-label="Quét mã tại ${nm(id)}"`}><circle cx="${p.x}" cy="${p.y}" r="26" fill="transparent"/><rect class="qb" x="${p.x - 15}" y="${p.y - 15}" width="30" height="30" rx="9" fill="#ffe600" stroke="#1d2351" stroke-width="2"/><path transform="translate(${p.x - 13} ${p.y - 13})" d="${QRD}" fill="#1d2351"/>${on ? `<text x="${p.x + dx}" y="${p.y + dy}" text-anchor="${a}" font-size="17" font-weight="700" fill="#1d2351" stroke="#fff" stroke-width="5" paint-order="stroke">${t}</text>` : ''}</g>`;
}).join('');
function wayMap(r) {
  if (!r || !r.legs.length) return '';
  let s = '';
  r.legs.slice().reverse().forEach(l => {
    if (l.lift || l.stairs) return;
    const d = 'M' + l.pts.map((p, i) => PLACES[i ? l.to : l.from].room && p[1] === 125 ? [p[0], i ? 214 : 187] : p).map(p => p.join(' ')).join('L'), act = l === r.legs[0];
    s += `<path d="${d}" fill="none" stroke="#1d2351" stroke-width="${act ? 13 : 9}" stroke-linecap="round" stroke-linejoin="round" opacity="${act ? 1 : .35}"/>`;
    if (act) s += `<path class="flow" d="${d}" fill="none" stroke="#ffe600" stroke-width="6" stroke-linecap="round"/>`;
  });
  const g = PLACES[r.to];
  return s + `<g transform="translate(${g.x} ${g.y + (g.room ? 92 : 0)})"><path d="M0 0C-6-14-20-22-20-38a20 20 0 1 1 40 0C20-22 6-14 0 0z" fill="#ffe600" stroke="#1d2351" stroke-width="3"/><circle cy="-38" r="7" fill="#1d2351"/></g>`;
}
const you = id => { if (!id) return ''; const p = PLACES[id], y = p.room ? p.y + 62 : id === 'pharmacy' ? p.y + 30 : p.y; return `<circle class="pulse" cx="${p.x}" cy="${y}" r="18" fill="#1d2351"/><circle cx="${p.x}" cy="${y}" r="13" fill="#1d2351" stroke="#fff" stroke-width="4"/>`; };

// Dữ liệu mẫu cho điểm hay lạc; lượt thử trên trang được cộng thêm vào
const HEAT0 = { junction: 14, labC: 9, liftB1: 6, lobby: 5, hallB2: 3, pharmD: 3, cashier: 2, gate: 1, liftB2: 2 };
const heat = () => Object.fromEntries(QRS.map(id => [id, HEAT0[id] + (S.sig[id] || 0)]));
function heatMap() { const h = heat(); return QRS.map(id => `<circle cx="${PLACES[id].x}" cy="${PLACES[id].y}" r="${20 + h[id] * 3.2}" fill="#d3430b" opacity="${(.2 + Math.min(.45, h[id] / 28)).toFixed(2)}"/><text x="${PLACES[id].x}" y="${PLACES[id].y + 7}" font-size="21" font-weight="700" text-anchor="middle" fill="#1d2351">${h[id]}</text>`).join(''); }

/* ---------- Màn hình người bệnh: mỗi màn hình một việc, một nút vàng ---------- */
const TABS = [['home', 'Chỉ đường', I.dir], ['map', 'Bản đồ', I.map], ['journey', 'Lịch khám', I.cal], ['help', 'Trợ giúp', I.help]];
const TABOF = { map: 'map', journey: 'journey', orders: 'journey', help: 'help', find: 'help', wrong: 'help', thanks: 'help', staff: 'help', guide: 'help', info: 'help' };
const SUB = { where: 'help', find: 'help', wrong: 'help', staff: 'help', guide: 'help', orders: 'journey' };
function frame(body) {
  const on = S.first ? 'home' : TABOF[S.view] || 'home', linked = live.room && live.role === 'p';
  const lead = SUB[S.view] && !S.first && (S.loc || S.view !== 'where') ? `<button class="tool-btn lead" type="button" data-act="nav" data-id="${SUB[S.view]}">${I.prev}<span>Quay lại</span></button>`
    : linked ? `<button class="tool-btn lead" type="button" data-act="liveinfo" aria-label="Đang nối với màn hình trình chiếu">${I.phone}</button>` : '';
  const lang = L.label && !lead.includes('data-act="nav"') ? `<button class="tool-btn lang" type="button" data-act="lang" aria-label="${L.hint()}">${L.label()}</button>` : '';
  return `<div class="screen"><div class="controls-bar">${lead}${lang}<button class="tool-btn" type="button" data-act="large" aria-pressed="${S.large}">${I.large}<span>Chữ to</span></button><button class="tool-btn" type="button" data-act="speak" aria-pressed="${S.speak}">${I.speak}<span>Đọc to</span></button></div>${body}</div>
  <nav class="bottom-nav" aria-label="Các mục">${TABS.map(([k, t, i]) => `<button type="button" class="nav-btn" data-act="nav" data-id="${k}"${k === on ? ' aria-current="page"' : ''}>${i}<span class="nav-label">${t}</span></button>`).join('')}</nav>`;
}
const dest = (title, a, b, icon) => `<section class="destination-card"><div class="destination-main"><h1 class="room-title">${esc(title)}</h1>${a ? `<p class="dept-name">${esc(a)}</p>` : ''}${b ? `<p class="floor-zone">${esc(b)}</p>` : ''}</div><div class="room-icon-box">${icon}</div></section>`;
const tap = (act, text, id = '', cls = '', off = false) => `<button type="button" class="confirm-btn ${cls}" data-act="${act}"${id ? ` data-id="${esc(id)}"` : ''}${off ? ' disabled' : ''}><span>${esc(text)}</span>${I.next}</button>`;
const head = (h, sub) => `<h2 class="turn-heading">${esc(h)}</h2>${sub ? `<p class="distance">${esc(sub)}</p>` : ''}`;
const card = (h, sub, body) => `<section class="instruction-card">${head(h, sub)}${body}</section>`;
const big = (pic, h, sub, buttons, cls = '') => `<section class="instruction-card">${art(pic, cls)}${head(h, sub)}${buttons}</section>`;
const item = (act, id, lead, title, sub, tail = '', attr = '') => `<button type="button" class="item" data-act="${act}" data-id="${esc(id)}"${attr}>${lead}<span>${esc(title)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>${tail}</button>`;
const stripe = id => `<i class="z" style="--z:${ZONE[PLACES[id].zone]}"></i>`;
const tile = (act, id, icon, text, attr = '', cls = '') => `<button type="button" class="tile ${cls}" data-act="${act}" data-id="${id}"${attr}>${icon}<span>${text}</span></button>`;
function orderLabel(k) {
  if (k !== 'imaging') return SERVICES[k].label;
  return S.ocr?.imagingLabel || 'Siêu âm / X-quang';
}
const target = g => dest(PLACES[g.place].name, g.label, where(g.place),
  S.started && !S.goal ? '<span class="step-label">Bước<b>'+(S.i+1)+'/'+S.steps.length+'</b></span>' : I.door);
const alert = t => `<div class="alert" role="status">${I.warn}<span>${esc(t)}</span></div>`;
const gap = '<div style="flex:1"></div>';

const V = {
  guide: () => frame(`<section class="instruction-card"><ol class="steps">
    <li><span class="pic">${mark('ticket')}</span>Quét mã QR tại mốc chỉ đường</li><li><span class="pic">${mark('left')}</span>Đi theo mũi tên</li><li><span class="pic">${mark('press')}</span>Tới nơi thì bấm nút vàng</li></ol>${tap('start', S.first ? 'Bắt đầu' : 'Tôi đã hiểu')}</section>`),
  home: () => frame(`${S.loc ? dest(PLACES[S.loc].name, 'Bạn đang ở đây', '', I.qr) : dest('Lối Khám', 'Chỉ đường trong bệnh viện', '', I.hos)}${big('ticket', 'Phiếu khám mẫu', 'Xem phòng khám đầu tiên', tap('ticket', 'Mở phiếu khám mẫu') + tap('nav', 'Tìm phòng theo tên', 'find', 'quiet'))}`),
  route() {
    const g = goal(), r = way();
    if (!g) return V.home();
    if (!S.loc) return V.where();
    if (!r) return frame(`${target(g)}${big('staff', 'Nhờ nhân viên hỗ trợ', 'Lối đi đang tạm đóng', tap('staff', 'Xem mã hỗ trợ'))}`);
    if (!r.legs.length) return V.arrived();
    const l = r.legs[0], q = PLACES[l.to].qr;
    return frame(`${target(g)}${S.off ? alert('Bạn đi nhầm. Đi theo hướng này.') : S.news ? alert(S.news) : ''}${big(artOf(l), brief(l), l.m ? l.m + ' m' : 'Khoảng 1 phút', tap(q ? 'scan' : 'arrive', reached(l), l.to) + (q ? '<p class="hint">Hoặc quét mã vàng ở đó</p>' : ''))}`);
  },
  arrived() {
    const g = goal(); if (!g) return V.home(); const last = !S.goal && S.i === S.steps.length - 1;
    return frame(`${target(g)}${big('ok', `Đã tới ${nm(g.place)}`, S.goal ? '' : last ? 'Nhận thuốc rồi về' : 'Đưa phiếu, chờ gọi tên', tap('finish', 'Tôi đã xong'), 'ok')}`);
  },
  done: () => frame(`${dest('Xong buổi khám', `Đủ ${S.steps.length} bước`, '', I.cal)}${big('ok', 'Bạn có thể về', 'Nhớ thuốc và giấy hẹn', tap('reset', 'Bắt đầu lại'), 'ok')}`),
  where: () => frame(card('Bạn đang ở đâu?', 'Chọn tên ghi trên mã vàng', `<div class="list">${QRS.map(id => item('scan', id, stripe(id), Nm(id) + (id === 'liftB2' ? ', tầng 2' : ''))).join('')}</div>`)),
  map() {
    const r = way(), f = S.fl || (S.loc ? PLACES[S.loc].floor : 1);
    return frame(`<section class="instruction-card"><div class="seg">${[[1, 'Tầng trệt'], [2, 'Tầng 2']].map(([k, t]) => `<button type="button" data-act="floor" data-id="${k}" aria-pressed="${f === k}">${t}</button>`).join('')}</div>
      <div class="mini"><svg viewBox="${f === 1 ? '30 14 642 520' : '674 14 510 290'}" aria-hidden="true">${baseMap()}${wayMap(r)}${marks(r, true)}${you(S.loc)}</svg></div>
      ${r && r.legs.length ? `<h2 class="turn-heading" style="margin-top:12px">Còn ${r.m} m</h2><ol class="list">${r.legs.map((l, k) => `<li class="item${k ? '' : ' now'}"><span class="dot">${mark(artOf(l))}</span><span>${esc(brief(l))}</span><span class="d">${l.m ? l.m + ' m' : ''}</span></li>`).join('')}</ol>`
        : `<h2 class="turn-heading" style="margin-top:12px">${S.loc ? 'Bạn ở chấm xanh đậm' : 'Bạn đang ở đâu?'}</h2>${gap}${tap('nav', S.loc ? 'Tìm phòng' : 'Chọn chỗ đang đứng', S.loc ? 'find' : 'where')}`}</section>`);
  },
  journey: () => frame(S.started ? `<section class="instruction-card"><h2 class="turn-heading">${S.i >= S.steps.length ? 'Đã xong' : `Bước ${S.i + 1} trên ${S.steps.length}`}</h2><ol class="list">${S.steps.map((s, k) => `<li class="item ${k < S.i ? 'was' : k === S.i ? 'now' : ''}"><span class="dot">${k < S.i ? I.ok : k + 1}</span><span>${esc(s.label)}<small>${PLACES[cfg.place[s.svc]].name}</small></span></li>`).join('')}</ol>${gap}${S.ordered || S.i >= S.steps.length ? '' : tap('orders', 'Thêm phiếu chỉ định', '', 'quiet')}</section>`
    : big('slip', 'Chưa có phiếu khám', '', tap('ticket', 'Mở phiếu khám mẫu'))),
  orders() {
    const o = S.ocr, list = `<div class="list">${['ecg', 'blood', 'imaging'].map(k => item('pick', k, stripe(cfg.place[k]), orderLabel(k), PLACES[cfg.place[k]].name, `<span class="ck">${I.ok}</span>`, ` aria-pressed="${S.picks.includes(k)}"`)).join('')}</div>${gap}${tap('confirm', 'Đúng rồi, chỉ đường', '', '', !S.picks.length)}`;
    if (o) return frame(`<section class="instruction-card"><div class="shot"><button class="zoom-slip" type="button" data-act="zoomslip" aria-label="Phóng to phiếu"><img src="${o.src}" alt="Ảnh phiếu chỉ định"><span>Phóng to</span></button><div><h2 class="turn-heading" style="font-size:26px;line-height:31px">${esc(o.title)}</h2>${o.p != null ? `<div class="prog"><i style="width:${Math.round(o.p * 100)}%"></i></div>` : ''}</div></div>${o.p != null ? '' : '<p class="verify">Đối chiếu từng mục. Nếu còn thiếu hoặc chưa rõ, hãy hỏi nhân viên.</p>' + list}</section>`);
    if (S.hand) return frame(card('Bác sĩ cho làm gì?', 'Chọn theo phiếu', list));
    return frame(big('slip', 'Phiếu chỉ định', 'Bản thử chỉ dùng phiếu mẫu.', `<label class="confirm-btn"><span>Chụp phiếu</span>${I.next}<input id="cam" type="file" accept="image/*" capture="environment" hidden></label>${tap('sample', 'Dùng phiếu mẫu', '', 'quiet')}${S.started && !S.ordered && S.loc === cfg.place.exam ? tap('noorder', 'Không có phiếu', '', 'quiet') : tap('hand', 'Chọn bằng tay', '', 'quiet')}`));
  },
  help: () => frame(card('Bạn cần gì?', '', `<div class="tiles">${tile('staff', '', I.staff, 'Xem mã hỗ trợ', '', 'main')}${tile('nav', 'where', I.lost, 'Tôi bị lạc')}${tile('nav', 'find', I.find, 'Tìm phòng')}${tile('wheel', '', I.wheel, 'Tránh bậc thềm', ` aria-pressed="${S.wheel}"`)}${tile('nav', 'wrong', I.warn, 'Ghi nhận lỗi')}${tile('paper', '', I.paper, 'In phiếu giấy')}</div>${gap}${tap('nav', 'Xem cách dùng', 'guide', 'quiet')}`)),
  find: () => frame(card('Bạn cần tới đâu?', '', `<div class="find"><input class="field" id="q" type="search" placeholder="Gõ tên phòng" aria-label="Gõ tên phòng" autocomplete="off">${SR ? `<button class="mic" type="button" data-act="mic" aria-label="Nói tên phòng">${I.mic}</button>` : ''}</div><div class="list" id="qr-list">${findList('')}</div>`)),
  staff: () => frame(`${S.loc ? dest(PLACES[S.loc].name, 'Bạn đang ở đây', '', I.qr) : ''}<section class="instruction-card">${art('staff')}${head('Nhờ nhân viên hỗ trợ', 'Đưa mã này cho nhân viên')}<p class="code" style="margin-top:14px">${CODE}</p>${tap('nav', 'Quay lại đường đi', 'home')}</section>`),
  wrong: () => frame(card('Sai ở điểm nào?', '', `<div class="list">${[['Phòng đã dời', I.swap], ['Lối đi bị chặn', I.block], ['Mã vàng bị hỏng', I.qr], ['Chỉ dẫn khó hiểu', I.help]].map(([t, i]) => item('report', t, `<span class="dot">${i}</span>`, t)).join('')}</div>`)),
  thanks: () => frame(big('ok', 'Đã lưu trên máy', 'Bản thử chưa gửi đến bệnh viện', tap('nav', 'Quay lại đường đi', 'home') + tap('staff', 'Xem mã hỗ trợ', '', 'quiet'), 'ok')),
  info: () => frame(card('Đang nối màn hình lớn', 'Trao đổi mã phiên, vị trí và thao tác mô phỏng qua ntfy.sh', `${gap}${tap('nav', 'Tiếp tục', 'home')}${tap('liveoff', 'Ngắt kết nối', '', 'quiet')}`))
};

/* ---------- Hành động ---------- */
let spoken = '';
function say(force) {
  if (!S.speak || !('speechSynthesis' in window)) { spoken = ''; return; }
  const r = way(); let t;
  if (S.view === 'route' && r && r.legs.length) t = (S.off ? 'Bạn đang đi nhầm. ' : '') + r.legs[0].text + (r.legs[0].m ? ` ${r.legs[0].m} mét.` : '');
  else if (S.view === 'arrived' && goal()) t = 'Bạn đã tới đúng ' + PLACES[goal().place].name;
  else t = ($('#phone h2') || $('#phone .steps') || {}).textContent || '';
  t = L.t(t);
  if (t === spoken && !force) return;
  spoken = t; speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = L.on ? 'en-US' : 'vi-VN'; u.rate = .9;
  const v = speechSynthesis.getVoices().find(x => (L.on ? /^en/i : /^vi/i).test(x.lang)); if (v) u.voice = v;
  speechSynthesis.speak(u);
}
function scan(id) {
  const g = goal(), before = way();
  if (S.loc !== id) {
    const r = S.loc && route(S.loc, id, { wheel: S.wheel, blocked: cfg.closed });
    S.heading = null;
    if (r) {
      S.t += Math.round(r.s);
      // Dùng hướng đến giao điểm của chặng vừa đi khi có dữ liệu.
      const leg = r.legs.at(-1);
      if (leg && !leg.lift && !leg.stairs && !PLACES[id].room && (r.legs.length === 1 || before?.nodes.includes(id)))
        S.heading = dir(leg.pts.at(-2), leg.pts.at(-1));
    }
  }
  S.off = !!(before && S.loc !== id && !before.nodes.includes(id));
  S.loc = id; S.news = null; S.fl = 0;
  if (S.off) { signal(id); log(`Quét mã tại ${nm(id)}, đi nhầm đường. Đã chỉ lại từ đây.`, 'x'); } else log(`Quét mã tại ${nm(id)}.`);
  S.view = g ? (g.place === id ? 'arrived' : 'route') : 'home';
  live.send({ k: 's', at: id, off: S.off ? 1 : 0 });
}
function arrive() {
  const g = goal(), r = way(); if (!g) return; if (r) S.t += Math.round(r.s);
  S.loc = g.place; S.heading = null; S.off = false; S.news = null; S.fl = 0; S.view = 'arrived'; log(`Tới ${nm(g.place)}: ${g.label}.`, 'o'); live.send({ k: 'a', at: g.place });
}
function finish() {
  if (S.goal) { S.goal = null; S.off = false; S.view = S.started ? 'route' : 'home'; return; }
  if (!step()) { S.view = 'done'; return; }
  S.t += 480; log(`Xong bước ${S.i + 1}: ${step().label}.`, 'o');
  if (step().svc === 'exam' && !S.ordered) { S.view = 'orders'; S.ocr = null; S.hand = false; S.picks = []; return; }
  next();
}
function next() { S.i++; if (S.i >= S.steps.length) { S.view = 'done'; log('Hoàn tất buổi khám.', 'o'); } else S.view = 'route'; }
function ticket(from) {
  S = { ...fresh(), large: S.large, speak: S.speak, wheel: S.wheel, reports: S.reports, sig: S.sig, loc: S.loc, log: S.log };
  S.started = true; S.loc = S.loc || from || 'intake'; S.view = 'route';
  log(`Quét phiếu ${CODE}, cần tới ${nm(cfg.place.exam)}.`); live.send({ k: 't', at: S.loc });
}
function confirmOrders() {
  if (!S.picks.length || S.ordered) return;
  S.off = false; S.news = null;
  if (!S.started) { const picks = S.picks, loc = S.loc || cfg.place.exam; ticket(); S.loc = loc; S.picks = picks; }
  const add = S.picks.map(k => ({ svc: k, label: orderLabel(k) }));
  S.steps.splice(S.i + 1, 0, ...add, { svc: 'exam', label: 'Bác sĩ đọc kết quả' }); S.ordered = true;
  log(`Thêm chỉ định: ${add.map(a => a.label.charAt(0).toLowerCase() + a.label.slice(1)).join(', ')}.`); S.picks = []; S.ocr = null; next();
}
// ch: {svc, to} dời dịch vụ sang phòng khác, hoặc {lane, off} đóng / mở một lối đi
function setCfg(ch, remote) {
  const was = way(); let text, short;
  if (ch.svc) {
    const old = cfg.place[ch.svc]; if (!SERVICES[ch.svc] || SERVICES[ch.svc].fixed || !ROOMS.includes(ch.to) || old === ch.to) return;
    cfg.place[ch.svc] = ch.to; text = `${SERVICES[ch.svc].label} chuyển từ ${low(PLACES[old].name)} sang ${low(PLACES[ch.to].name)}.`; short = `${SERVICES[ch.svc].map.split(',')[0]} đã dời sang ${nm(ch.to)}`;
  } else {
    if (!Object.hasOwn(CLOSABLE, ch.lane) || cfg.closed.includes(ch.lane) === !!ch.off) return;
    cfg.closed = ch.off ? [...cfg.closed, ch.lane] : cfg.closed.filter(x => x !== ch.lane); text = `${CLOSABLE[ch.lane]} ${ch.off ? 'tạm đóng' : 'mở lại'}.`; short = text.slice(0, -1);
  }
  cfg.last = ch; cfg.history.unshift({ at: new Date(), text }); log('Bệnh viện cập nhật: ' + text);
  if (S.goal && S.goal.svc === ch.svc) S.goal.place = ch.to;
  const now = way(); if (JSON.stringify(was && was.nodes) !== JSON.stringify(now && now.nodes)) S.news = short;
  if (S.view === 'arrived' && goal() && S.loc !== goal().place) S.view = 'route';
  if (!remote) live.send({ k: 'c', ...ch });
}

/* ---------- Đọc phiếu chỉ định ngay trên máy ---------- */
let worker = null, onProgress = null;
async function getWorker() {
  if (worker) return worker;
  const opts = { logger: m => onProgress && onProgress(m), cacheMethod: 'none' };
  if (window.LKOffline) {
    const x = window.LKOffline;
    worker = await Tesseract.createWorker('vie', 1,
      { ...opts, langPath:"./vendor", workerPath:x.worker, workerBlobURL:false, corePath:x.core });
  } else {
    const base = new URL('vendor/', location.href).href;
    worker = await Tesseract.createWorker('vie', 1, { ...opts, workerPath:base+'worker.min.js',
      corePath:base+'tesseract-core-lstm.wasm.js', langPath:base });
  }
  return worker;
}
async function readSlip(blob) {
  try { await recognizeSlip(blob); }
  catch { S.view = 'orders'; S.ocr = null; S.picks = []; S.hand = true; render(); }
}
async function recognizeSlip(blob) {
  const owner = S;
  const bmp = await createImageBitmap(blob);
  if (owner !== S || S.view !== 'orders') { bmp.close(); return; }
  const k = 1900 / Math.max(bmp.width, bmp.height), c = document.createElement('canvas');
  c.width = bmp.width * k; c.height = bmp.height * k; c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const me = S.ocr = { src: c.toDataURL('image/jpeg', .7), title: 'Đang đọc phiếu', p: .04, n: 0 }; S.view = 'orders'; S.picks = []; render();
  onProgress = m => { me.p = m.status === 'recognizing text' ? Math.max(me.p, .4 + me.n * .3 + m.progress * .3) : Math.max(me.p, .05 + (m.progress || 0) * .3); const b = $('#phone .prog i'); if (b) b.style.width = Math.round(me.p * 100) + '%'; };
  // đọc hai lượt: bố cục tự động, rồi chữ rời rạc để không sót dòng nằm trong bảng có kẻ khung
  const scanText = async () => { const w = await getWorker(); let t = '', clean = c; try { clean = cleanSlip(bmp); } catch (_) { } const read = async (img, psm) => { await w.setParameters({ tessedit_pageseg_mode: psm }); t += '\n' + (await w.recognize(img)).data.text; }; for (const psm of ['3', '11']) { await read(clean, psm); me.n++; } if (!readOrders(t).length) await read(c, '3'); return t; };
  let text = null;
  try { text = await Promise.race([scanText(), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 30000))]); } catch (_) { if (worker) { worker.terminate(); worker = null; } }
  bmp.close(); if (S.ocr !== me || S.view !== 'orders') return; // người dùng đã rời màn hình này
  const got = text == null ? [] : readOrders(text); if (got.length) S.picks = got;
  const letters = plain(text || '');
  const us = letters.includes('sieu am'), xr = /x ?quang|chup phoi|nguc thang/.test(letters);
  const imagingLabel = us === xr ? '' : us ? 'Siêu âm' : 'X-quang';
  S.ocr = { src: me.src, p: null, imagingLabel, title: got.length ? `Có ${got.length} mục. Đúng với phiếu?` : 'Hãy chọn theo phiếu' };
  render();
}

/* ---------- Tìm bằng chữ hoặc giọng nói ---------- */
const SR = !window.LKOffline && (window.SpeechRecognition || window.webkitSpeechRecognition);
const FIND = { exam: 'kham noi tim mach bac si cardiology doctor heart', ecg: 'do dien tim dien tam do ecg electrocardiogram', blood: 'lay mau xet nghiem mau thu mau blood test lab', imaging: 'sieu am x quang xquang chup phim ultrasound xray x ray scan imaging', pharmacy: 'nha thuoc lay thuoc nhan thuoc quay thuoc pharmacy medicine drugs', cashier: 'thu ngan dong tien vien phi thanh toan cashier payment pay bill', intake: 'tiep nhan dang ky lay so registration register reception', help: 'ho tro hoi giup cong tac xa hoi help desk support', gate: 'cong chinh ra ve cong ra main gate exit entrance' };
const SKIP = ['toi', 'muon', 'den', 'di', 'cho', 'phong', 'dau', 'can', 'nao', 'tim', 'duong', 'khu'];
function find(q) {
  const all = plain(q).split(' ').filter(w => w.length > 1), t = all.filter(w => !SKIP.includes(w) || (w === 'tim' && /dien tim|tim mach/.test(plain(q)))); if (!t.length) return [];
  const r = Object.keys(FIND).map(k => { const p = cfg.place[k] || k, hay = ` ${FIND[k]} ${plain(PLACES[p].name)} `; return { k, p, n: t.filter(x => hay.includes(' ' + x)).length }; }).filter(x => x.n).sort((a, b) => b.n - a.n);
  return r.filter(x => x.n === r[0].n).slice(0, 3);
}
const COMMON = ['exam', 'blood', 'imaging', 'ecg', 'pharmacy', 'cashier', 'gate'];
function findList(q) {
  const hit = plain(q).length > 1 ? find(q) : COMMON.map(k => ({ k, p: cfg.place[k] || k }));
  return hit.map(x => item('goto', x.k, stripe(x.p), SERVICES[x.k] ? SERVICES[x.k].label : PLACES[x.p].name, SERVICES[x.k] ? PLACES[x.p].name : '')).join('') || '<p class="distance">Chưa thấy phòng này</p>';
}
function showFind(q) { const el = $('#qr-list'); if (el) el.innerHTML = findList(q); }
function listen(b) {
  const r = new SR(); r.lang = L.on ? 'en-US' : 'vi-VN'; r.interimResults = true; b.classList.add('on');
  r.onresult = e => { const t = [...e.results].map(x => x[0].transcript).join(' '), q = $('#q'); if (q) { q.value = t; showFind(t); } };
  r.onend = r.onerror = () => b.classList.remove('on'); r.start();
}

/* ---------- Nối điện thoại với màn hình trình chiếu (ntfy.sh, trao đổi thông tin mô phỏng) ---------- */
function myId() { const n = (Math.random().toString(36).slice(2) + 'xxxxxx').slice(0, 6); if (!patient) return n; try { const o = localStorage.getItem('loi-kham-id'); if (/^[a-z0-9]{6}$/.test(o || '')) return o; localStorage.setItem('loi-kham-id', n); } catch (_) { } return n; }
const live = {
  room: null, role: null, es: null, peers: {}, me: myId(),
  join(room, role) {
    if (window.LKOffline) return; // Ngoại tuyến
    if (!/^[a-z0-9]{16}$/.test(room)) return; this.leave(); this.room = room; this.role = role;
    const es = this.es = new EventSource(`https://ntfy.sh/${room}/sse?since=${role === 'h' ? '10m' : '2h'}`);
    es.onmessage = e => { try { const m = JSON.parse(e.data); if (m.event === 'message') this.on(JSON.parse(m.message)); } catch (_) { } };
  },
  leave() { if (this.es) this.es.close(); this.es = null; this.room = null; },
  send(o) { if (this.room) fetch(`https://ntfy.sh/${this.room}`, { method: 'POST', body: JSON.stringify({ ...o, id: this.me }) }).catch(() => { }); },
  on(m) {
    if (!m || m.id === this.me || !/^[a-z0-9]{6}$/.test(m.id)) return;
    if (m.k === 'c') { setCfg(m.svc ? { svc: String(m.svc), to: String(m.to) } : { lane: String(m.lane), off: !!m.off }, true); render(); return; }
    if (this.role !== 'h' || !Object.hasOwn(PLACES, m.at)) return;
    const no = this.peers[m.id] ? this.peers[m.id].no : Object.keys(this.peers).length + 1; this.peers[m.id] = { no, at: m.at }; if (m.off) signal(m.at);
    log(`Điện thoại ${no} ${m.k === 'a' ? 'tới' : 'quét mã tại'} ${nm(m.at)}${m.off ? ', đi nhầm đường' : ''}.`, m.off ? 'x' : 'o'); render();
  }
};
const peersMap = () => Object.values(live.peers).map((p, i) => { const q = PLACES[p.at]; return `<g transform="translate(${q.x + 22 + (i % 3) * 9} ${q.y - 22 - (i % 4) * 7})"><circle r="13" fill="#3f9d62" stroke="#fff" stroke-width="3"/><text y="5" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">${p.no}</text></g>`; }).join('');

/* ---------- Trang đầu và thanh dưới sơ đồ ---------- */
let tryingSlip = false;
function start() {
  const c = (v, icon, t, s) => `<button type="button" class="choice" data-view="${v}"><span class="room-icon-box">${icon}</span><span><b>${t}</b><span>${s}</span></span>${I.next}</button>`;
  $('#v-dau').innerHTML = `<div class="welcome">
    <div class="hero-copy"><div class="overline">HƯỚNG DẪN KHÁM NGOẠI TRÚ</div>
    <h1>Biết bước tiếp theo.<br><span>Tìm đúng phòng.</span></h1>
    <p>Đi từ quầy tiếp nhận đến phòng khám, xem nơi cần đến trên phiếu và tìm lại đường khi lỡ rẽ nhầm.</p>
    <div class="entry-actions"><button type="button" class="btn yl" data-act="story">${I.play}Xem một buổi khám</button><button type="button" class="btn light" data-act="trial">${I.paper}Thử đọc phiếu</button></div>
    </div><div class="hero-art">${document.getElementById("hall").innerHTML}</div>
  </div>
  <div class="choices">${c('mo-phong', I.dir, 'Người bệnh', 'Tự đi thử đến phòng 205') }${c('benh-vien', I.hos, 'Bệnh viện', 'Dời phòng, đóng lối đi')}${c('ban-do-that', I.map, 'Khuôn viên', 'Thống Nhất và Chợ Rẫy')}${c('tieu-chuan', I.law, 'Tiêu chuẩn', 'Đối chiếu tiêu chí của Bộ Y tế')}</div>`;
}
const singleFloor = matchMedia('(max-width:860px)');
function drawLevel(floor) {
  const svg = $('#map');
  svg.setAttribute('viewBox',singleFloor.matches ? (floor===2?'674 14 510 300':'30 14 642 520'):'30 14 1152 518');
  $$('.level-switch button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.id===floor)));
}
singleFloor.addEventListener('change',()=>drawLevel(PLACES[S.loc]?.floor||1));
function simbar() {
  drawLevel(PLACES[S.loc]?.floor||1);
  const n = Object.keys(live.peers).length, on = story.i >= 0;
  const paper = !on && S.view==='orders' && (!!S.ocr || tryingSlip);
  const count = on ? story.i+1 : Math.min(S.i+1,S.steps.length);
  const total = on ? STORY.length : S.steps.length;
  const title = on ? STORY[story.i][0] : paper ? 'Đối chiếu với phiếu chỉ định' : S.view==='done' ? 'Đã hoàn thành buổi khám' : (S.view==='journey' ? (tryingSlip && S.ordered ? 'Lịch khám sau khi xác nhận' : 'Lịch khám của bạn') : S.off ? 'Đi tiếp từ vị trí vừa quét' : S.started && goal() ? 'Đến '+nm(goal().place) : 'Bắt đầu ở quầy tiếp nhận');
  const tag = on ? 'Tình huống '+count+' / '+total : paper ? 'Đọc phiếu trên thiết bị' : S.started ? 'Bước '+count+' / '+total : 'Tự trải nghiệm';
  $('#cap').innerHTML = `<div class="stage-title"><div class="overline">${tag}</div><span>${esc(title)}</span></div>`;
  $('#map').parentElement.hidden = paper;
  $('#slip-stage').hidden = !paper;
  if (paper) {
    $('#slip-stage').innerHTML = `<img alt="Phiếu dùng để đối chiếu" src="${S.ocr?.src || (window.LKOffline ? 'data:image/png;base64,'+LKOffline.slip : 'mau/phieu-chi-dinh.png')}">`;
  } else $('#slip-stage').replaceChildren();
  $('#meter').hidden = !on && !S.started;
  $('#meter').innerHTML = `<i style="width:${100*count/total}%"></i>`;
  $('#map-hint').textContent = on ? (story.i===10 ? 'Minh họa chọn tay. Mở “Thử đọc phiếu” ở trang đầu để chạy nhận dạng trên ảnh.' : singleFloor.matches ? 'Chọn Lùi hoặc Tiếp để xem từng bước.' : 'Dùng phím ← hoặc → để xem từng bước.') : paper ? 'Kiểm tra các mục trên điện thoại, sửa nếu cần rồi xác nhận để cập nhật lịch.' : S.view==='journey' && S.ordered ? 'Mở Chỉ đường để đi tiếp. Sau khi hoàn thành các chỉ định, bạn sẽ quay lại phòng khám.' : 'Bấm vào ô mã màu vàng trên sơ đồ để mô phỏng quét mã tại vị trí đó.';
  $('#simbar').innerHTML = (on ? `<button class="btn" type="button" data-act="storyprev" ${story.i===0?'disabled':''}>${I.prev}Lùi</button><button class="btn yl" type="button" data-act="storytoggle">${story.i === STORY.length - 1 ? I.redo + 'Xem lại' : story.on ? I.pause + 'Tạm dừng' : I.play + 'Chạy tiếp'}</button><button class="btn" type="button" data-act="storynext" ${story.i===STORY.length-1?'disabled':''}>Tiếp${I.next}</button><button class="btn close-story" type="button" data-act="storyend">${I.x}Thoát</button>`
    : `<button class="btn yl" type="button" data-act="story">${I.play}Chạy tự động</button><button class="btn" type="button" data-act="reset">${I.redo}Làm lại</button>`)
    + (live.room ? `<span class="btn" style="margin-left:auto;background:var(--success-bg);color:var(--success-ink)">${I.phone}${n ? n + ' điện thoại đang nối' : 'Chờ điện thoại quét mã'}</span>` : '');
  document.body.classList.toggle('playing',on);
}

/* ---------- Trang cho bệnh viện: mỗi mục một việc ---------- */
const HOS = [['phong', 'Dời phòng', I.swap], ['loi', 'Đóng lối đi', I.block], ['lac', 'Điểm hay lạc', I.heat], ['giup', 'Hỗ trợ người bệnh', I.staff], ['ma', 'In mã QR', I.qr]];
const FIX = { junction: 'Thêm mũi tên trên sàn', labC: 'Đặt biển “Đây là khu C”', liftB1: 'Ghi tên phòng tầng 2 cạnh nút bấm', lobby: 'Thêm người hướng dẫn giờ cao điểm' };
let hos = 'phong', law = 'chuan', proof = null;
const menu = (act, list, cur, label) => `<nav class="menu" aria-label="${label}">${list.map(([k, t, i]) => `<button type="button" data-act="${act}" data-id="${k}" aria-pressed="${cur === k}">${i}<span>${t}</span></button>`).join('')}</nav>`;
const sheet = (svg, label) => `<div class="card mapcard"><svg viewBox="30 14 1152 518" role="img" aria-label="${label}">${svg}</svg></div>`;
function recompute(before) {
  const t0 = performance.now(); let n = 0, ch = 0, all = 0;
  for (const a in PLACES) for (const b in PLACES) if (a !== b) { route(a, b, { blocked: cfg.closed }); n++; }
  const ms = performance.now() - t0;
  for (const q of QRS) for (const k in cfg.place) { all++; const x = route(q, before.place[k], { blocked: before.closed }), y = route(q, cfg.place[k], { blocked: cfg.closed }); if (JSON.stringify(x && x.nodes) !== JSON.stringify(y && y.nodes)) ch++; }
  proof = { n, ms, ch, all };
}
function hospital() {
  const l = cfg.last, to = l && l.svc ? cfg.place[l.svc] : l && l.lane === 'side' ? 'pharmacy' : cfg.place.exam, focus = route('gate', to, { blocked: cfg.closed });
  const changed = proof ? `<div class="facts"><div><b>${proof.ch} tuyến</b>có thay đổi</div><div><b>${proof.ms < 1 ? '<1' : Math.round(proof.ms)} ms</b>tính lại ${proof.n} lộ trình</div><div><b>0 mã QR</b>phải in lại</div></div>` : '';
  const undo = cfg.history.length ? `<button class="btn" type="button" data-act="cfgreset">${I.redo}Khôi phục ban đầu</button>` : '';
  const body = {
    phong: () => `<div class="two"><div class="card stack"><h2>Dời phòng</h2>${['exam', 'ecg', 'blood', 'imaging'].map(k => `<label class="pickrow"><span>${SERVICES[k].label}</span><select class="field" data-svc="${k}">${ROOMS.map(r => `<option value="${r}" ${cfg.place[k] === r ? 'selected' : ''}>${PLACES[r].name}</option>`).join('')}</select></label>`).join('')}${undo}</div><div class="stack">${sheet(baseMap() + wayMap(focus) + marks(focus, true), 'Sơ đồ sau khi cập nhật')}${changed}</div></div>`,
    loi: () => `<div class="two"><div class="card stack"><h2>Đóng lối đi</h2>${Object.entries(CLOSABLE).map(([k, t]) => `<label class="sw"><span>${t}</span><input type="checkbox" data-close="${k}" ${cfg.closed.includes(k) ? 'checked' : ''}></label>`).join('')}<p class="slate">Đường đi tự tránh lối đang đóng.</p>${undo}</div><div class="stack">${sheet(baseMap() + wayMap(focus) + marks(focus, true), 'Sơ đồ sau khi đóng lối')}${changed}</div></div>`,
    lac: () => { const H = heat(); return `<div class="two"><div class="card stack"><h2>Điểm hay lạc</h2>${QRS.slice().sort((a, b) => H[b] - H[a]).slice(0, 3).map(id => `<div class="item"><span class="dot">${H[id]}</span><span>${Nm(id)}<small>${FIX[id] || 'Kiểm tra lại biển tại đây'}</small></span></div>`).join('')}<button class="btn" type="button" data-act="csv">${I.paper}Tải nhật ký</button><p class="fine">Số mẫu, cộng thêm lượt thử trên trang này.</p></div>${sheet(baseMap() + heatMap(), 'Sơ đồ điểm hay lạc')}</div>`; },
    giup: () => { const g = goal(); return `<div class="two"><div class="card stack"><h2>Phiếu ${CODE}</h2>${S.started ? `<div class="item"><span class="dot">${I.lost}</span><span><small>Đang ở</small>${S.loc ? PLACES[S.loc].name : 'Chưa quét mã'}</span></div><div class="item now"><span class="dot">${I.door}</span><span><small>Cần tới</small>${g ? PLACES[g.place].name : 'Đã xong'}</span></div>` : '<p class="slate">Chưa có người bệnh nào đang đi. Mở mục Người bệnh để thử.</p>'}<p class="fine">Nhân viên không thấy chẩn đoán hay bệnh án.</p></div>
      <div class="card stack"><h2>Báo chỉ dẫn sai</h2>${S.reports.length ? S.reports.map(x => `<div class="item"><span class="dot">${I.warn}</span><span>${esc(x.text)}<small>${x.at ? Nm(x.at) : 'Chưa rõ vị trí'}, ${hm(x.t)}</small></span></div>`).join('') : '<p class="slate">Chưa có báo cáo nào.</p>'}</div></div>`; },
    ma: () => `<div class="stack"><div class="card row"><h2 style="margin-right:auto">${QRS.length} mã QR dán tại ngã rẽ</h2><button class="btn yl" type="button" data-act="posters">${I.paper}In mã QR</button><button class="btn" type="button" data-act="paper">In phiếu giấy</button></div><div class="posters">${posterList()}</div></div>`
  };
  $('#v-benh-vien').innerHTML = menu('hos', HOS, hos, 'Việc của bệnh viện') + body[hos]();
}
function standards() {
  const row = (n, a, b) => `<div class="std"><b>${n}</b><span>${a}</span><span>${b}</span></div>`;
  $('#v-tieu-chuan').innerHTML = menu('law', [['chuan', 'Tiêu chuẩn 1.1.1', I.law], ['gio', 'Ước tính thời gian', I.cal]], law, 'Tiêu chuẩn và lợi ích') + (law === 'chuan'
    ? `<div class="card stack"><h2>Chỉ dẫn trong bệnh viện</h2>${row(12, 'Sơ đồ tại điểm giao cắt, có vị trí người xem', 'QR bổ sung cho sơ đồ tại chỗ')}${row(16, 'Chỉ dẫn thông minh, có lộ trình', 'Đường tới phòng của bước tiếp theo')}${row(17, 'Thu thập, phân tích phản hồi', 'Ghi nhận lỗi trên máy')}${row(18, 'Cải tiến theo dữ liệu vận hành', 'Bản đồ điểm hay lạc (mô phỏng)')}<p class="fine">TCCS 01:2026/BYT, Quyết định 3757/QĐ-BYT ngày 1/12/2026. Yêu cầu ghi tóm tắt, nhóm tự đối chiếu.</p></div>`
    : `<div class="two"><div class="card stack"><h2>Số của bệnh viện</h2><label class="ask">Lượt khám mỗi ngày<input class="field" id="c1" type="number" min="0" max="20000" value="1000"></label><label class="ask">Người hỏi đường, trên 100<input class="field" id="c2" type="number" min="0" max="100" value="70"></label><label class="ask">Số giây mỗi lần chỉ<input class="field" id="c3" type="number" min="0" max="600" value="30"></label></div>
      <div class="card stack"><p class="num" id="c-out"></p><p class="distance" style="margin:0">để chỉ đường mỗi ngày</p><p class="fine">70 trên 100 lấy theo khảo sát 336 người tại Bhopal, Ấn Độ (69,6%). 1.000 lượt và 30 giây là giả định, cần đo lại khi thí điểm.</p></div></div>`);
  if (law !== 'chuan') calc();
}
function calc() { const v = id => Math.max(0, +$(id).value || 0); $('#c-out').textContent = (v('#c1') * Math.min(100, v('#c2')) / 100 * v('#c3') / 3600).toFixed(1).replace('.', ',') + ' giờ'; }

/* ---------- Khuôn viên thật ---------- */
const cam = { k: 0, a: 2, b: 3 };
function campusRoute(d, a, b) {
  const D = d.v.map(() => Infinity), prev = {}, seen = {}, adj = d.v.map(() => []); D[a] = 0;
  d.e.forEach(([x, y]) => { const w = Math.hypot(d.v[x][0] - d.v[y][0], d.v[x][1] - d.v[y][1]); adj[x].push([y, w]); adj[y].push([x, w]); });
  for (;;) { let u = -1; D.forEach((v, i) => { if (!seen[i] && v < Infinity && (u < 0 || v < D[u])) u = i; }); if (u < 0 || u === b) break; seen[u] = 1; adj[u].forEach(([v, w]) => { if (D[u] + w < D[v]) { D[v] = D[u] + w; prev[v] = u; } }); }
  if (D[b] === Infinity) return null;
  const path = [b]; while (path[0] !== a) path.unshift(prev[path[0]]);
  // bỏ các đoạn vụn dưới 3 m rồi gộp những đoạn gần như thẳng hàng
  const pts = path.map(i => d.v[i]), key = [pts[0]]; pts.slice(1).forEach((p, i) => { const q = key[key.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= 3 || i === pts.length - 2) key.push(p); });
  const legs = []; let h = null;
  for (let i = 1; i < key.length; i++) { const m = Math.hypot(key[i][0] - key[i - 1][0], key[i][1] - key[i - 1][1]), q = dir(key[i - 1], key[i]), t = h ? turnOf(h, q) : 'straight'; if (!legs.length || t !== 'straight') legs.push({ t, m }); else legs[legs.length - 1].m += m; h = q; }
  return { pts, m: Math.round(D[b]), legs };
}
// Khuôn viên cao hơn rộng thì xoay 90° cho vừa màn hình ngang; hướng Bắc ghi trên bản đồ
const turned = d => { const H = Math.max(...d.ring.map(p => p[1])); if (H <= Math.max(...d.ring.map(p => p[0]))) return d; const q = p => [H - p[1], p[0]]; return { ...d, ring: d.ring.map(q), v: d.v.map(q), bld: d.bld.map(b => ({ ...b, r: b.r.map(r => r.map(q)) })), z: d.z && d.z.map(r => r.map(q)), north: 90 }; };
const CHECK = { 'thong-nhat': 'Hai ô sọc là khu đang xây dựng trên ảnh vệ tinh ngày 15/3/2026.', 'cho-ray': 'So với ảnh vệ tinh ngày 15/3/2026, còn thiếu ít nhất hai khối nhà ở góc đông bắc.' };
function campus() {
  const d = turned(CAMPUS[cam.k]), A = d.poi[cam.a], B = d.poi[cam.b], r = A.i !== B.i ? campusRoute(d, A.i, B.i) : null;
  const W = Math.max(...d.ring.map(p => p[0])), H = Math.max(...d.ring.map(p => p[1])), ln = q => 'M' + q.map(p => p.join(' ')).join('L'), poly = q => ln(q) + 'Z';
  const qrs = [...new Set([...d.qr, ...d.poi.map(p => p.i)])], f = H / 42, mid = q => [q.reduce((s, p) => s + p[0], 0) / q.length, q.reduce((s, p) => s + p[1], 0) / q.length];
  const opt = s => d.poi.map((p, i) => `<option value="${i}" ${i === s ? 'selected' : ''}>${p.n}</option>`).join(''), T = { straight: 'Đi thẳng', left: 'Rẽ trái', right: 'Rẽ phải', back: 'Quay lại' };
  const road = (c, w) => `<path d="${d.e.map(([a, b]) => ln([d.v[a], d.v[b]])).join('')}" stroke="${c}" stroke-width="${f * w}" stroke-linecap="round" fill="none"/>`;
  const label = (c, t, o = [0, .3]) => `<text x="${c[0] + f * o[0]}" y="${c[1] + f * o[1]}" font-size="${f * 1.25}" font-weight="700" fill="#1d2351" stroke="#fff" stroke-width="${f * .35}" paint-order="stroke" text-anchor="middle">${t}</text>`;
  const pin = (p, c, ink, t) => `<g transform="translate(${d.v[p.i].join(' ')}) scale(${f / 14})"><path d="M0 0C-6-14-20-22-20-38a20 20 0 1 1 40 0C20-22 6-14 0 0z" fill="${c}" stroke="#fff" stroke-width="3"/><text y="-32" text-anchor="middle" font-size="16" font-weight="700" fill="${ink}">${t}</text></g>`;
  const compass = `<g transform="translate(${W - f * 2} ${d.north ? f * 2 : H - f * 3}) scale(${f / 15})"><g transform="rotate(${d.north || 0})"><path d="M0-24L10 14 0 7-10 14z" fill="#1d2351"/></g><text x="${d.north ? 0 : 16}" y="${d.north ? 34 : 6}" text-anchor="${d.north ? 'middle' : 'start'}" font-size="18" font-weight="700" fill="#1d2351">Bắc</text></g>`;
  const pad = f * 3, svg = `<svg viewBox="${-pad} ${-pad} ${W + 2 * pad} ${H + 2 * pad}" style="max-height:calc(100vh - 300px);min-height:400px" role="img" aria-label="Khuôn viên ${d.name}"><defs><pattern id="xd" width="${f}" height="${f}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${f}" height="${f}" fill="#fff"/><rect width="${f * .5}" height="${f}" fill="#ffe600"/></pattern></defs><rect x="${-pad}" y="${-pad}" width="${W + 2 * pad}" height="${H + 2 * pad}" fill="#f7f7fb"/><path d="${poly(d.ring)}" fill="#eceef6"/>${(d.z || []).map(z => `<path d="${poly(z)}" fill="url(#xd)" stroke="#1d2351" stroke-width="${f * .14}" stroke-dasharray="${f * .5} ${f * .3}"/>`).join('')}${d.bld.map(b => `<path d="${b.r.map(poly).join('')}" fill-rule="evenodd" fill="#c3c7de" stroke="#8d92b8" stroke-width="${f * .1}"/>`).join('')}${road('#c9cbdb', 1.3)}${road('#fff', 1)}${r ? `<path d="${ln(r.pts)}" fill="none" stroke="#1d2351" stroke-width="${f * 1.1}" stroke-linecap="round" stroke-linejoin="round"/><path d="${ln(r.pts)}" fill="none" stroke="#ffe600" stroke-width="${f * .5}" stroke-linecap="round" stroke-dasharray=".01 ${f * 1.2}"/>` : ''}${qrs.map(i => `<rect x="${d.v[i][0] - f * .62}" y="${d.v[i][1] - f * .62}" width="${f * 1.24}" height="${f * 1.24}" rx="${f * .36}" fill="#ffe600" stroke="#1d2351" stroke-width="${f * .14}"/>`).join('')}${d.bld.filter(b => b.n && [A, B].every(p => Math.hypot(d.v[p.i][0] - mid(b.r[0])[0], d.v[p.i][1] - mid(b.r[0])[1]) > f * 5)).map(b => label(mid(b.r[0]), b.n, b.o)).join('')}${d.z ? label(mid(d.z[0]), 'Đang xây dựng') : ''}${compass}${pin(A, '#1d2351', '#fff', 'Từ')}${pin(B, '#ffe600', '#222', 'Tới')}</svg>`;
  $('#v-ban-do-that').innerHTML = menu('campus', CAMPUS.map((c, i) => [String(i), c.name.replace('Bệnh viện ', ''), I.hos]), String(cam.k), 'Chọn bệnh viện') + `<div class="two"><div class="card stack"><h2>${d.name}</h2><p class="scope">Sơ đồ minh họa ngoài trời. Bệnh viện chưa xác nhận. Không dùng để đi khám.</p><label class="pickrow"><span>Từ</span><select class="field" id="ca">${opt(cam.a)}</select></label><label class="pickrow"><span>Tới</span><select class="field" id="cb">${opt(cam.b)}</select></label>
  ${r ? `<div><p class="num">${r.m} m</p><p class="distance" style="margin:0">${mins(r.m / SPEED).replace('khoảng', 'Khoảng')} đi bộ</p></div><details><summary>Xem từng chặng ${I.next}</summary><ol class="list" style="margin-top:4px">${r.legs.map(l => `<li class="item"><span class="dot">${mark(l.t)}</span><span>${T[l.t]}</span><span class="d">${Math.max(5, Math.round(l.m / 5) * 5)} m</span></li>`).join('')}</ol></details>` : '<p class="slate">Chọn hai nơi khác nhau.</p>'}</div>
  <div class="stack"><div class="card mapcard">${svg}</div><div class="facts"><div><b>${d.bld.length}</b>khối nhà</div><div><b>${(d.m / 1000).toFixed(2).replace('.', ',')} km</b>lối đi nội viện</div><div><b>${qrs.length}</b>chỗ dán mã QR</div></div><p class="fine">© OpenStreetMap contributors, lấy ngày 16/12/2026. ${CHECK[d.id]} Bệnh viện chưa xác nhận, không dùng để đi thật.</p></div></div>`;
}

/* ---------- Hộp thoại ---------- */
function dialog(title, html, canPrint) { const d = $('#dlg'); $('.dh b', d).textContent = title; $('.db', d).innerHTML = html; $('[data-act=print]', d).hidden = !canPrint; if (!d.open) d.showModal(); d.scrollTop = 0; }
function paper() {
  const st = S.started ? S.steps.slice(Math.min(S.i, S.steps.length - 1)) : S.steps.slice(1); let from = S.loc || 'intake';
  const li = st.map((s, k) => {
    const to = cfg.place[s.svc], r = route(from, to, { heading: k === 0 ? S.heading : null, wheel: S.wheel, blocked: cfg.closed }); from = to;
    return `<li style="--z:${ZONE[PLACES[to].zone]}"><b>${k + 1}. ${PLACES[to].name}</b>, ${s.label}<p>${r ? (r.legs.length ? r.legs.map(l => l.text).join(' ') : 'Ở ngay phòng này.') : 'Nhờ nhân viên đưa đi.'}</p></li>`;
  }).join('');
  dialog(`Phiếu hành trình ${CODE}`, `<div class="paper"><ol>${li}</ol><p class="fine">Không chắc đường, đưa phiếu này cho bảo vệ hoặc quầy hỗ trợ ở Sảnh A.</p></div>`, true);
}
const posterList = () => QRS.map(id => `<article class="poster" style="--z:${ZONE[PLACES[id].zone]}"><header><small>Bạn đang ở</small><b>${PLACES[id].name}</b></header>${qrSVG(qrLink(id))}<p>Quét để biết đường đi tiếp</p></article>`).join('');
const posters = () => dialog(`${QRS.length} mã QR dán tại ngã rẽ`, `<div class="posters">${posterList()}</div>`, true);
function join() {
    if (window.LKOffline) return; // Ngoại tuyến
  if (!live.room) live.join([...crypto.getRandomValues(new Uint8Array(16))].map(x => (x % 36).toString(36)).join(''), 'h');
  dialog('Mở trên điện thoại', `<div class="join">${qrSVG(qrLink('gate', live.room) + (L.on ? '&lang=en' : ''))}<div class="stack"><h2 class="turn-heading">Quét bằng camera</h2><p class="distance" style="margin:0">Điện thoại của bạn hiện thành chấm xanh trên sơ đồ.</p><p class="fine">Trao đổi mã phiên, vị trí và thao tác mô phỏng qua ntfy.sh.</p></div></div>`); if (view !== 'mo-phong') go('mo-phong', true); else simbar();
}

/* ---------- Kịch bản chạy tự động ---------- */
const STORY = [
  ['Vừa lấy phiếu ở quầy tiếp nhận', () => { S = fresh(); S.loc = 'intake'; }],
  ['Phiếu khám mẫu ghi phòng 205', () => ticket()],
  ['Mỗi lần chỉ một chặng', () => scan('lobby')],
  ['Tới ngã ba, rẽ trái', () => scan('junction')],
  ['Đi nhầm sang khu C', () => scan('labC')],
  ['Chỉ lại từ đúng chỗ đang đứng', () => scan('junction')],
  ['Tới thang máy', () => scan('liftB1')],
  ['Lên tầng 2', () => scan('liftB2')],
  ['Vào hành lang B2', () => scan('hallB2')],
  ['Tới đúng phòng 205', () => arrive()],
  ['Chọn theo phiếu mẫu bằng tay', () => { finish(); S.hand = true; S.picks = ['blood', 'imaging']; }],
  ['Lịch khám có thêm ba bước', () => { confirmOrders(); S.view = 'journey'; }],
  ['Đường tới phòng lấy máu C2', () => { S.view = 'route'; }],
  ['Lấy máu xong', () => { ['hallB2', 'liftB2', 'liftB1', 'junction', 'labC'].forEach(scan); arrive(); }],
  ['Bệnh viện dời siêu âm từ C1 lên 203', () => { finish(); setCfg({ svc: 'imaging', to: 'r203' }); }],
  ['Đường đi đổi theo, không in lại mã', () => { scan('labC'); scan('junction'); }],
  ['Siêu âm xong, quay lại phòng 205', () => { scan('liftB1'); scan('liftB2'); arrive(); finish(); }],
  ['Thanh toán, nhận thuốc, ra về', () => { for (let k = 0; k < 3; k++) { arrive(); finish(); } }]
];
const story = { i: -1, timer: null, on: false, speed: Math.max(800, +(params.get('tocdo') || 3400)) };
function storyGo(i) {
  clearTimeout(story.timer); i = Math.max(0, Math.min(STORY.length - 1, i));
  if (i <= story.i) { cfgReset(true); story.i = -1; }
  for (let k = story.i + 1; k <= i; k++) STORY[k][1]();
  story.i = i; if (i === STORY.length - 1) story.on = false;
  render(); if (story.on) story.timer = setTimeout(() => storyGo(story.i + 1), story.speed);
}
function storyEnd() { clearTimeout(story.timer); story.on = false; story.i = -1; }
function cfgReset(quiet) {
  for (const k in SERVICES) { if (cfg.place[k] !== SERVICES[k].place) { cfg.place[k] = SERVICES[k].place; if (!quiet) live.send({ k: 'c', svc: k, to: SERVICES[k].place }); } }
  cfg.closed.forEach(lane => { if (!quiet) live.send({ k: 'c', lane, off: false }); }); cfg.closed = []; cfg.history = []; cfg.last = null; proof = null; S.news = null;
}

/* ---------- Vẽ và điều phối ---------- */
let view = 'dau';
const VIEWS = { dau: start, 'mo-phong': () => { const r = S.view === 'done' ? null : way(); $('#map').innerHTML = baseMap() + wayMap(r) + marks(r) + you(S.loc) + peersMap(); simbar(); }, 'benh-vien': hospital, 'ban-do-that': campus, 'tieu-chuan': standards };
function render() {
  const ph = $('#phone'), g = goal(), key = [S.view, S.loc, S.i, S.off, S.hand, g && g.place].join(), same = ph.dataset.k === key, y = same && $('.screen', ph) ? $('.screen', ph).scrollTop : 0, q = same && $('#q') ? $('#q').value : '';
  ph.classList.toggle('lg', S.large); ph.classList.toggle('fresh', !same); ph.innerHTML = (V[S.view] || V.home)(); ph.dataset.k = key; $('.screen', ph).scrollTop = y; if (q && $('#q')) { $('#q').value = q; showFind(q); }
  if (patient) save(); else VIEWS[view]();
  say();
}
function go(v, push) {
  if (!VIEWS[v]) v = 'dau';
  $('.menu-toggle').setAttribute('aria-expanded','false');
  if (v !== 'mo-phong' && tryingSlip) { tryingSlip = false; ACT.reset(); }
  if (v !== 'mo-phong' && story.i >= 0) { storyEnd(); if(v==='dau') ACT.reset(); }
  view = v; document.body.className = 'body-' + v; $$('.view').forEach(e => { e.hidden = e.id !== 'v-' + v; }); $$('.nav button').forEach(b => b.dataset.view === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (push) history.replaceState(null, '', location.pathname + location.search + '#' + v); render(); scrollTo(0, 0);
}
const KEY = 'loi-kham-4', SEEN = 'loi-kham-da-xem';
function save() { try { const { ocr, log: _, ...k } = S; localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), S: k, p: live.room })); } catch (_) { } }
function restore() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY)); if (!d || Date.now() - d.at > 12 * 36e5 || !Array.isArray(d.S.steps)) return null;
    const s = { ...fresh(), ...d.S, log: [], ocr: null }; if (!V[s.view] || (s.loc && !PLACES[s.loc]) || s.steps.some(x => !SERVICES[x.svc])) return null; S = s; return d;
  } catch (_) { return null; }
}

// Trả về false: không cần vẽ lại
const ACT = {
  maplevel: d => { drawLevel(+d.id); return false; },
  zoomslip: () => {
    if (S.ocr?.src) dialog('Phiếu chỉ định', '<img style="display:block;max-width:100%;margin:auto" alt="Ảnh phiếu chỉ định" src="'+S.ocr.src+'">',false);
    return false;
  },
  togglemenu: () => {
    const b = $('.menu-toggle'); b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded')!=='true')); return false;
  },
  trial: () => {
    storyEnd(); tryingSlip = true;
    S = { ...fresh(), large: S.large, speak: S.speak, wheel: S.wheel };
    ticket(cfg.place.exam); ACT.orders(); go('mo-phong',true); ACT.sample(); return false;
  },
  scan: d => scan(d.id), arrive, finish, ticket: () => ticket(), confirm: () => {
    const showList = tryingSlip; tryingSlip = false; confirmOrders();
    if (showList && S.ordered) { S.view = 'journey'; tryingSlip = true; }
  },
  start: () => { S.first = false; try { localStorage.setItem(SEEN, '1'); } catch (_) { } ACT.back(); },
  nav: d => { S.first = false; if (d.id === 'home') return ACT.back(); if (d.id === 'orders') return ACT.orders(); S.view = d.id; S.fl = 0; },
  orders: () => { S.view = 'orders'; S.ocr = null; S.hand = false; S.picks = []; }, hand: () => { S.hand = true; S.picks = []; },
  noorder: () => { S.ordered = true; next(); },
  pick: d => { S.picks = ['ecg', 'blood', 'imaging'].filter(k => S.picks.includes(k) !== (k === d.id)); },
  floor: d => { S.fl = +d.id; }, liveinfo: () => { S.view = 'info'; },
  back: () => { const g = goal(); S.view = g ? (S.loc === g.place ? 'arrived' : 'route') : S.started ? 'done' : 'home'; },
  wheel: () => { S.wheel = !S.wheel; },
  staff: () => { S.view = 'staff'; signal(S.loc); log('Người bệnh xem mã hỗ trợ.', 'x'); },
  report: d => { S.reports.unshift({ text: d.id, at: S.loc, t: S.t }); signal(S.loc); log('Báo chỉ dẫn sai: ' + d.id.charAt(0).toLowerCase() + d.id.slice(1) + '.', 'x'); S.view = 'thanks'; },
  goto: d => { S.off = false; S.news = null; const p = cfg.place[d.id] || d.id; S.goal = { svc: d.id, place: p, label: SERVICES[d.id] ? SERVICES[d.id].label : 'Nơi bạn cần tới' }; S.view = S.loc === p ? 'arrived' : 'route'; },
  lang: () => { L.set(!L.on); }, large: () => { S.large = !S.large; }, speak: () => { S.speak = !S.speak; if (!S.speak && window.speechSynthesis) speechSynthesis.cancel(); },
  reset: () => { tryingSlip = false; if (!patient) storyEnd(); cfgReset(patient); const loc = patient ? S.loc : null; S = { ...fresh(), loc, large: S.large, speak: S.speak }; },
  hos: d => { hos = d.id; }, law: d => { law = d.id; }, campus: d => { cam.k = +d.id; cam.a = 2; cam.b = cam.k ? 4 : 3; }, liveoff: () => { live.leave(); ACT.back(); }, cfgreset: () => cfgReset(),
  story: () => { tryingSlip = false; if (view !== 'mo-phong') go('mo-phong', true); story.i = -1; story.on = true; cfgReset(true); storyGo(0); return false; },
  storynext: () => { storyGo(Math.min(story.i + 1, STORY.length - 1)); return false; }, storyprev: () => { story.on = false; storyGo(story.i - 1); return false; },
  storytoggle: () => { if (story.i >= STORY.length - 1) return ACT.story(); story.on = !story.on; if (story.on) storyGo(story.i + 1); else { clearTimeout(story.timer); simbar(); } return false; }, storyend: () => { storyEnd(); ACT.reset(); go('dau',true); return false; },
  sample: () => { const owner = S; (window.LKOffline ? Promise.resolve(new Blob([LKOffline.bytes(LKOffline.slip)], {type:'image/png'})) : fetch('mau/phieu-chi-dinh.png').then(r => r.blob())).then(blob => { if(S===owner && S.view==='orders') readSlip(blob); }, () => { if(S===owner && S.view==='orders') { S.hand = true; render(); } }); return false; }, mic: (_, b) => { listen(b); return false; },
  paper: () => { paper(); return false; }, posters: () => { posters(); return false; }, join: () => { join(); return false; }, close: () => { $('#dlg').close(); return false; },
  print: () => { document.body.classList.add('pr'); window.print(); document.body.classList.remove('pr'); return false; },
  csv: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿Giờ mô phỏng,Sự kiện\n' + S.log.slice().reverse().map(x => `${hm(x.t)},"${x.text.replace(/"/g, '""')}"`).join('\n')], { type: 'text/csv' })); a.download = 'nhat-ky-mo-phong.csv'; a.click(); return false; }
};
document.addEventListener('click', e => {
  const n = e.target.closest('[data-view]'); if (n) return go(n.dataset.view, true);
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  if (story.i >= 0 && (b.closest('#phone') || b.closest('#map'))) {
    if (['speak','large','lang'].includes(b.dataset.act)) { story.on=false; clearTimeout(story.timer); }
    else storyEnd();
  }
  if (b.dataset.act==='nav' && S.view==='orders') { tryingSlip = false; S.ocr = null; }
  if (ACT[b.dataset.act](b.dataset, b) !== false) render();
});
document.addEventListener('input', e => { if (e.target.id === 'q') showFind(e.target.value); if (/^c[123]$/.test(e.target.id)) calc(); });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'cam' && t.files[0]) return readSlip(t.files[0]);
  if (t.id === 'ca' || t.id === 'cb') { cam[t.id === 'ca' ? 'a' : 'b'] = +t.value; return campus(); }
  if (t.dataset.svc || t.dataset.close) { const b = { place: { ...cfg.place }, closed: cfg.closed.slice() }, n = cfg.history.length; setCfg(t.dataset.svc ? { svc: t.dataset.svc, to: t.value } : { lane: t.dataset.close, off: t.checked }); if (cfg.history.length > n) recompute(b); render(); }
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.qm')) { e.preventDefault(); scan(e.target.dataset.id); return render(); }
  if (patient || story.i < 0 || /INPUT|SELECT/.test(e.target.tagName) || $('#dlg').open) return;
  if (e.key === 'ArrowRight') { clearTimeout(story.timer); story.on = false; ACT.storynext(); } else if (e.key === 'ArrowLeft') ACT.storyprev();
});
addEventListener('hashchange', () => { if (!patient) go(location.hash.slice(1)); else if (location.search) location.href = './' + location.hash; else location.reload(); });

/* ---------- Khởi động ---------- */
if (window.LKOffline) document.querySelector('.top [data-act="join"]').hidden = true;
if (patient) {
  document.body.className = 'pt'; $('#v-mo-phong').hidden = false;
  const d = restore(), p = params.get('p'), room = p === '1' ? STAGE : p || (d && d.p); if (room && !window.LKOffline) live.join(room, 'p');
  const at = params.get('tai');
  if (at && PLACES[at] && PLACES[at].qr) { scan(at); const u = new URL(location); u.searchParams.delete('tai'); u.searchParams.set('nb', '1'); history.replaceState(null, '', u); }
  let seen = null; try { seen = localStorage.getItem(SEEN); } catch (_) { }
  if (!seen && !goal()) { S.first = true; S.view = 'guide'; }
  render();
} else {
  const old = location.hash === '#tuyen-thi-diem'; // đường dẫn cũ trong hồ sơ
  if (!window.LKOffline && params.get('p') === '1') live.join(STAGE, 'h');
  if (old) ticket();
  go(old || (live.room && !location.hash) ? 'mo-phong' : location.hash.slice(1));
  if (params.has('chay')) ACT.story();
}
window.__lk = { get S() { return S; }, cfg, live, STORY, story, storyGo, scan, setCfg, render, go, find, act: (a, d) => { if (ACT[a](d || {}) !== false) render(); }, V };
})();
