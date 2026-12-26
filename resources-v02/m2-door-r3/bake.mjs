import fs from 'node:fs'
import {createHash} from 'node:crypto'
for(const host of ['a','b']){
 const raw=fs.readFileSync('../m2-door-r2/bake/'+host+'-door.json')
 const bank=JSON.parse(raw),original=bank.takes.acting
 bank.takes={original,candidate:original}
 bank.parent=createHash('sha256').update(raw).digest('hex')
 fs.writeFileSync('bake/'+host+'-door.json',JSON.stringify(bank))
}
