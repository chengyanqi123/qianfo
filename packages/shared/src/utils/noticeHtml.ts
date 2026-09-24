export const NOTICE_ALLOWED_TAGS = [
  'p',
  'br',
  'div',
  'span',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'del',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'li',
  'blockquote',
  'pre',
  'code',
  'hr',
  'a',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'colgroup',
  'col',
]

export const NOTICE_ALLOWED_ATTR = ['href', 'style', 'colspan', 'rowspan', 'width']

export function isAllowedNoticeHref(value: string) {
  return /^(?:https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(value.trim())
}

export function cleanNoticeStyle(value: string) {
  const safe: string[] = []
  for (const declaration of value.split(';')) {
    const separator = declaration.indexOf(':')
    if (separator < 0) continue
    const property = declaration.slice(0, separator).trim().toLowerCase()
    const setting = declaration
      .slice(separator + 1)
      .trim()
      .toLowerCase()

    if (
      (property === 'color' || property === 'background-color') &&
      /^(?:#[\da-f]{3,8}|rgba?\([\d\s.,%]+\)|transparent)$/i.test(setting)
    ) {
      safe.push(`${property}: ${setting}`)
    } else if (property === 'font-size' && /^\d{1,2}px$/.test(setting) && Number.parseInt(setting) <= 72) {
      safe.push(`${property}: ${setting}`)
    } else if (property === 'text-align' && /^(?:left|center|right|justify)$/.test(setting)) {
      safe.push(`${property}: ${setting}`)
    } else if (property === 'line-height' && /^[1-3](?:\.\d)?$/.test(setting)) {
      safe.push(`${property}: ${setting}`)
    } else if ((property === 'text-indent' || property === 'padding-left') && /^[0-8](?:\.\d)?em$/.test(setting)) {
      safe.push(`${property}: ${setting}`)
    }
  }
  return safe.join('; ')
}
