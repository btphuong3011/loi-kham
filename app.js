(() => {
'use strict';
const { PLACES, SERVICES, ROOMS, CLOSABLE, route, turnOf, dir, plain, readOrders, SPEED } = LK;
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
  view: 'home', loc: null, t: 7 * 3600 + 30 * 60, i: 1, off: false, goal: null, news: null, picks: [], ocr: null,
  steps: [{ svc: 'intake', label: 'Tiếp nhận' }, { svc: 'exam', label: 'Khám Nội tim mạch' }, { svc: 'cashier', label: 'Thanh toán' }, { svc: 'pharmacy', label: 'Nhận thuốc BHYT' }],
  started: false, ordered: false, log: [], sig: {}, reports: [], large: false, speak: false, wheel: false
});
let S = fresh();
const patient = params.has('tai') || params.has('nb') || (innerWidth < 760 && !location.hash);
const step = () => S.steps[S.i];
const goal = () => S.goal || (S.started && step() ? { place: cfg.place[step().svc], label: step().label } : null);
const way = () => { const g = goal(); return g && S.loc ? route(S.loc, g.place, { wheel: S.wheel, blocked: cfg.closed }) : null; };
const hm = t => `${String(Math.floor(t / 3600)).padStart(2, '0')}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}`;
const mins = s => s < 45 ? 'chưa tới 1 phút' : `khoảng ${Math.max(1, Math.round(s / 60))} phút`;
const fl = p => PLACES[p].floor === 1 ? 'Tầng trệt' : 'Tầng 2';
const low = s => /^(Phòng|Quầy|Lối|Ngã|Thang|Hành|Cổng|Sảnh)/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
const log = (text, kind = '') => { S.log.unshift({ t: S.t, text, kind }); };
const signal = id => { if (id) S.sig[id] = (S.sig[id] || 0) + 1; };

/* ---------- Hình vẽ ---------- */
const ICON = {
  straight: '<path d="M22 37V9M11 19L22 8l11 11"/>',
  left: '<path d="M32 37V23a6 6 0 0 0-6-6H9M18 7L8 17l10 10"/>',
  right: '<path d="M12 37V23a6 6 0 0 1 6-6h17M26 7l10 10-10 10"/>',
  back: '<path d="M13 37V17a8 8 0 0 1 16 0v14M20 23l9 9 9-9"/>',
  lift: '<rect x="9" y="6" width="26" height="32" rx="3"/><path d="M16 19l6-6 6 6M16 26l6 6 6-6"/>',
  stairs: '<path d="M6 36h9v-8h8v-8h8v-8h8"/>'
};
const icon = t => `<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[t] || ICON.straight}</svg>`;
const LOGO = '<svg viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" rx="11" fill="#1c4f7a"/><path d="M12 32V20l10-8 10 8v12" fill="none" stroke="#fff" stroke-width="3.4" stroke-linejoin="round"/><circle cx="22" cy="21" r="3" fill="#f2b632"/></svg>';
const QRD = 'M6 6h5v5H6zM15 6h5v5h-5zM6 15h5v5H6zM15 15h2v2h-2zM18 18h2v2h-2z';
const QRI = `<svg class="qr" viewBox="0 0 26 26" aria-hidden="true"><rect width="26" height="26" rx="6" fill="#f2b632"/><path d="${QRD}" fill="#2b2100"/></svg>`;
const TICKI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l5 5L19 7"/></svg>';
const MICI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
function qrSVG(text) {
  const q = qrcode(0, 'M'); q.addData(text); q.make();
  const n = q.getModuleCount(); let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + 3} ${r + 3}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n + 6} ${n + 6}" shape-rendering="crispEdges" role="img" aria-label="Mã QR"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#0b2239"/></svg>`;
}
const qrLink = (place, room) => `${SITE}?tai=${place}${room ? '&p=' + (room === STAGE ? '1' : room) : ''}`;

// Nhãn mã QR trên bản đồ: chữ, lệch x, lệch y, căn lề
const QLAB = {
  gate: ['Cổng chính', 24, 5, 'start'], lobby: ['Giữa sảnh', -24, 36, 'end'], cashier: ['Thu ngân 5–8', 0, 38, 'middle'], junction: ['Ngã ba hành lang', 0, -24, 'middle'],
  liftB1: ['Thang máy', 0, 40, 'middle'], labC: ['Lối vào khu C', 24, 38, 'start'], pharmD: ['Lối vào khu D', 10, 38, 'middle'], liftB2: ['Thang máy', 0, 38, 'middle'], hallB2: ['Hành lang B2', 0, 38, 'middle']
};
const two = s => { const w = s.split(' '); if (w.length < 3) return [s]; const c = Math.ceil(w.length / 2); return [w.slice(0, c).join(' '), w.slice(c).join(' ')]; };
function baseMap() {
  const box = (x, y, w, h, z, t, tx, ty) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${ZONE[z]}16" stroke="${ZONE[z]}" stroke-opacity=".45" stroke-width="1.5"/><text x="${tx}" y="${ty}" font-size="17" font-weight="800" fill="${ZONE[z]}">${t}</text>`;
  const cross = (x, y) => `<g transform="translate(${x} ${y})"><circle r="13" fill="#b5470f" stroke="#fff" stroke-width="2"/><path d="M-5-5l10 10M5-5L-5 5" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`;
  const desk = (x, y, w, t, z) => `<rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="30" rx="7" fill="${z}"/><text x="${x}" y="${y + 5}" font-size="14.5" font-weight="700" fill="#fff" text-anchor="middle">${t}</text>`;
  let s = `<rect width="1180" height="530" fill="#eef3f7"/>
  <rect x="40" y="24" width="622" height="500" rx="16" fill="#fff" stroke="#cbd8e2" stroke-width="2"/><rect x="684" y="24" width="490" height="268" rx="16" fill="#fff" stroke="#cbd8e2" stroke-width="2"/>
  <text x="56" y="51" font-size="17" font-weight="800" fill="#0b2239">Tầng trệt</text><text x="700" y="51" font-size="17" font-weight="800" fill="#0b2239">Tầng 2, khu B</text>
  ${box(56, 168, 150, 106, 'B', 'Khu B', 66, 189)}${box(404, 64, 244, 192, 'C', 'Khu C', 586, 247)}${box(100, 330, 368, 158, 'A', 'Sảnh A', 112, 478)}${box(492, 298, 156, 190, 'D', 'Khu D', 586, 478)}${box(694, 64, 470, 214, 'B', '', 0, 0)}
  <g stroke="#e0e8ee" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M130 215H600M300 215V505M165 410H590V360M235 410V365M735 215H1125M462 215V165M566 215V165M810 215V165M910 215V165M1010 215V165M1110 215V165"/><path d="M420 215V275H540V410" stroke-width="20"/></g>
  <g stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"><path d="M290 228H148" stroke="${ZONE.B}"/><path d="M314 228H402" stroke="${ZONE.C}"/><path d="M432 423H520" stroke="${ZONE.D}"/></g>
  <path d="M472 398v24M480 398v24M488 398v24" stroke="#8fa1b0" stroke-width="2.5"/>`;
  for (const id of ROOMS) {
    const p = PLACES[id], sv = Object.keys(cfg.place).filter(k => cfg.place[k] === id), z = ZONE[p.zone];
    const lines = sv.length ? (sv.length > 1 ? sv.map(k => SERVICES[k].map) : two(SERVICES[sv[0]].map)) : ['Trống'];
    const y0 = lines.length === 1 ? 141 : lines.length === 2 ? 132 : 125;
    s += `<rect x="${p.x - 46}" y="72" width="92" height="94" rx="8" fill="#fff" stroke="${z}" stroke-width="2"/><path d="M${p.x - 46} 102V80a8 8 0 0 1 8-8h76a8 8 0 0 1 8 8v22z" fill="${z}"/><text x="${p.x}" y="94" font-size="19" font-weight="800" fill="#fff" text-anchor="middle">${p.short}</text>${lines.slice(0, 3).map((l, i) => `<text x="${p.x}" y="${y0 + i * 17}" font-size="${l.length > 11 ? 11.5 : 14.5}" font-weight="600" fill="${sv.length ? '#0f2133' : '#8fa1b0'}" text-anchor="middle">${l}</text>`).join('')}<path d="M${p.x - 12} 166h24" stroke="#e0e8ee" stroke-width="5"/>`;
  }
  s += desk(160, 378, 96, 'Tiếp nhận', ZONE.A) + desk(240, 347, 108, 'Quầy hỗ trợ', '#b5470f') + desk(590, 336, 104, 'Quầy thuốc', ZONE.D);
  if (cfg.closed.includes('lift')) s += cross(160, 190) + cross(765, 190);
  if (cfg.closed.includes('side')) s += cross(480, 380);
  return s;
}
const marks = () => QRS.map(id => {
  const p = PLACES[id], [t, dx, dy, a] = QLAB[id];
  return `<g class="qm" data-act="scan" data-id="${id}" role="button" tabindex="0" aria-label="Quét mã tại ${p.name}"><circle cx="${p.x}" cy="${p.y}" r="24" fill="transparent"/><rect class="qb" x="${p.x - 14}" y="${p.y - 14}" width="28" height="28" rx="7" fill="#f2b632" stroke="#fff" stroke-width="2"/><path transform="translate(${p.x - 13} ${p.y - 13})" d="${QRD}" fill="#2b2100"/><text x="${p.x + dx}" y="${p.y + dy}" text-anchor="${a}" font-size="15" font-weight="700" fill="#0f2133" stroke="#fff" stroke-width="4" paint-order="stroke">${t}</text></g>`;
}).join('');
function wayMap(r) {
  if (!r || !r.legs.length) return '';
  let s = '';
  r.legs.slice().reverse().forEach(l => {
    if (l.lift || l.stairs) return;
    const d = 'M' + l.pts.map((p, i) => PLACES[i ? l.to : l.from].room && p[1] === 125 ? [p[0], i ? 214 : 187] : p).map(p => p.join(' ')).join('L'), act = l === r.legs[0];
    s += `<path d="${d}" fill="none" stroke="#1c4f7a" stroke-width="${act ? 11 : 8}" stroke-linecap="round" stroke-linejoin="round" opacity="${act ? 1 : .45}"/>`;
    if (act) s += `<path class="flow" d="${d}" fill="none" stroke="#f2b632" stroke-width="5" stroke-linecap="round"/>`;
  });
  const g = PLACES[r.to];
  return s + `<g transform="translate(${g.x} ${g.y + (g.room ? 92 : 0)})"><path d="M0 0C-5-12-17-19-17-32a17 17 0 1 1 34 0C17-19 5-12 0 0z" fill="#f2b632" stroke="#0b2239" stroke-width="2.5"/><circle cy="-32" r="6.5" fill="#0b2239"/></g>`;
}
const you = id => { if (!id) return ''; const p = PLACES[id], y = p.room ? p.y + 62 : p.y; return `<circle class="pulse" cx="${p.x}" cy="${y}" r="17" fill="#1c4f7a"/><circle cx="${p.x}" cy="${y}" r="11" fill="#1c4f7a" stroke="#fff" stroke-width="3.5"/>`; };

