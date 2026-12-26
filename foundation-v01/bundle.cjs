const fs=require('node:fs'),path=require('node:path'),modules=path.resolve(process.argv[2]||'node_modules'),kit=path.resolve(process.argv[3]||'../resources-v01')
process.chdir(__dirname)
const result=require(modules+'/esbuild').buildSync({absWorkingDir:modules,stdin:{contents:fs.readFileSync('review.js','utf8'),resolveDir:modules},bundle:true,format:'iife',minify:true,nodePaths:[modules],write:false})
fs.writeFileSync('review.bundle.js',result.outputFiles[0].contents)
const packs=[[kit+'/models/rocketbox-female-adult-02.glb','rocketbox/rocketbox-anims-female.glb'],['kinemiq/KinemIQ_Mannequin.glb',...fs.readdirSync('kinemiq/GLB').filter(n=>n.endsWith('.glb')).sort().map(n=>'kinemiq/GLB/'+n)],[kit+'/models/studio-accad.glb']]
fs.writeFileSync('data.js','window.packs='+JSON.stringify(packs.map(group=>group.map(f=>fs.readFileSync(f,'base64')))))