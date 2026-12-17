import { mkdir, readFile, writeFile } from 'node:fs/promises'
const target = new URL('../dist/server/', import.meta.url)
await mkdir(target, { recursive: true })
// Preserve the standalone Worker artifact. These named imports are local only.
// The artifact smoke test compares the bundled and modular handlers.
const parts = []
for(const file of ['gate','opening','evaluate','lab','lab-page','index']){
  const source = await readFile(new URL('../worker/'+file+'.js', import.meta.url),'utf8')
  parts.push(source.replace(/^import \{[^\n]+\} from '\.\/[^']+';?$/gm,'')
    .replace(/^export (?=(function|const) )/gm,''))
}
await writeFile(new URL('index.js',target), parts.join('\n'))