// Dữ liệu mẫu cho điểm hay lạc; lượt thử trên trang được cộng thêm vào
const HEAT0 = { junction: 14, labC: 9, liftB1: 6, lobby: 5, hallB2: 3, pharmD: 3, cashier: 2, gate: 1, liftB2: 2 };
const heat = () => Object.fromEntries(QRS.map(id => [id, HEAT0[id] + (S.sig[id] || 0)]));
let heatOn = false;
function heatMap() { const h = heat(); return QRS.map(id => `<circle cx="${PLACES[id].x}" cy="${PLACES[id].y}" r="${16 + h[id] * 3.2}" fill="#d3430b" opacity="${(.14 + Math.min(.4, h[id] / 34)).toFixed(2)}"/>`).join(''); }

/* ---------- Màn hình người bệnh ---------- */
function frame(body, bottom = '') {
  const n = S.steps.length;
  const prog = S.started && S.view !== 'done' ? `<div class="prog">${S.steps.map((_, k) => `<i class="${k < S.i ? 'd' : k === S.i ? 'c' : ''}"></i>`).join('')}</div><button class="progt" type="button" data-act="journey"><span>Bước ${S.i + 1}/${n}: ${esc(step().label)}</span><u>${S.view === 'journey' ? 'Đóng' : 'Xem cả buổi'}</u></button>` : '';
  const pill = live.room && live.role === 'p' ? '<div><button class="livepill" type="button" data-act="liveinfo">Đang nối với màn hình trình chiếu</button></div>' : '';
  return `<div class="abar"><b>${LOGO}Lối Khám</b><span class="row"><button class="tg" type="button" data-act="large" aria-pressed="${S.large}">Chữ to</button><button class="tg" type="button" data-act="speak" aria-pressed="${S.speak}">Đọc to</button></span></div>${prog}<div class="scr">${pill}${body}</div><div class="bot">${bottom}</div>`;
}
const locLine = () => S.loc ? `<div class="loc">${QRI}<span>Bạn đang ở: <b>${esc(PLACES[S.loc].name)}</b></span></div>` : '';
const where = id => `khu ${PLACES[id].zone}, ${fl(id).toLowerCase()}`;
const placeSign = (id, label) => `<div class="sign" style="--z:${ZONE[PLACES[id].zone]}"><i></i><div><span class="w">${esc(label)}</span><span class="n">${esc(PLACES[id].name)}</span><span class="f">${where(id).replace('khu', 'Khu')}</span></div></div>`;
const btn = (act, text, cls = '', id = '') => `<button class="btn ${cls}" type="button" data-act="${act}"${id ? ` data-id="${id}"` : ''}>${text}</button>`;
const choice = (act, id, title, sub, color, pressed) => `<button type="button" data-act="${act}" data-id="${esc(id)}" style="--z:${color}"${pressed == null ? '' : ` aria-pressed="${pressed}"`}><i></i><span>${title}${sub ? `<small>${sub}</small>` : ''}</span>${pressed == null ? '' : '<span class="ck">✓</span>'}</button>`;

