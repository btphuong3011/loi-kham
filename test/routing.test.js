// Chạy: node test/routing.test.js
const assert = require('assert');
const { PLACES, ROOMS, route, readOrders } = require('../data.js');
const ids = Object.keys(PLACES); let pairs = 0, wheel = 0, sentences = 0;
for (const a of ids) for (const b of ids) if (a !== b) {
  const r = route(a, b); assert(r, `${a}->${b}`); pairs++;
  for (const l of r.legs) { sentences++; assert(!/[{}]/.test(l.text), l.text); }
  assert.strictEqual(r.nodes[r.nodes.length - 1], b);
  const w = route(a, b, { wheel: true }); assert(w && w.legs.every(l => !l.steps), `xe lăn ${a}->${b}`); wheel++;
  const c = route(a, b, { blocked: ['lift'] }); assert(c && c.legs.every(l => l.id !== 'lift'), `đóng thang ${a}->${b}`);
}
const t = (a, b, o) => route(a, b, o).legs.map(l => l.text);
assert.match(t('junction', 'r205')[0], /rẽ trái theo vạch sơn xanh lá/);
assert.match(t('labC', 'r205')[0], /^Quay lại/);
assert.match(t('labC', 'r205')[1], /đi thẳng theo vạch sơn xanh lá/);   // đi nhầm sang khu C: khu B ở thẳng phía trước
assert.match(t('liftB2', 'r205')[0], /rẽ trái/);
assert.match(t('r205', 'labC').join(' '), /đi thẳng theo vạch sơn tím/);
assert.strictEqual(t('r203', 'r205')[0], 'Ra khỏi phòng 203, rẽ trái; phòng 205 ở bên trái.');
assert.match(t('r205', 'c2')[0], /Ra khỏi phòng 205, rẽ phải về hành lang B2/);
assert.match(t('c1', 'c2')[0], /Ra khỏi phòng C1, rẽ trái; phòng C2 ở bên trái/);
assert.strictEqual(route('r205', 'c1', { wheel: true, blocked: ['lift'] }), null); // không còn lối cho xe lăn: phải báo, không được chỉ bừa
assert.deepStrictEqual(readOrders('Điện tâm đồ; Tổng phân tích: công thức máu'), ['ecg', 'blood']);
assert.deepStrictEqual(readOrders('Siêu âm tim qua thành ngực'), ['imaging']);
console.log(JSON.stringify({ pairs, wheel, sentences, qr: ids.filter(i => PLACES[i].qr).length, places: ids.length, rooms: ROOMS.length }));

// Thử các văn bản giả lập ở bước tách từ khóa.
for (const line of ['Định lượng protein trong mẫu nước tiểu','Định lượng protein nước tiểu (mẫu ngẫu nhiên)','Không chỉ định X-quang','Hủy điện tim','Định lượng protein dịch não tủy']) assert.deepStrictEqual(readOrders(line), []);
assert.deepStrictEqual(readOrders('Không chỉ định X-quang\nCông thức máu'), ['blood']);
assert.deepStrictEqual(readOrders('Tổng phân tích tế bào máu (công thức máu)\nSiêu âm tim qua thành ngực'), ['blood','imaging']);
assert.match(t('junction','r205',{heading:[-1,0]})[0], /đi thẳng/);
assert.match(t('junction','r205',{heading:[0,-1]})[0], /rẽ trái/);
