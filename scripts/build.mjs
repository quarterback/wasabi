import { mkdir, copyFile } from 'node:fs/promises'
const target = new URL('../dist/server/', import.meta.url)
await mkdir(target, { recursive: true })
await copyFile(new URL('../worker/index.js', import.meta.url), new URL('index.js', target))
