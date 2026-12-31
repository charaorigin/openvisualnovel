import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const docsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const utf8Bom = Buffer.from([0xef, 0xbb, 0xbf])

for (const file of ['llms.txt', 'llms-full.txt', 'en/llms.txt', 'en/llms-full.txt']) {
  const filePath = path.join(docsDir, 'doc_build', file)
  const content = await readFile(filePath)
  if (!content.subarray(0, 3).equals(utf8Bom)) {
    await writeFile(filePath, Buffer.concat([utf8Bom, content]))
  }
}
