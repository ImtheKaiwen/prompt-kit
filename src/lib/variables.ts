export function extractVariables(content: string): string[] {
  const matches = content.match(/\{\{([a-zA-Z0-9_\s-]+)\}\}/g)
  if (!matches) return []

  const unique = new Set<string>()
  for (const m of matches) {
    const varName = m.replace(/^\{\{\s*/, '').replace(/\s*\}\}$/, '').trim()
    if (varName) {
      unique.add(varName)
    }
  }
  return Array.from(unique)
}

export function replaceVariables(
  content: string,
  values: Record<string, string>
): string {
  let result = content
  for (const [key, val] of Object.entries(values)) {
    const regex = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, 'g')
    result = result.replace(regex, val)
  }
  return result
}