const V = {
  home() {
    return frame(`${locLine()}<h2>${S.loc ? 'Bạn cần tới đâu?' : 'Quét phiếu khám để biết đường đi'}</h2>
      <div class="tick">${qrSVG(CODE)}<div><b>Phiếu khám ${CODE}</b><br><span class="muted">Phiếu mẫu, BHYT<br>Khám Nội tim mạch, ${PLACES[cfg.place.exam].name.toLowerCase()}</span></div></div>
      <div class="find"><input id="q" type="search" placeholder="Hoặc tìm nơi cần đến" aria-label="Tìm nơi cần đến" autocomplete="off">${SR ? `<button class="btn mic" type="button" data-act="mic" aria-label="Nói nơi cần đến">${MICI}</button>` : ''}</div><div class="pick" id="qr-list"></div>
      ${btn('paper', 'Không dùng điện thoại: in phiếu giấy', 'ln s')}${patient ? '<p class="small ctr">Nguyên mẫu dùng bệnh viện mẫu. <a href="./#mo-phong">Xem bản đầy đủ</a></p>' : ''}`,
      btn('ticket', 'Quét phiếu khám mẫu', 'go') + btn('orders', 'Chụp phiếu chỉ định'));
  },
  route() {
    const g = goal(), r = way();
    if (!g) return V.home();
    if (!S.loc) return V.where();
    const news = S.news ? `<div class="note"><b>Bệnh viện vừa cập nhật.</b> ${esc(S.news)}</div>` : '';
    if (!r) return frame(`${locLine()}${news}${placeSign(g.place, g.label)}<div class="note w"><b>Hiện không có lối đi phù hợp.</b> Lối bạn cần đang tạm đóng. Bạn cứ ở lại đây và nhờ nhân viên hỗ trợ.</div>`, btn('help', 'Gọi nhân viên hỗ trợ', 'yl') + btn('where', 'Tôi ở chỗ khác'));
    if (!r.legs.length) return V.arrived();
    const l = r.legs[0], nx = PLACES[l.to], xs = l.pts.map(p => p[0]), ys = l.pts.map(p => p[1]);
    const x0 = Math.min(...xs) - 95, x1 = Math.max(...xs) + 95, y0 = Math.min(...ys) - 62, y1 = Math.max(...ys) + 62;
    const H0 = y1 - y0, W = Math.max(x1 - x0, 350, H0 * 1.85), H = W * .54, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return frame(`${locLine()}${S.off ? '<div class="note w"><b>Bạn đang lệch đường.</b> Đây là đường đúng từ chỗ bạn đứng.</div>' : ''}${news}${placeSign(g.place, g.label)}
      <div class="now"><div class="arr">${icon(l.turn)}</div><div><p>${esc(l.text)}</p><small>${l.m ? l.m + ' m, ' : ''}còn ${mins(r.s)} tới nơi</small></div></div>
      <div class="mini"><svg viewBox="${cx - W / 2} ${cy - H / 2} ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${baseMap()}${wayMap(r)}${marks()}${you(S.loc)}</svg></div>
      ${r.legs.length > 1 ? `<ol class="then">${r.legs.slice(1).map(q => `<li><span class="ic">${icon(q.turn)}</span><span>${esc(q.text)}</span><span class="d">${q.m ? q.m + ' m' : ''}</span></li>`).join('')}</ol>` : ''}`,
      btn(nx.qr ? 'scan' : 'arrive', `${nx.qr && !patient ? 'Quét mã tại' : 'Tôi đã tới'} ${esc(low(nx.name))}`, 'go', l.to) + `<div class="two">${btn('where', 'Tôi ở chỗ khác', 's')}${btn('more', 'Cần giúp?', 's')}</div>`);
  },
  where: () => frame(`<h2>Bạn đang đứng ở đâu?</h2><p class="muted">Quét mã vàng gần nhất bằng camera điện thoại, hoặc chọn tên ghi trên mã.</p><div class="pick">${QRS.map(id => choice('scan', id, PLACES[id].name, '', ZONE[PLACES[id].zone])).join('')}</div>`, btn('back', 'Quay lại')),
  arrived() {
    const g = goal(); if (!g) return V.home(); const last = !S.goal && S.i === S.steps.length - 1;
    return frame(`<div class="okc">${TICKI}</div><h2 class="ctr">Bạn đã tới đúng ${esc(low(PLACES[g.place].name))}</h2>${placeSign(g.place, g.label)}<p class="muted ctr">${S.goal ? 'Khi xong việc, bấm nút bên dưới.' : last ? 'Nhận thuốc xong là hoàn tất buổi khám.' : 'Đưa phiếu cho nhân viên và chờ gọi tên. Xong bước này, bấm nút bên dưới để biết đi đâu tiếp.'}</p>`, btn('finish', 'Tôi đã xong bước này', 'go'));
  },
  orders() {
    const o = S.ocr;
    return frame(`<h2>Bác sĩ có chỉ định gì thêm?</h2>
      ${o ? `<div class="ocr"><img src="${o.src}" alt="Ảnh phiếu chỉ định vừa chọn"><div><b>${esc(o.title)}</b><p class="muted">${esc(o.note || '')}</p>${o.p != null ? `<div class="bar"><i style="width:${Math.round(o.p * 100)}%"></i></div>` : ''}</div></div>` : `<div class="two"><label class="btn yl" style="cursor:pointer">Chụp phiếu<input id="cam" type="file" accept="image/*" capture="environment" hidden></label>${btn('sample', 'Dùng phiếu mẫu')}</div><p class="small">Ảnh được đọc ngay trên điện thoại, không gửi đi đâu.</p>`}
      <div class="pick">${['ecg', 'blood', 'imaging'].map(k => choice('pick', k, SERVICES[k].label, `${PLACES[cfg.place[k]].name}, ${where(cfg.place[k])}`, ZONE[PLACES[cfg.place[k]].zone], S.picks.includes(k))).join('')}</div>`,
      `<button class="btn go" type="button" data-act="confirm" ${S.picks.length ? '' : 'disabled'}>Đúng rồi, chỉ đường cho tôi</button>` + btn(S.started ? 'noorder' : 'back', S.started ? 'Không có chỉ định thêm' : 'Quay lại'));
  },
  journey: () => frame(`<h2>Hành trình hôm nay</h2><ol class="list">${S.steps.map((s, k) => { const p = cfg.place[s.svc]; return `<li class="${k < S.i ? 'd' : k === S.i ? 'c' : ''}"><i>${k < S.i ? '✓' : k + 1}</i><span><b>${esc(s.label)}</b><small>${PLACES[p].name}, ${where(p)}</small></span></li>`; }).join('')}</ol>${S.ordered ? '' : btn('orders', 'Bác sĩ vừa cho thêm chỉ định', 'ln')}${btn('paper', 'In phiếu hành trình giấy', 'ln')}`, btn('back', 'Xem đường đi', 'go')),
  more: () => frame(`<h2>Bạn cần giúp gì?</h2><div class="pick">${choice('help', '', 'Nhờ nhân viên tới đón', 'Bảo vệ, Công tác xã hội', '#b5470f')}${choice('wheel', '', 'Tránh bậc thềm', 'Đi xe lăn, chống gậy, đẩy người nhà', ZONE.A, S.wheel)}${choice('wrong', '', 'Báo chỉ dẫn sai', 'Phòng đã dời, lối bị chặn, mã hỏng', '#f2b632')}</div>`, btn('back', 'Quay lại')),
  help: () => frame(`<h2>Nhân viên đã nhận yêu cầu</h2>${locLine()}<p>Bạn cứ đứng tại chỗ. Đưa mã này cho nhân viên khi họ tới.</p><div class="code">${CODE}</div><div class="note">Nhân viên chỉ thấy nơi bạn đang đứng và phòng bạn cần tới, không thấy chẩn đoán hay bệnh án.</div>`, btn('back', 'Quay lại đường đi')),
  wrong: () => frame(`<h2>Chỉ dẫn sai ở điểm nào?</h2>${locLine()}<div class="pick">${['Phòng đã dời chỗ khác', 'Lối đi đang bị chặn', 'Mã QR rách hoặc dán sai chỗ', 'Câu chỉ dẫn khó hiểu'].map(t => choice('report', t, t, '', '#f2b632')).join('')}</div>`, btn('back', 'Quay lại')),
  thanks: () => frame(`<div class="okc">${TICKI}</div><h2 class="ctr">Đã báo cho bệnh viện</h2><p class="ctr muted">Trong lúc chờ kiểm tra, bạn hãy hỏi Quầy hỗ trợ người bệnh ở Sảnh A hoặc nhờ nhân viên tới đón.</p>`, btn('help', 'Nhờ nhân viên tới đón', 'yl') + btn('back', 'Quay lại đường đi')),
  done: () => frame(`<div class="okc">${TICKI}</div><h2 class="ctr">Buổi khám đã hoàn tất</h2><p class="ctr muted">Bạn đã đi qua ${S.steps.length} bước. Kiểm tra lại thuốc và giấy hẹn tái khám trước khi về.</p>`, btn('reset', 'Bắt đầu lại')),
  info: () => frame('<h2>Nối với màn hình trình chiếu</h2><p>Khi bạn quét mã, điện thoại gửi đi hai thứ: mã vị trí vừa quét và một số ngẫu nhiên thay cho tên. Tín hiệu đi qua dịch vụ công cộng ntfy.sh.</p><p>Phiếu khám, ảnh chụp và thông tin cá nhân không được gửi.</p>', btn('back', 'Tiếp tục', 'go') + btn('liveoff', 'Ngắt kết nối'))
};

