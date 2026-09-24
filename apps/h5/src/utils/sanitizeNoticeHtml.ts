import DOMPurify from 'dompurify'
import { NOTICE_ALLOWED_TAGS, NOTICE_ALLOWED_ATTR, cleanNoticeStyle, isAllowedNoticeHref } from '@qianfo/shared'

DOMPurify.addHook('uponSanitizeAttribute', (_node, attribute) => {
  if (attribute.attrName === 'style') {
    attribute.attrValue = cleanNoticeStyle(attribute.attrValue)
    if (!attribute.attrValue) attribute.keepAttr = false
  } else if (attribute.attrName === 'href' && !isAllowedNoticeHref(attribute.attrValue)) {
    attribute.keepAttr = false
  } else if (['colspan', 'rowspan', 'width'].includes(attribute.attrName)) {
    if (!/^(?:[1-9]\d{0,3}|auto)$/.test(attribute.attrValue)) attribute.keepAttr = false
  }
})

export function sanitizeNoticeHtml(value: string) {
  return DOMPurify.sanitize(value, {
    ALLOWED_TAGS: NOTICE_ALLOWED_TAGS,
    ALLOWED_ATTR: NOTICE_ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
  })
}
