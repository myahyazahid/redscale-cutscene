import {build} from 'esbuild'
import fs from 'node:fs'
const code=(await build({entryPoints:['tools/inspect.js'],write:false,bundle:true,minify:true})).outputFiles[0].text
fs.writeFileSync('inspect.html',`<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Redscale • Inspeksi</title>
<style>body{background:#101419;color:#c5d7e5;font:15px system-ui;margin:5vh auto;width:min(92%,800px)}b{color:#ffad6d}canvas{display:block;width:100%;margin:18px 0;border-radius:10px}select,button,input{font:inherit;accent-color:#f89f61;padding:5px}#bar{width:95%}</style>
<b>REDSCALE　 /　INSPEKSI GERAK</b><p>Pilih BVH di animations, GLB di characters atau rocketbox-female-adult-02.glb di resources-v01/models untuk ekspresi. Seret untuk orbit.</p><input type=file accept=".glb,.bvh"><select aria-label="Klip"></select> <button id="play" disabled>Putar</button><canvas></canvas><input aria-label="Posisi" id="bar" type="range" min="0" max="1" step="0.001"><output></output><script>${code.replaceAll('</script','<\\/script')}</script></html>`)