/* ---------- Hành động ---------- */
let spoken = '';
function say(force) {
  if (!S.speak || !('speechSynthesis' in window)) { spoken = ''; return; }
  const r = way(); let t;
  if (S.view === 'route' && r && r.legs.length) t = (S.off ? 'Bạn đang lệch đường. ' : '') + r.legs[0].text;
  else if (S.view === 'arrived' && goal()) t = 'Bạn đã tới đúng ' + PLACES[goal().place].name;
  else t = ($('#phone h2') || {}).textContent || '';
  if (t === spoken && !force) return;
  spoken = t; speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = 'vi-VN'; u.rate = .92;
  const v = speechSynthesis.getVoices().find(x => /^vi/i.test(x.lang)); if (v) u.voice = v;
  speechSynthesis.speak(u);
}
function scan(id) {
  const g = goal(), before = way();
  if (S.loc && S.loc !== id) { const r = route(S.loc, id, { wheel: S.wheel, blocked: cfg.closed }); if (r) S.t += Math.round(r.s); }
  S.off = !!(before && S.loc !== id && !before.nodes.includes(id));
  S.loc = id; S.news = null;
  if (S.off) { signal(id); log(`Quét mã tại ${low(PLACES[id].name)}, lệch đường. Đã chỉ lại từ đây.`, 'x'); } else log(`Quét mã tại ${low(PLACES[id].name)}.`);
  S.view = g ? (g.place === id ? 'arrived' : 'route') : 'home';
  live.send({ k: 's', at: id, off: S.off ? 1 : 0 });
}
function arrive() {
  const g = goal(), r = way(); if (!g) return; if (r) S.t += Math.round(r.s);
  S.loc = g.place; S.off = false; S.news = null; S.view = 'arrived'; log(`Tới ${low(PLACES[g.place].name)}: ${g.label}.`, 'o'); live.send({ k: 'a', at: g.place });
}
function finish() {
  if (S.goal) { S.goal = null; S.view = S.started ? 'route' : 'home'; return; }
  S.t += 480; log(`Xong bước ${S.i + 1}: ${step().label}.`, 'o');
  if (step().svc === 'exam' && !S.ordered) { S.view = 'orders'; S.ocr = null; return; }
  next();
}
function next() { S.i++; if (S.i >= S.steps.length) { S.view = 'done'; log('Hoàn tất buổi khám.', 'o'); } else S.view = 'route'; }
function ticket(from) {
  S = { ...fresh(), large: S.large, speak: S.speak, wheel: S.wheel, reports: S.reports, sig: S.sig, loc: S.loc };
  S.started = true; S.loc = S.loc || from || 'intake'; S.view = 'route';
  log(`Quét phiếu ${CODE}, cần tới ${low(PLACES[cfg.place.exam].name)}.`); live.send({ k: 't', at: S.loc });
}
function confirmOrders() {
  if (!S.started) { const picks = S.picks, loc = S.loc || cfg.place.exam; ticket(); S.loc = loc; S.picks = picks; }
  const add = S.picks.map(k => ({ svc: k, label: SERVICES[k].label }));
  S.steps.splice(S.i + 1, 0, ...add, { svc: 'exam', label: 'Bác sĩ đọc kết quả' }); S.ordered = true;
  log(`Thêm chỉ định: ${add.map(a => a.label.charAt(0).toLowerCase() + a.label.slice(1)).join(', ')}.`); S.picks = []; S.ocr = null; next();
}
// ch: {svc, to} dời dịch vụ sang phòng khác, hoặc {lane, off} đóng / mở một lối đi
function setCfg(ch, remote) {
  let text;
  if (ch.svc) {
    const old = cfg.place[ch.svc]; if (!SERVICES[ch.svc] || SERVICES[ch.svc].fixed || !ROOMS.includes(ch.to) || old === ch.to) return;
    cfg.place[ch.svc] = ch.to; text = `${SERVICES[ch.svc].label} chuyển từ ${low(PLACES[old].name)} sang ${low(PLACES[ch.to].name)}.`;
  } else {
    if (!Object.hasOwn(CLOSABLE, ch.lane) || cfg.closed.includes(ch.lane) === !!ch.off) return;
    cfg.closed = ch.off ? [...cfg.closed, ch.lane] : cfg.closed.filter(x => x !== ch.lane); text = `${CLOSABLE[ch.lane]} ${ch.off ? 'tạm đóng' : 'mở lại'}.`;
  }
  cfg.last = ch; cfg.history.unshift({ at: new Date(), text }); log('Bệnh viện cập nhật: ' + text);
  const g = goal(); if (g) { if (S.goal && ch.svc && S.goal.svc === ch.svc) S.goal.place = ch.to; S.news = text; if (S.view === 'arrived' && S.loc !== goal().place) S.view = 'route'; }
  if (!remote) live.send({ k: 'c', ...ch });
}

/* ---------- Đọc phiếu chỉ định ngay trên máy ---------- */
let worker = null, onProgress = null;
async function getWorker() {
  if (!window.Tesseract) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
  return worker || (worker = await Tesseract.createWorker('vie', 1, { logger: m => onProgress && onProgress(m) }));
}
async function readSlip(blob) {
  const bmp = await createImageBitmap(blob), k = 1900 / Math.max(bmp.width, bmp.height), c = document.createElement('canvas');
  c.width = bmp.width * k; c.height = bmp.height * k; c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const me = S.ocr = { src: c.toDataURL('image/jpeg', .7), title: 'Đang đọc phiếu', note: 'Lần đầu cần tải bộ nhận dạng chữ Việt.', p: .04, n: 0 }; S.view = 'orders'; render();
  onProgress = m => { me.p = m.status === 'recognizing text' ? Math.max(me.p, .4 + me.n * .3 + m.progress * .3) : Math.max(me.p, .05 + (m.progress || 0) * .3); const b = $('.ocr .bar i'); if (b) b.style.width = Math.round(me.p * 100) + '%'; };
  // đọc hai lượt: bố cục tự động, rồi chữ rời rạc để không sót dòng nằm trong bảng có kẻ khung
  const scanText = async () => { const w = await getWorker(); let t = ''; for (const psm of ['3', '11']) { await w.setParameters({ tessedit_pageseg_mode: psm }); t += '\n' + (await w.recognize(c)).data.text; me.n++; } return t; };
  let text = null;
  try { text = await Promise.race([scanText(), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 45000))]); } catch (_) { }
  if (S.ocr !== me) return; // người dùng đã rời màn hình này
  const got = text == null ? [] : readOrders(text); if (got.length) S.picks = got;
  S.ocr = { src: me.src, p: null, title: got.length ? `Đọc được ${got.length} chỉ định` : text == null ? 'Chưa đọc được phiếu' : 'Chưa thấy chỉ định trong ảnh', note: got.length ? 'Bạn so lại với phiếu rồi bấm xác nhận.' : 'Bạn chọn bằng tay theo phiếu nhé.' };
  render();
}

/* ---------- Tìm bằng chữ hoặc giọng nói ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const FIND = { exam: 'kham noi tim mach bac si', ecg: 'do dien tim dien tam do ecg', blood: 'lay mau xet nghiem mau thu mau', imaging: 'sieu am x quang xquang chup phim', pharmacy: 'nha thuoc lay thuoc nhan thuoc quay thuoc', cashier: 'thu ngan dong tien vien phi thanh toan', intake: 'tiep nhan dang ky lay so', help: 'ho tro hoi giup cong tac xa hoi', gate: 'cong chinh ra ve cong ra' };
const SKIP = ['toi', 'muon', 'den', 'di', 'cho', 'phong', 'dau', 'can', 'nao', 'tim', 'duong', 'khu'];
function find(q) {
  const all = plain(q).split(' ').filter(w => w.length > 1), t = all.filter(w => !SKIP.includes(w) || (w === 'tim' && /dien tim|tim mach/.test(plain(q)))); if (!t.length) return [];
  const r = Object.keys(FIND).map(k => { const p = cfg.place[k] || k, hay = ` ${FIND[k]} ${plain(PLACES[p].name)} `; return { k, p, n: t.filter(x => hay.includes(' ' + x)).length }; }).filter(x => x.n).sort((a, b) => b.n - a.n);
  return r.filter(x => x.n === r[0].n).slice(0, 3);
}
function showFind(q) {
  const el = $('#qr-list'); if (!el) return;
  el.innerHTML = find(q).map(x => choice('goto', x.k, SERVICES[x.k] ? SERVICES[x.k].label : PLACES[x.p].name, `${PLACES[x.p].name}, ${where(x.p)}`, ZONE[PLACES[x.p].zone])).join('') || (plain(q).length > 1 ? '<p class="small">Chưa thấy nơi này. Thử “siêu âm”, “lấy máu”, “nhà thuốc”.</p>' : '');
}
function listen(b) {
  const r = new SR(); r.lang = 'vi-VN'; r.interimResults = true; b.classList.add('on');
  r.onresult = e => { const t = [...e.results].map(x => x[0].transcript).join(' '), q = $('#q'); if (q) { q.value = t; showFind(t); } };
  r.onend = r.onerror = () => b.classList.remove('on'); r.start();
}

/* ---------- Nối điện thoại với màn hình trình chiếu (ntfy.sh, chỉ gửi mã vị trí) ---------- */
function myId() { const n = (Math.random().toString(36).slice(2) + 'xxxxxx').slice(0, 6); if (!patient) return n; try { const o = localStorage.getItem('loi-kham-id'); if (/^[a-z0-9]{6}$/.test(o || '')) return o; localStorage.setItem('loi-kham-id', n); } catch (_) { } return n; }
const live = {
  room: null, role: null, es: null, peers: {}, me: myId(),
  join(room, role) {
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
    log(`Điện thoại ${no} ${m.k === 'a' ? 'tới' : 'quét mã tại'} ${low(PLACES[m.at].name)}${m.off ? ', lệch đường' : ''}.`, m.off ? 'x' : 'o'); render();
  }
};
const peersMap = () => Object.values(live.peers).map((p, i) => { const q = PLACES[p.at]; return `<g transform="translate(${q.x + 22 + (i % 3) * 9} ${q.y - 22 - (i % 4) * 7})"><circle r="13" fill="#17724a" stroke="#fff" stroke-width="2.5"/><text y="5" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${p.no}</text></g>`; }).join('');

