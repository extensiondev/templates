export type Scope = 'selection' | 'article'

export type Clip = {title: string; url: string; markdown: string}

export function clipPage(
  scope: Scope,
  articleSelectors: string[],
  skipSelectors: string[]
): Clip {
  const skip = skipSelectors.join(',')

  function inline(text: string) {
    return text.replace(/\s+/g, ' ')
  }

  function children(node: Node, depth: number): string {
    return Array.from(node.childNodes)
      .map((child) => convert(child, depth))
      .join('')
  }

  function convert(node: Node, depth: number): string {
    if (node.nodeType === Node.TEXT_NODE) return inline(node.textContent ?? '')
    if (node.nodeType !== Node.ELEMENT_NODE) return ''

    const el = node as HTMLElement

    if (el.matches(skip)) return ''

    const tag = el.tagName.toLowerCase()
    const inner = () => children(el, depth).trim()

    switch (tag) {
      case 'h1':
      case 'h2':
      case 'h3':
      case 'h4':
      case 'h5':
      case 'h6':
        return `\n\n${'#'.repeat(Number(tag[1]))} ${inner()}\n\n`
      case 'p':
        return `\n\n${inner()}\n\n`
      case 'br':
        return '  \n'
      case 'hr':
        return '\n\n---\n\n'
      case 'strong':
      case 'b':
        return inner() ? `**${inner()}**` : ''
      case 'em':
      case 'i':
        return inner() ? `_${inner()}_` : ''
      case 'code':
        return el.closest('pre') ? el.textContent ?? '' : `\`${el.textContent ?? ''}\``
      case 'pre':
        return `\n\n\`\`\`\n${(el.textContent ?? '').replace(/\n$/, '')}\n\`\`\`\n\n`
      case 'blockquote':
        return `\n\n${inner()
          .split('\n')
          .map((line) => `> ${line}`)
          .join('\n')}\n\n`
      case 'a': {
        const href = (el as HTMLAnchorElement).href
        const text = inner()

        return href && text && !href.startsWith('javascript:') ? `[${text}](${href})` : text
      }
      case 'img': {
        const src = (el as HTMLImageElement).src

        return src ? `![${(el as HTMLImageElement).alt}](${src})` : ''
      }
      case 'ul':
      case 'ol': {
        const items = Array.from(el.children).filter((li) => li.tagName === 'LI')
        const pad = '  '.repeat(depth)
        const lines = items.map((li, index) => {
          const bullet = tag === 'ol' ? `${index + 1}.` : '-'

          return `${pad}${bullet} ${children(li, depth + 1).trim()}`
        })

        return `\n\n${lines.join('\n')}\n\n`
      }
      case 'table': {
        const rows = Array.from((el as HTMLTableElement).rows).map((row) =>
          Array.from(row.cells).map((cell) =>
            children(cell, depth).trim().replace(/\|/g, '\\|')
          )
        )

        if (!rows.length) return ''

        const head = `| ${rows[0].join(' | ')} |`
        const rule = `| ${rows[0].map(() => '---').join(' | ')} |`
        const body = rows.slice(1).map((cells) => `| ${cells.join(' | ')} |`)

        return `\n\n${[head, rule, ...body].join('\n')}\n\n`
      }
      default:
        return children(el, depth)
    }
  }

  function tidy(markdown: string) {
    return markdown
      .replace(/[ \t]+\n/g, (match) => (match.startsWith('  ') ? '  \n' : '\n'))
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  }

  let root: Node | null = null
  const selection = window.getSelection()

  if (scope === 'selection' && selection && !selection.isCollapsed) {
    const holder = document.createElement('div')

    for (let i = 0; i < selection.rangeCount; i++) {
      holder.append(selection.getRangeAt(i).cloneContents())
    }

    root = holder
  }

  if (scope === 'selection' && !root) {
    return {title: document.title, url: location.href, markdown: ''}
  }

  if (!root) {
    root =
      articleSelectors
        .map((selector) => document.querySelector(selector))
        .find((found) => found && (found.textContent ?? '').trim().length > 200) ??
      document.body
  }

  return {title: document.title, url: location.href, markdown: tidy(convert(root, 0))}
}

export function withSource(clip: Clip) {
  return `# ${clip.title}\n\nSource: ${clip.url}\n\n${clip.markdown}\n`
}

export function fileName(title: string) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)

  return `${base || 'clip'}.md`
}
