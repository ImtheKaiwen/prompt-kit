import { Prompt } from '../types/prompt'

export interface ParsedMarkdownPrompt {
  title: string
  content: string
  category?: string
}

/**
 * Parses markdown file content and extracts title, category, and body.
 * Supports YAML frontmatter (---) or # Header 1 fallback.
 */
export function parseMarkdownPrompt(fileName: string, rawContent: string): ParsedMarkdownPrompt {
  const content = rawContent.replace(/\r\n/g, '\n').trim()
  let title = fileName.replace(/\.[^/.]+$/, '').trim() // default from filename
  let category: string | undefined = undefined
  let body = content

  // 1. Check for YAML frontmatter
  if (content.startsWith('---')) {
    const secondDelim = content.indexOf('\n---', 3)
    if (secondDelim !== -1) {
      const frontmatter = content.substring(3, secondDelim).trim()
      body = content.substring(secondDelim + 4).trim()

      // Parse simple YAML key: values
      for (const line of frontmatter.split('\n')) {
        const colonIdx = line.indexOf(':')
        if (colonIdx !== -1) {
          const key = line.substring(0, colonIdx).trim().toLowerCase()
          const val = line.substring(colonIdx + 1).trim().replace(/^['"](.*)['"]$/, '$1')
          if (key === 'title' && val) title = val
          if ((key === 'category' || key === 'tag') && val) category = val
        }
      }
    }
  }

  // 2. If title is still default, look for leading # Header
  if (body.startsWith('# ')) {
    const newlineIdx = body.indexOf('\n')
    if (newlineIdx !== -1) {
      const headerTitle = body.substring(2, newlineIdx).trim()
      if (headerTitle) {
        title = headerTitle
        body = body.substring(newlineIdx + 1).trim()
      }
    } else {
      title = body.substring(2).trim()
      body = ''
    }
  }

  return {
    title: title || 'Untitled Prompt',
    content: body || content,
    category,
  }
}

/**
 * Combines multiple prompts in a specific ordered sequence.
 */
export function combinePrompts(
  prompts: Prompt[],
  options?: { includeTitle?: boolean; separator?: string }
): string {
  const { includeTitle = true, separator = '\n\n---\n\n' } = options || {}

  return prompts
    .map((p, idx) => {
      let part = ''
      if (includeTitle) {
        part += `### [${idx + 1}] ${p.title}\n\n`
      }
      part += p.content.trim()
      return part
    })
    .join(separator)
}
