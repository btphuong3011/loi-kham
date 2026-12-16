"""Dựng khuôn viên bệnh viện từ dữ liệu OpenStreetMap (© OpenStreetMap contributors, ODbL).

Cách dùng: python tools/dung-ban-do.py <tệp Overpass JSON> "<tên bệnh viện trong OSM>" <mã> > đoạn JSON
Kết quả gồm ranh giới, khối nhà, đồ thị lối đi và vị trí đề xuất dán mã QR (các điểm rẽ, cổng).
Chỉ dựng phần ngoài trời; sơ đồ từng tầng phải do bệnh viện cung cấp và xác nhận.
"""
import json, math, sys

def ins(p, poly):
    x, y = p; c = False
    for i in range(len(poly)):
        x1, y1 = poly[i]; x2, y2 = poly[(i + 1) % len(poly)]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: c = not c
    return c

def build(path, name):
    E = json.load(open(path, encoding='utf-8'))['elements']
    hosp = max((e for e in E if e['type'] == 'way' and e.get('tags', {}).get('amenity') == 'hospital' and e['tags'].get('name') == name), key=lambda e: len(e['geometry']))
    ring = [(g['lon'], g['lat']) for g in hosp['geometry']]
    lon0 = min(p[0] for p in ring); lat1 = max(p[1] for p in ring)
    kx = 111320 * math.cos(math.radians(lat1)); ky = 110574
    P = lambda g: (round((g['lon'] - lon0) * kx, 1), round((lat1 - g['lat']) * ky, 1))
    R = [P(g) for g in hosp['geometry']]
    mid = lambda r: (sum(p[0] for p in r) / len(r), sum(p[1] for p in r) / len(r))
    bld = []
    for e in E:
        t = e.get('tags', {})
        if 'building' not in t: continue
        rs = [[P(a) for a in e['geometry']][:-1]] if e['type'] == 'way' else [[P(a) for a in m['geometry']][:-1] for m in e['members'] if m.get('geometry')]
        if rs and ins(mid(rs[0]), R): bld.append({'n': t.get('name'), 'r': rs})
    V, adj = {}, {}
    for e in E:
        t = e.get('tags', {})
        if e['type'] != 'way' or t.get('highway') not in ('footway', 'service', 'path', 'pedestrian', 'steps', 'living_street'): continue
        ids = list(zip(e.get('nodes') or [(g['lat'], g['lon']) for g in e['geometry']], [P(g) for g in e['geometry']]))
        ok = [ins(p, R) for _, p in ids]
        if sum(ok) < 2 or sum(ok) / len(ok) < .4: continue
        for (a, pa), (b, pb), oa, ob in zip(ids, ids[1:], ok, ok[1:]):
            if not (oa and ob): continue
            V[a] = pa; V[b] = pb; d = math.dist(pa, pb)
            adj.setdefault(a, {})[b] = d; adj.setdefault(b, {})[a] = d
    seen, best = set(), []
    for s in V:
        if s in seen: continue
        st, comp = [s], []
        while st:
            u = st.pop()
            if u in seen: continue
            seen.add(u); comp.append(u); st += list(adj[u])
        if len(comp) > len(best): best = comp
    idx = {n: i for i, n in enumerate(best)}
    edges = sorted({tuple(sorted((idx[a], idx[b]))) for a in best for b in adj[a]})
    v = [V[n] for n in best]
    # gộp các ngã rẽ cách nhau dưới 12 m thành một điểm dán mã
    qr = []
    for i, n in enumerate(best):
        if len(adj[n]) >= 3 and all(math.dist(v[i], v[j]) > 12 for j in qr): qr.append(i)
    return {'ring': R, 'bld': bld, 'v': v, 'e': edges, 'qr': qr, 'm': round(sum(math.dist(v[a], v[b]) for a, b in edges))}

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    json.dump(build(sys.argv[1], sys.argv[2]), sys.stdout, ensure_ascii=False, separators=(',', ':'))
