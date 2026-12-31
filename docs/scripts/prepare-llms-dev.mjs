import { copyFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const docsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
await mkdir(path.join(docsDir, 'public', 'en'), { recursive: true })
for (const file of ['llms.txt', 'llms-full.txt', 'en/llms.txt', 'en/llms-full.txt']) {
  await copyFile(path.join(docsDir, 'doc_build', file), path.join(docsDir, 'public', file))
}
