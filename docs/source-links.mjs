import path from 'node:path'
import { fromMarkdown } from 'mdast-util-from-markdown'
import { visit } from 'unist-util-visit'

// Run before both Rspress renderers so HTML and the downloadable Markdown
// agree. Leave links in the checkout and code examples untouched.
export default function sourceLinks(source) {
  if (!source.includes('../../')) return source

  const repository = process.env.DOCS_REPOSITORY?.replace(/\/$/, '')
  const ref = process.env.DOCS_REF || 'main'
  const changes = []
  visit(fromMarkdown(source), 'link', ({ url, position, children }) => {
    if (!url.startsWith('../../')) return
    const file = path.resolve(path.dirname(this.resourcePath), url)
    const relative = path.relative(import.meta.dirname, file).replaceAll('\\', '/')
    if (!relative.startsWith('../') || relative.startsWith('../../')) return

    const target = relative.slice(3) + (url.endsWith('/') ? '/' : '')
    const label = children.length
      ? source.slice(children[0].position.start.offset, children.at(-1).position.end.offset)
      : target
    const kind = target.endsWith('/') ? 'tree' : 'blob'
    const code = '`' + target + '`'
    const text = repository
      ? '[' + label + '](' + [repository, kind, ref, target].join('/') + ')'
      : target.endsWith(label) ? code : label + '（' + code + '）'
    changes.push({ start: position.start.offset, end: position.end.offset, text })
  })
  for (const { start, end, text } of changes.reverse()) {
    source = source.slice(0, start) + text + source.slice(end)
  }
  return source
}
