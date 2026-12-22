import { build } from 'esbuild'
import { mkdir, copyFile, cp } from 'node:fs/promises'
await mkdir('dist', {recursive:true})
await cp('assets','dist/assets',{recursive:true})
for(const f of ['index.html','style.css']) await copyFile(f,'dist/'+f)
await build({entryPoints:['scene.js'],outfile:'dist/scene.js',bundle:true,format:'esm',platform:'browser',target:'es2020',minify:true,legalComments:'eof'})