/* ---------- Bảng dưới bản đồ ---------- */
let tab = 'staff';
const FIX = { junction: 'Vẽ thêm mũi tên sơn sàn, đặt biển tên khu đối diện hướng đi từ sảnh.', labC: 'Dán biển “Đây là khu C” ngay cửa để người đi nhầm quay lại sớm.', liftB1: 'Ghi rõ các phòng của tầng 2 cạnh nút bấm thang.', lobby: 'Đặt tình nguyện viên ở giữa sảnh trong giờ cao điểm.' };
function side() {
  const g = goal(), r = way(), n = Object.keys(live.peers).length; let h = '';
  if (tab === 'staff') h = S.started ? `<div class="cols"><dl class="kv"><dt>Mã phiếu</dt><dd class="mono">${CODE}</dd><dt>Đang ở</dt><dd>${S.loc ? PLACES[S.loc].name : 'Chưa quét mã'}</dd><dt>Cần tới</dt><dd>${g ? `${PLACES[g.place].name} (${g.label})` : 'Đã xong buổi khám'}</dd><dt>Còn lại</dt><dd>${r ? (r.m ? `${r.m} m, ${mins(r.s)}` : 'Đã tới nơi') : g ? 'Cần nhân viên dẫn đường' : '0 m'}</dd></dl><div class="stack"><p class="small">Nhân viên nhập mã phiếu là biết cần dẫn người bệnh đi đâu. Màn hình này không có chẩn đoán hay bệnh án.</p><div class="row">${btn('paper', 'In phiếu hành trình giấy', 's')}</div></div></div>` : '<p class="muted">Chưa có phiếu nào đang đi. Bấm “Quét phiếu khám mẫu” trên điện thoại hoặc “Chạy tự động”.</p>';
  if (tab === 'log') h = S.log.length ? `<ol class="log">${S.log.map(x => `<li><time>${hm(x.t)}</time><span class="${x.kind}">${esc(x.text)}</span></li>`).join('')}</ol><p class="small" style="margin-top:8px">Giờ mô phỏng, tính theo tốc độ đi bộ ${String(SPEED).replace('.', ',')} m/giây. ${btn('csv', 'Tải nhật ký CSV', 's')}</p>` : '<p class="muted">Nhật ký trống.</p>';
  if (tab === 'heat') { const H = heat(); h = `<div class="stack">${QRS.slice().sort((a, b) => H[b] - H[a]).slice(0, 3).map(id => `<div><b>${PLACES[id].name}: ${H[id]} tín hiệu</b><br><span class="muted">${FIX[id] || 'Kiểm tra lại biển và câu chỉ dẫn tại đây.'}</span></div>`).join('')}<p class="small">Tín hiệu gồm quét lệch đường, gọi hỗ trợ và báo chỉ dẫn sai. Số nền là dữ liệu mẫu, cộng thêm lượt thử trên trang này.</p></div>`; }
  $('#side').innerHTML = `<div class="tabs" role="tablist">${[['staff', 'Nhân viên hỗ trợ'], ['log', 'Nhật ký buổi khám'], ['heat', 'Điểm hay lạc']].map(([k, t]) => `<button type="button" role="tab" data-act="tab" data-id="${k}" aria-selected="${tab === k}">${t}</button>`).join('')}${live.room ? `<span class="livepill" style="margin:8px 0 8px auto">${n ? n + ' điện thoại đang nối' : 'Đang chờ điện thoại quét mã'}</span>` : ''}</div>${h}`;
}

