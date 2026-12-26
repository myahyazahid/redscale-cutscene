import fs from 'node:fs'
import assert from 'node:assert/strict'
const get=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''))
const bundle=get('a/manifest.json').bundle
assert.equal(bundle,get('b/manifest.json').bundle)
const lines=['# T11 · Pengukuran pilot','', 'Semua waktu dalam milidetik. Kolom masuk mengukur trigger sampai draw pertama dikirim. Keluar mengukur pemulihan state dan draw game di CPU. Angka FPS adalah jumlah pose unik dibagi durasi naskah. Angka persentil memakai selang waktu antarpose yang diamati lewat requestAnimationFrame. D berarti muat ulang halaman dan H berarti putar ulang di halaman yang sama. Browser dan cache driver tidak dihapus.','']
for(const engine of ['msedge','firefox','chrome']){
 const res=get('evidence/'+engine+'.json')
 assert.equal(res.build,bundle);assert.equal(res.runs.length,3);assert.equal(res.errors.length,0)
 lines.push('**'+engine+' '+res.version+'** · Uji fungsi A → B → A lulus. [Bukti](evidence/'+engine+'.json)','')
 if(engine==='chrome')continue
 const perf=get('evidence/'+engine+'-pace.json')
 assert.equal(perf.build,bundle);assert.equal(perf.runs.length,16);assert.equal(perf.errors.length,0)
 lines.push(perf.runs[0].gpu,'','| Host | Klip | Putar | FPS | p50 | p95 | p99 | Maks | ≥100 | Hilang | Masuk | Keluar | Draw | Segitiga |','|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')
 for(const row of perf.runs){
  const {h,i,id,stats:s,fps,missed,first,end,calls,tris,resolution}=row
  assert.deepEqual(resolution,[1280,720]);assert(end.state.control&&end.loads===end.releases&&end.active===0)
  lines.push('| '+[h,id,i?'H'+i:'D',fps.toFixed(2),s.p50,s.p95,s.p99,s.max,s.stall,missed,first.toFixed(1),end.exitMs.toFixed(1),calls,tris].join(' | ')+' |')
 }
 const counts=perf.runs.filter(r=>r.h==='b'&&r.id==='door').map(r=>r.indices.filter(f=>f>=129&&f<=133).length)
 lines.push('','Pintu B, jumlah pose 129–133 yang tercatat per putaran dari lima pose yang diharapkan — '+counts.join(', ')+'. [Data tiap frame](evidence/'+engine+'-pace.json)','')
}
lines.push('## Kompositor Edge','', 'Satu pemutaran hangat per kombinasi. Pengukuran memakai akhir event SwapEndToPresentationCompositorFrame yang unik. Jendela meliputi aktivasi ulang film sampai game tampil. Jumlah presentasi dapat berbeda dari jumlah pose. Ulangan Pintu terpisah dilakukan setelah benchmark Firefox selesai.','', '| Run | Host | Film | Jumlah | p50 | p95 | p99 | Maks | ≥100 |','|---|---|---|---|---|---|---|---|---|')
for(const name of ['presentation','isolated']){
 const set=get('evidence/'+name+'.json')
 assert.equal(set.length,name==='presentation'?4:2)
 for(const {h,id,stats:s,build} of set){
  assert.equal(build,bundle);assert(s.count>300)
  lines.push('| '+['['+name+'](evidence/'+name+'.json)',h,id,s.count,...[s.p50,s.p95,s.p99,s.max].map(x=>x.toFixed(2)),s.stalls].join(' | ')+' |')
 }
}
const trace=get('evidence/trace.json')
assert.equal(trace.build,bundle)
const times=[...new Set(trace.trace.filter(x=>x[0]==='SwapEndToPresentationCompositorFrame'&&x[1]==='e'&&x[2]>=0).map(x=>x[2]))].sort((a,b)=>a-b)
lines.push('','Pada [penelusuran khusus](evidence/trace.json) di sekitar detik 4,3 tercatat '+times.length+' presentasi setelah penanda awal. Jeda terbesar '+Math.max(...times.slice(1).map((t,i)=>t-times[i])).toFixed(2)+' ms. Long task yang teramati sebanyak '+trace.stalls.length+'.')
fs.writeFileSync('metrics.md',lines.join('\n')+'\n')
