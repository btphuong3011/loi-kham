from pathlib import Path
import re,base64
p=Path(__file__).resolve().parent.parent
(p/'dist').mkdir(exist_ok=True)
def b64(f):return base64.b64encode((p/f).read_bytes()).decode()
h=(p/'index.html').read_text(encoding='utf-8').replace('?v=1712b','').replace('<link rel="stylesheet" href="style.css">','<style>'+(p/'style.css').read_text(encoding='utf-8')+'</style>')
h=re.sub(r"vendor/[a-z0-9-]+\.woff2",lambda m:'data:font/woff2;base64,'+b64(m[0]),h)
def inc(m):
  return '<script>\n'+(p/m[1]).read_text(encoding='utf8').replace('</script','<\\/script')+'\n</script>'
h=h.replace('<script src="app.js">',"""<script>
(() => {
const bytes = s => Uint8Array.from(atob(s),ch=>ch.charCodeAt(0));
const src = s => URL.createObjectURL(new Blob([bytes(core),'\\n;self.importScripts=(url)=>{if(!url.endsWith("/lk-core.js")) throw Error("Unexpected OCR import")};\\n', 'self.fetch=async url=>{if(!String(url).endsWith("vie.traineddata.gz")) throw Error("offline");return new Response(Uint8Array.from(atob("'+lang+'"),c=>c.charCodeAt(0)));};',bytes(s)],{type:'text/javascript'}));
const core='"""+b64('vendor/tesseract-core-lstm.wasm.js')+"""';
const lang='"""+b64('vendor/vie.traineddata.gz')+"""';
window.LKOffline={bytes,worker:src('"""+b64('vendor/worker.min.js')+"""'),core:'lk-core.js',slip:'"""+b64("mau/phieu-chi-dinh.png")+"""'};
})();
</script>
<script src="app.js">""")
h=re.sub('<script src="([^"]+)"></script>',inc,h)
h=h.replace('Nguyên mẫu dự thi, dùng bệnh viện mẫu và dữ liệu giả lập.', 'Bản ngoại tuyến. Dữ liệu giả lập, chỉ dùng để trình diễn.').replace("if (patient) save();", "if (patient) save();")
(p/'dist'/'05 - Loi Kham offline.html').write_text(h,encoding="utf-8")
