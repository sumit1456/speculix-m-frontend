import {build} from 'vite'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

await build({
  logLevel:'error',
  build:{
    ssr:'scripts/template.tsx',
    outDir:'node_modules/.tmp/speculix-template',
    copyPublicDir:false,
    rollupOptions:{output:{entryFileNames:'template.mjs'}}
  }
})
const {renderSample}=await import('../node_modules/.tmp/speculix-template/template.mjs')
const html=renderSample()
assert.match(html,/64<\/strong>/)
assert.match(html,/A4 landscape/)
assert.match(html,/Financial literacy/)
assert.doesNotMatch(html,/<script|<link/)
assert.doesNotMatch(renderSample('<img onerror="alert(1)">'),/<img/)
await writeFile('dist/report-template.html',html)