/* ---------- Trang cho bệnh viện ---------- */
let proof = null;
function recompute(before) {
  const t0 = performance.now(); let n = 0, ch = 0, all = 0;
  for (const a in PLACES) for (const b in PLACES) if (a !== b) { route(a, b, { blocked: cfg.closed }); n++; }
  const ms = performance.now() - t0;
  for (const q of QRS) for (const k in cfg.place) { all++; const x = route(q, before.place[k], { blocked: before.closed }), y = route(q, cfg.place[k], { blocked: cfg.closed }); if (JSON.stringify(x && x.nodes) !== JSON.stringify(y && y.nodes)) ch++; }
  proof = { n, ms, ch, all };
}
function hospital() {
  const f = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }), l = cfg.last;
  const to = l && l.svc ? cfg.place[l.svc] : l && l.lane === 'side' ? 'pharmacy' : cfg.place.exam, focus = route('gate', to, { blocked: cfg.closed });
  $('#v-benh-vien').innerHTML = `<div class="hos"><div class="stack">
    <div class="card stack"><h2>Phòng nào đang làm việc gì?</h2><div class="svc">${['exam', 'ecg', 'blood', 'imaging'].map(k => `<label for="s-${k}">${SERVICES[k].label}</label><select id="s-${k}" data-svc="${k}">${ROOMS.map(r => `<option value="${r}" ${cfg.place[k] === r ? 'selected' : ''}>${PLACES[r].name}</option>`).join('')}</select>`).join('')}</div>
    <h3>Lối đi tạm đóng</h3>${Object.entries(CLOSABLE).map(([k, t]) => `<label class="sw"><input type="checkbox" data-close="${k}" ${cfg.closed.includes(k) ? 'checked' : ''}>${t}</label>`).join('')}</div>
    <div class="card stack"><h3>Lần cập nhật gần nhất</h3>${cfg.history.length ? `<ol class="log">${cfg.history.slice(0, 5).map(x => `<li style="grid-template-columns:96px 1fr"><time>${f.format(x.at)}</time><span>${esc(x.text)}</span></li>`).join('')}</ol>${btn('cfgreset', 'Khôi phục ban đầu', 's')}` : '<p class="muted">Chưa có thay đổi nào. Thử đổi phòng siêu âm ở trên.</p>'}</div>
    <div class="card stack"><h3>Người bệnh báo chỉ dẫn sai</h3>${S.reports.length ? `<ol class="list">${S.reports.map((x, i) => `<li><i>${i + 1}</i><span><b>${esc(x.text)}</b><small>${PLACES[x.at] ? PLACES[x.at].name : 'Chưa rõ vị trí'}, ${hm(x.t)}</small></span></li>`).join('')}</ol>` : '<p class="muted">Chưa có báo cáo nào.</p>'}</div>
  </div><div class="stack">
    <div class="facts"><div><b>${proof ? proof.n : 306} lộ trình</b>${proof ? `tính lại xong trong ${proof.ms < 1 ? 'chưa tới 1' : Math.round(proof.ms)} mili giây` : 'tự tính lại sau mỗi lần cập nhật'}</div><div><b>${proof ? proof.ch : 0}/${proof ? proof.all : 63} tuyến</b>từ mã QR tới nơi cần đến có thay đổi</div><div><b>0 mã QR</b>phải in lại, vì mã gắn với vị trí chứ không gắn với phòng</div></div>
    <div class="mapcard"><svg viewBox="30 14 1152 518" role="img" aria-label="Bản đồ sau khi cập nhật">${baseMap()}${wayMap(focus)}${marks().replace(/ role="button" tabindex="0"| data-act="scan"/g, '')}</svg><div class="mapbar"><span>${focus ? `Đang xem tuyến từ cổng chính tới ${low(PLACES[to].name)}: ${focus.m} m, ${mins(focus.s)}` : 'Không còn lối tới phòng này, ứng dụng sẽ mời người bệnh gọi nhân viên'}</span><span style="margin-left:auto">${btn('posters', `In ${QRS.length} mã QR để dán`, 's yl')}</span></div></div>
  </div></div>`;
}
function standards() {
  const row = (n, lv, a, b) => `<tr><td><b>${n}</b>${lv ? `<br><span class="small">mức ${lv}</span>` : ''}</td><td>${a}</td><td>${b}</td></tr>`;
  $('#v-tieu-chuan').innerHTML = `<div class="cols" style="align-items:start"><div class="card stack"><h2>Lối Khám giúp bệnh viện đạt tiêu chí nào?</h2><p class="muted">Tiêu chuẩn 1.1.1 của TCCS 01:2026/BYT, ban hành theo Quyết định 3757/QĐ-BYT ngày 1/12/2026. Bộ Y tế khuyến khích bệnh viện tự đánh giá.</p>
  <table class="std"><thead><tr><th>Tiêu chí</th><th>Yêu cầu, tóm tắt</th><th>Phần tương ứng trong nguyên mẫu</th></tr></thead><tbody>
  ${row(12, 0, 'Sơ đồ tại các điểm giao cắt chính, thể hiện vị trí người xem', 'Mã QR tại từng điểm rẽ, quét là thấy mình đang đứng đâu')}
  ${row(16, 3, 'Hệ thống chỉ dẫn thông minh để tra cứu khoa phòng, sơ đồ và lộ trình', 'Lộ trình tới đúng phòng của bước khám tiếp theo')}
  ${row(17, 3, 'Thu thập và phân tích phản hồi về hệ thống chỉ dẫn', 'Nút báo chỉ dẫn sai, bản đồ điểm hay lạc')}
  ${row(18, 3, 'Đánh giá hằng năm, cải tiến dựa trên dữ liệu vận hành', 'Nhật ký lượt quét và lượt lệch đường, tải về dạng CSV')}</tbody></table><p class="small">Nhóm tự đối chiếu. Kết quả đánh giá chính thức thuộc về bệnh viện và cơ quan quản lý.</p></div>
  <div class="card calc"><h2>Mỗi ngày mất bao nhiêu giờ để chỉ đường?</h2><p class="muted">Bệnh viện thay bằng số của mình.</p>
  <label>Lượt khám ngoại trú mỗi ngày<input id="c1" type="number" min="0" max="20000" value="1000"></label>
  <label>Số người phải hỏi đường, trên 100 người<input id="c2" type="number" min="0" max="100" value="70"></label>
  <label>Thời gian mỗi lần chỉ đường, giây<input id="c3" type="number" min="0" max="600" value="30"></label>
  <div><output id="c-out"></output><p class="muted">thời gian nhân viên dùng để chỉ đường mỗi ngày</p></div>
  <p class="small">70 trên 100 người lấy theo khảo sát 336 người khám lần đầu tại Bhopal, Ấn Độ (69,6%). 30 giây là giả định. Con số tại Việt Nam cần đo trong buổi thí điểm.</p></div></div>`;
  calc();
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
const turned = d => { const H = Math.max(...d.ring.map(p => p[1])); if (H <= Math.max(...d.ring.map(p => p[0]))) return d; const q = p => [H - p[1], p[0]]; return { ...d, ring: d.ring.map(q), v: d.v.map(q), bld: d.bld.map(b => ({ ...b, r: b.r.map(r => r.map(q)) })), north: 90 }; };
function campus() {
  const d = turned(CAMPUS[cam.k]), A = d.poi[cam.a], B = d.poi[cam.b], r = A.i !== B.i ? campusRoute(d, A.i, B.i) : null;
  const W = Math.max(...d.ring.map(p => p[0])), H = Math.max(...d.ring.map(p => p[1])), ln = q => 'M' + q.map(p => p.join(' ')).join('L'), poly = q => ln(q) + 'Z';
  const qrs = [...new Set([...d.qr, ...d.poi.map(p => p.i)])], f = H / 42, mid = q => [q.reduce((s, p) => s + p[0], 0) / q.length, q.reduce((s, p) => s + p[1], 0) / q.length];
  const opt = s => d.poi.map((p, i) => `<option value="${i}" ${i === s ? 'selected' : ''}>${p.n}</option>`).join(''), T = { straight: 'Đi thẳng', left: 'Rẽ trái, đi', right: 'Rẽ phải, đi', back: 'Quay lại, đi' };
  const road = (c, w) => `<path d="${d.e.map(([a, b]) => ln([d.v[a], d.v[b]])).join('')}" stroke="${c}" stroke-width="${f * w}" stroke-linecap="round" fill="none"/>`;
  const pin = (p, c, ink, t) => `<g transform="translate(${d.v[p.i].join(' ')}) scale(${f / 15})"><path d="M0 0C-5-12-17-19-17-32a17 17 0 1 1 34 0C17-19 5-12 0 0z" fill="${c}" stroke="#fff" stroke-width="2.5"/><text y="-27" text-anchor="middle" font-size="14" font-weight="800" fill="${ink}">${t}</text></g>`;
  const compass = `<g transform="translate(${W - f * 2} ${d.north ? f * 2 : H - f * 3}) scale(${f / 15})"><g transform="rotate(${d.north || 0})"><path d="M0-24L10 14 0 7-10 14z" fill="#0b2239"/></g><text x="${d.north ? 0 : 16}" y="${d.north ? 34 : 6}" text-anchor="${d.north ? 'middle' : 'start'}" font-size="17" font-weight="700" fill="#0b2239">Bắc</text></g>`;
  const pad = f * 3, svg = `<svg viewBox="${-pad} ${-pad} ${W + 2 * pad} ${H + 2 * pad}" style="max-height:calc(100vh - 250px);min-height:420px;background:#e9eff4" role="img" aria-label="Khuôn viên ${d.name} dựng từ OpenStreetMap"><path d="${poly(d.ring)}" fill="#f6f9f3" stroke="#9db3c4" stroke-width="${f * .18}" stroke-dasharray="${f * .5} ${f * .35}"/>${d.bld.map(b => `<path d="${b.r.map(poly).join('')}" fill-rule="evenodd" fill="#c6d8e6" stroke="#7f9bb1" stroke-width="${f * .1}"/>`).join('')}${road('#b9c8d4', 1.25)}${road('#fff', 1)}${r ? `<path d="${ln(r.pts)}" fill="none" stroke="#1c4f7a" stroke-width="${f}" stroke-linecap="round" stroke-linejoin="round"/><path class="flow" style="animation:none;stroke-dasharray:.01 ${f * 1.2}" d="${ln(r.pts)}" fill="none" stroke="#f2b632" stroke-width="${f * .5}" stroke-linecap="round"/>` : ''}${qrs.map(i => `<rect x="${d.v[i][0] - f * .62}" y="${d.v[i][1] - f * .62}" width="${f * 1.24}" height="${f * 1.24}" rx="${f * .3}" fill="#f2b632" stroke="#0b2239" stroke-width="${f * .14}"/>`).join('')}${d.bld.filter(b => b.n).map(b => { const c = mid(b.r[0]); return `<text x="${c[0] + f * (b.o ? b.o[0] : 0)}" y="${c[1] + f * (b.o ? b.o[1] : .3)}" font-size="${f * 1.15}" font-weight="700" fill="#0b2239" stroke="#fff" stroke-width="${f * .3}" paint-order="stroke" text-anchor="middle">${b.n}</text>`; }).join('')}${compass}${pin(A, '#1c4f7a', '#fff', 'Từ')}${pin(B, '#f2b632', '#2b2100', 'Tới')}</svg>`;
  $('#v-ban-do-that').innerHTML = `<div class="hos"><div class="stack"><div class="card stack"><h2>Khuôn viên thật, dựng từ bản đồ mở</h2><div class="row">${CAMPUS.map((c, i) => btn('campus', c.name.replace('Bệnh viện ', ''), 's' + (i === cam.k ? ' go' : ''), String(i))).join('')}</div><label class="stack" style="gap:5px"><span>Từ</span><select id="ca">${opt(cam.a)}</select></label><label class="stack" style="gap:5px"><span>Tới</span><select id="cb">${opt(cam.b)}</select></label>
  ${r ? `<p><b style="font-size:24px">${r.m} m</b>, đi bộ ${mins(r.m / SPEED)}</p><ol class="then">${r.legs.map(l => `<li><span class="ic">${icon(l.t)}</span><span>${T[l.t]} khoảng ${Math.max(5, Math.round(l.m / 5) * 5)} m</span><span></span></li>`).join('')}</ol>` : '<p class="muted">Chọn hai nơi khác nhau.</p>'}</div>
  <div class="note"><b>Bản dựng thử, chưa được bệnh viện xác nhận.</b> Bệnh viện chưa tham gia dự án. Không dùng để đi thật. Bản đồ mở chỉ có lối ngoài trời, sơ đồ từng tầng phải do bệnh viện cung cấp.</div></div>
  <div class="stack"><div class="facts"><div><b>${d.bld.length} khối nhà</b>trong khuôn viên ${d.name}</div><div><b>${(d.m / 1000).toFixed(2).replace('.', ',')} km</b>lối đi nội viện đã có trên bản đồ mở</div><div><b>${qrs.length} mã QR</b>cho các ngã rẽ, cổng và điểm đến ngoài trời</div></div><div class="mapcard">${svg}<div class="mapbar"><span>Dữ liệu: © OpenStreetMap contributors, lấy ngày 16/12/2026. Ô vàng là chỗ dán mã QR do phần mềm đề xuất từ các ngã rẽ.</span></div></div></div></div>`;
}

/* ---------- Hộp thoại ---------- */
function dialog(title, html, canPrint) { const d = $('#dlg'); $('.dh b', d).textContent = title; $('.db', d).innerHTML = html; $('[data-act=print]', d).hidden = !canPrint; if (!d.open) d.showModal(); d.scrollTop = 0; }
function paper() {
  const st = S.started ? S.steps.slice(Math.min(S.i, S.steps.length - 1)) : S.steps.slice(1); let from = S.loc || 'intake';
  const li = st.map((s, k) => {
    const to = cfg.place[s.svc], r = route(from, to, { wheel: S.wheel, blocked: cfg.closed }); from = to;
    return `<li style="--z:${ZONE[PLACES[to].zone]}"><b>${k + 1}. ${PLACES[to].name}</b>, ${where(to)}. ${s.label}<p>${r ? (r.legs.length ? r.legs.map(l => l.text).join(' ') : 'Ở ngay phòng này.') : 'Nhờ nhân viên đưa đi.'}</p></li>`;
  }).join('');
  dialog('Phiếu hành trình giấy', `<div class="paper"><div class="ph"><div><h2>Phiếu hành trình</h2><span>Dành cho người không dùng điện thoại</span></div><span class="mono"><b>${CODE}</b></span></div><ol>${li}</ol><p class="small">Đi theo vạch sơn sàn cùng màu với khu. Khi không chắc đường, đưa phiếu này cho bảo vệ hoặc Quầy hỗ trợ người bệnh ở Sảnh A.</p></div>`, true);
}
const posters = () => dialog(`${QRS.length} mã QR dán tại điểm rẽ`, `<div class="posters">${QRS.map(id => `<article class="poster" style="--z:${ZONE[PLACES[id].zone]}"><header><small>Bạn đang ở</small><b>${PLACES[id].name}</b></header>${qrSVG(qrLink(id))}<p>Quét bằng camera điện thoại để biết đường đi tiếp. Không có điện thoại, hỏi Quầy hỗ trợ ở Sảnh A.</p></article>`).join('')}</div>`, true);
function join() {
  if (!live.room) live.join([...crypto.getRandomValues(new Uint8Array(16))].map(x => (x % 36).toString(36)).join(''), 'h');
  dialog('Mở trên điện thoại', `<div class="join">${qrSVG(qrLink('gate', live.room))}<div class="stack"><h2>Quét bằng camera điện thoại</h2><p>Điện thoại mở màn hình của người bệnh tại cổng chính. Chấm xanh có số trên bản đồ là điện thoại đang thử.</p><p>Khi bệnh viện đổi phòng ở trang này, điện thoại nhận đường mới ngay.</p><p class="small">Điện thoại chỉ gửi mã vị trí và một số ngẫu nhiên, qua dịch vụ công cộng ntfy.sh.</p></div></div>`); side();
}

/* ---------- Kịch bản chạy tự động ---------- */
const STORY = [
  ['Người bệnh vừa lấy phiếu tại quầy tiếp nhận.', () => { S = fresh(); S.loc = 'intake'; tab = 'staff'; }],
  ['Quét phiếu khám. Nơi cần đến hiện ra ngay: phòng 205.', () => ticket()],
  ['Mỗi lần chỉ một chặng. Tới giữa sảnh, quét mã.', () => scan('lobby')],
  ['Tới ngã ba, ứng dụng bảo rẽ trái sang khu B.', () => scan('junction')],
  ['Người bệnh đi nhầm sang khu C và quét mã ở đó.', () => scan('labC')],
  ['Đường mới bắt đầu từ chỗ đang đứng, không phải quay về sảnh.', () => scan('junction')],
  ['Tới thang máy khu B.', () => scan('liftB1')],
  ['Ra khỏi thang ở tầng 2.', () => scan('liftB2')],
  ['Vào hành lang B2.', () => scan('hallB2')],
  ['Tới đúng phòng 205.', () => arrive()],
  ['Khám xong, bác sĩ cho lấy máu và siêu âm.', () => { finish(); S.picks = ['blood', 'imaging']; }],
  ['Hành trình thêm hai phòng mới và lượt quay lại gặp bác sĩ.', () => { confirmOrders(); S.view = 'journey'; }],
  ['Đường tới phòng lấy máu C2.', () => { S.view = 'route'; }],
  ['Lấy máu xong.', () => { ['hallB2', 'liftB2', 'liftB1', 'junction', 'labC'].forEach(scan); arrive(); }],
  ['Cùng lúc, bệnh viện dời phòng siêu âm từ C1 lên 203.', () => { finish(); setCfg({ svc: 'imaging', to: 'r203' }); }],
  ['Đường đi đổi theo ngay. Không phải in lại mã nào.', () => { scan('labC'); scan('junction'); }],
  ['Siêu âm xong, quay lại phòng 205 đọc kết quả.', () => { scan('liftB1'); scan('liftB2'); arrive(); finish(); }],
  ['Thanh toán, nhận thuốc và ra về.', () => { for (let k = 0; k < 3; k++) { arrive(); finish(); } }]
];
const story = { i: -1, timer: null, on: false, speed: Math.max(800, +(params.get('tocdo') || 3200)) };
function storyGo(i) {
  clearTimeout(story.timer); i = Math.max(0, Math.min(STORY.length - 1, i));
  if (i <= story.i) { cfgReset(true); story.i = -1; }
  for (let k = story.i + 1; k <= i; k++) STORY[k][1]();
  story.i = i; const end = i === STORY.length - 1; if (end) story.on = false;
  $('#cap').hidden = false; document.body.classList.add('story'); $('#cap span').textContent = STORY[i][0]; $('[data-act=storytoggle]').textContent = end ? 'Xem lại' : story.on ? 'Tạm dừng' : 'Chạy tiếp'; render();
  if (story.on) story.timer = setTimeout(() => storyGo(story.i + 1), story.speed);
}
function storyEnd() { clearTimeout(story.timer); story.on = false; story.i = -1; $('#cap').hidden = true; document.body.classList.remove('story'); }
function cfgReset(quiet) {
  for (const k in SERVICES) { if (cfg.place[k] !== SERVICES[k].place) { cfg.place[k] = SERVICES[k].place; if (!quiet) live.send({ k: 'c', svc: k, to: SERVICES[k].place }); } }
  cfg.closed.forEach(lane => { if (!quiet) live.send({ k: 'c', lane, off: false }); }); cfg.closed = []; cfg.history = []; cfg.last = null; proof = null; S.news = null;
}

/* ---------- Vẽ và điều phối ---------- */
let view = 'mo-phong';
function render() {
  const ph = $('#phone'), key = [S.view, S.loc, S.i, S.off].join(), y = ph.dataset.k === key && $('.scr', ph) ? $('.scr', ph).scrollTop : 0, q = ph.dataset.k === key && $('#q') ? $('#q').value : '';
  ph.classList.toggle('lg', S.large); ph.innerHTML = (V[S.view] || V.home)(); ph.dataset.k = key; $('.scr', ph).scrollTop = y; if (q && $('#q')) { $('#q').value = q; showFind(q); }
  if (patient) save();
  else {
    if (view === 'mo-phong') { $('#map').innerHTML = baseMap() + (heatOn ? heatMap() : '') + (S.view === 'done' ? '' : wayMap(way())) + marks() + you(S.loc) + peersMap(); side(); const h = $('[data-act=heat]'); h.setAttribute('aria-pressed', heatOn); h.classList.toggle('go', heatOn); }
    if (view === 'benh-vien') hospital();
    if (view === 'ban-do-that') campus();
  }
  say();
}
function go(v, push) {
  if (!['mo-phong', 'benh-vien', 'ban-do-that', 'tieu-chuan'].includes(v)) v = 'mo-phong';
  if (v !== 'mo-phong' && story.i >= 0) storyEnd();
  view = v; $$('.view').forEach(e => { e.hidden = e.id !== 'v-' + v; }); $$('.nav button').forEach(b => b.dataset.view === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (v === 'tieu-chuan') standards(); if (push) history.replaceState(null, '', location.pathname + location.search + '#' + v); render(); scrollTo(0, 0);
}
const KEY = 'loi-kham-3';
function save() { try { const { ocr, log: _, ...k } = S; localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), S: k, p: live.room })); } catch (_) { } }
function restore() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY)); if (!d || Date.now() - d.at > 12 * 36e5 || !Array.isArray(d.S.steps)) return null;
    const s = { ...fresh(), ...d.S, log: [], ocr: null }; if (!V[s.view] || (s.loc && !PLACES[s.loc]) || s.steps.some(x => !SERVICES[x.svc])) return null; S = s; return d;
  } catch (_) { return null; }
}

