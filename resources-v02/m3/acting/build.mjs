import {build} from 'esbuild'
import fs from 'node:fs'
const js=(await build({entryPoints:['studio.js'],bundle:true,minify:true,write:false})).outputFiles[0].text
fs.writeFileSync('index.html',fs.readFileSync('studio.html','utf8').replace('/*BUNDLE*/',()=>js.replaceAll('</script','<\/script')))
