"""Đối chiếu khuôn viên Bệnh viện Thống Nhất với ảnh vệ tinh Esri World Imagery chụp ngày 15/3/2026.

Ảnh cho thấy công trường ở phía nam khối nhà trung tâm (dự án khởi công ngày 19/12/2025). Tệp này bỏ các khối nhà
không còn trên ảnh, cắt phần đã tháo dỡ, vẽ hai khu đang xây dựng và bỏ các lối đi chạy qua công trường.
Toạ độ tính bằng mét từ góc tây bắc khuôn viên, dò bằng mắt trên ảnh, sai số vài mét.

Cách dùng: python tools/doi-chieu-ve-tinh.py   (sửa trực tiếp campus.js, chạy một lần sau khi dựng lại dữ liệu)
"""
import json, math, pathlib

F = pathlib.Path(__file__).resolve().parent.parent / 'campus.js'
ZONES = [
    [[55, 184], [73, 186], [78, 185.5], [124, 201.5], [126, 208], [120, 221], [103, 219], [96, 229], [89, 243], [77, 252], [70, 257], [45, 263], [33, 252], [33, 235], [38, 216], [47, 209]],
    [[104, 235], [122, 238], [135, 243], [146, 258], [138, 287], [122, 281], [127, 268], [101, 258], [100, 246]],
]

def ins(p, poly):
    x, y = p; c = False
    for i in range(len(poly)):
        x1, y1 = poly[i]; x2, y2 = poly[(i + 1) % len(poly)]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c
inz = lambda p: any(ins(p, z) for z in ZONES)

t = F.read_text(encoding='utf-8'); a, b = t.index('[', t.index('CAMPUS')), t.rindex(']') + 1
data = json.loads(t[a:b]); d = next(c for c in data if c['id'] == 'thong-nhat')
assert 'z' not in d, 'campus.js đã được đối chiếu'

bld = []
for x in d['bld']:
    r = x['r'][0]; mid = [sum(p[i] for p in r) / len(r) for i in (0, 1)]
    if len(r) == 8 and inz(mid): continue                                  # khối phía nam đã tháo dỡ
    x['r'] = [q[:11] + q[-1:] if q[0] == [62.1, 177.8] else q for q in x['r'] if q[0] != [59.8, 191.7]]  # cánh phía nam của khối trung tâm
    if r[0] == [101.8, 261.1]: x['r'] = [[r[0], [124.5, 269.3], [119.3, 284.7]] + r[10:]]             # chỉ còn phần phía tây
    bld.append(x)
d['bld'] = bld; d['z'] = ZONES

# bỏ lối đi chạy qua công trường, giữ phần còn nối với cổng chính
lerp = lambda p, q, k: [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]
V = d['v']; E = [e for e in d['e'] if not any(inz(lerp(V[e[0]], V[e[1]], k / 10)) for k in range(1, 10))]
adj = {}
for u, w in E: adj.setdefault(u, []).append(w); adj.setdefault(w, []).append(u)
seen, st = set(), [d['poi'][0]['i']]
while st:
    u = st.pop()
    if u not in seen: seen.add(u); st += adj[u]
new = {u: i for i, u in enumerate(sorted(seen))}
for q in d['poi']: assert q['i'] in new, q['n']
d['v'] = [V[u] for u in sorted(seen)]; d['e'] = [[new[u], new[w]] for u, w in E if u in new]
d['poi'] = [{**q, 'i': new[q['i']]} for q in d['poi']]; d['qr'] = [new[u] for u in d['qr'] if u in new]
d['m'] = round(sum(math.dist(d['v'][u], d['v'][w]) for u, w in d['e']))
print(len(d['bld']), 'khối nhà,', d['m'], 'm lối đi,', len(d['v']), 'điểm')
F.write_text(t[:a] + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + t[b:], encoding='utf-8')