// Trả về false: không cần vẽ lại
const ACT = {
  scan: d => scan(d.id), arrive, finish, ticket: () => ticket(), confirm: confirmOrders,
  orders: () => { S.view = 'orders'; S.ocr = null; S.picks = []; },
  noorder: () => { S.ordered = true; next(); },
  pick: d => { S.picks = ['ecg', 'blood', 'imaging'].filter(k => S.picks.includes(k) !== (k === d.id)); },
  where: () => { S.view = 'where'; }, more: () => { S.view = 'more'; }, wrong: () => { S.view = 'wrong'; }, liveinfo: () => { S.view = 'info'; },
  back: () => { const g = goal(); S.view = g ? (S.loc === g.place ? 'arrived' : 'route') : 'home'; },
  journey: () => { if (S.view === 'journey') ACT.back(); else S.view = 'journey'; }, wheel: () => { S.wheel = !S.wheel; },
  help: () => { S.view = 'help'; signal(S.loc); log('Người bệnh nhờ nhân viên tới đón.', 'x'); },
  report: d => { S.reports.unshift({ text: d.id, at: S.loc, t: S.t }); signal(S.loc); log('Báo chỉ dẫn sai: ' + d.id.charAt(0).toLowerCase() + d.id.slice(1) + '.', 'x'); S.view = 'thanks'; },
  goto: d => { const p = cfg.place[d.id] || d.id; S.goal = { svc: d.id, place: p, label: SERVICES[d.id] ? SERVICES[d.id].label : 'Nơi bạn cần tới' }; S.view = S.loc === p ? 'arrived' : 'route'; },
  large: () => { S.large = !S.large; }, speak: () => { S.speak = !S.speak; if (!S.speak && window.speechSynthesis) speechSynthesis.cancel(); },
  reset: () => { if (!patient) storyEnd(); cfgReset(patient); const loc = patient ? S.loc : null; S = fresh(); S.loc = loc; heatOn = false; },
  heat: () => { heatOn = !heatOn; tab = heatOn ? 'heat' : 'staff'; }, tab: d => { tab = d.id; },
  campus: d => { cam.k = +d.id; cam.a = 2; cam.b = cam.k ? 4 : 3; }, liveoff: () => { live.leave(); ACT.back(); }, cfgreset: () => cfgReset(),
  story: () => { go('mo-phong'); story.i = -1; story.on = true; cfgReset(true); storyGo(0); return false; },
  storynext: () => { storyGo(story.i + 1 > STORY.length - 1 ? story.i : story.i + 1); return false; }, storyprev: () => { story.on = false; storyGo(story.i - 1); return false; },
  storytoggle: () => { if (story.i >= STORY.length - 1) return ACT.story(); story.on = !story.on; if (story.on) storyGo(story.i + 1); else { clearTimeout(story.timer); $('[data-act=storytoggle]').textContent = 'Chạy tiếp'; } return false; }, storyend: storyEnd,
  sample: () => { fetch('mau/phieu-chi-dinh.png').then(r => r.blob()).then(readSlip); return false; }, mic: (_, b) => { listen(b); return false; },
  paper: () => { paper(); return false; }, posters: () => { posters(); return false; }, join: () => { join(); return false; }, close: () => { $('#dlg').close(); return false; },
  print: () => { document.body.classList.add('pr'); window.print(); document.body.classList.remove('pr'); return false; },
  csv: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿Giờ mô phỏng,Sự kiện\n' + S.log.slice().reverse().map(x => `${hm(x.t)},"${x.text.replace(/"/g, '""')}"`).join('\n')], { type: 'text/csv' })); a.download = 'nhat-ky-mo-phong.csv'; a.click(); return false; }
};
document.addEventListener('click', e => {
  const n = e.target.closest('[data-view]'); if (n) return go(n.dataset.view, true);
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  if (ACT[b.dataset.act](b.dataset, b) !== false) render();
});
document.addEventListener('input', e => { if (e.target.id === 'q') showFind(e.target.value); if (/^c[123]$/.test(e.target.id)) calc(); });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'cam' && t.files[0]) return readSlip(t.files[0]);
  if (t.id === 'ca' || t.id === 'cb') { cam[t.id === 'ca' ? 'a' : 'b'] = +t.value; return campus(); }
  if (t.dataset.svc || t.dataset.close) { const b = { place: { ...cfg.place }, closed: cfg.closed.slice() }; const n = cfg.history.length; setCfg(t.dataset.svc ? { svc: t.dataset.svc, to: t.value } : { lane: t.dataset.close, off: t.checked }); if (cfg.history.length > n) recompute(b); render(); }
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.qm')) { e.preventDefault(); scan(e.target.dataset.id); return render(); }
  if (patient || story.i < 0 || /INPUT|SELECT/.test(e.target.tagName) || $('#dlg').open) return;
  if (e.key === 'ArrowRight') { clearTimeout(story.timer); story.on = false; ACT.storynext(); } else if (e.key === 'ArrowLeft') ACT.storyprev();
});
addEventListener('hashchange', () => { if (patient) location.href = './' + location.hash; else go(location.hash.slice(1)); });

/* ---------- Khởi động ---------- */
document.body.classList.toggle('pt', patient);
if (patient) {
  const d = restore(), p = params.get('p'), room = p === '1' ? STAGE : p || (d && d.p); if (room) live.join(room, 'p');
  const at = params.get('tai');
  if (at && PLACES[at] && PLACES[at].qr) { scan(at); const u = new URL(location); u.searchParams.delete('tai'); u.searchParams.set('nb', '1'); history.replaceState(null, '', u); }
  render();
} else {
  if (params.get('p') === '1') live.join(STAGE, 'h');
  go(location.hash.slice(1));
  if (location.hash === '#tuyen-thi-diem') { ticket(); render(); } // đường dẫn cũ trong hồ sơ
  if (params.has('chay')) ACT.story();
}
window.__lk = { get S() { return S; }, cfg, live, STORY, storyGo, scan, setCfg, render, go, find };
})();
