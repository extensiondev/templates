import type {Field} from './recordings'

export type Capture = {title: string; path: string; fields: Field[]}

export type ReplayResult = {filled: number; missing: number}

export function captureFields(
  fieldSelector: string,
  skippedTypes: string[]
): Capture {
  const isUnique = (selector: string) => {
    try {
      return document.querySelectorAll(selector).length === 1
    } catch {
      return false
    }
  }

  const cssPath = (element: Element) => {
    const parts: string[] = []
    let node: Element | null = element

    while (node && node !== document.body) {
      if (node.id && isUnique(`#${CSS.escape(node.id)}`)) {
        parts.unshift(`#${CSS.escape(node.id)}`)
      } else {
        const tag = node.localName
        const siblings: Element[] = node.parentElement
          ? [...node.parentElement.children].filter((c) => c.localName === tag)
          : []

        parts.unshift(
          siblings.length > 1
            ? `${tag}:nth-of-type(${siblings.indexOf(node) + 1})`
            : tag
        )
      }

      const path = parts.join(' > ')

      if (isUnique(path)) return path

      node = node.parentElement
    }

    return `body > ${parts.join(' > ')}`
  }

  const selectorFor = (element: Element) => {
    if (element.id) {
      const byId = `#${CSS.escape(element.id)}`

      if (isUnique(byId)) return byId
    }

    const name = element.getAttribute('name')

    if (name) {
      let byName = `${element.localName}[name="${CSS.escape(name)}"]`

      if (
        element instanceof HTMLInputElement &&
        (element.type === 'radio' || element.type === 'checkbox')
      ) {
        byName += `[value="${CSS.escape(element.value)}"]`
      }

      if (isUnique(byName)) return byName
    }

    return cssPath(element)
  }

  const fields: Field[] = []

  for (const element of document.querySelectorAll(fieldSelector)) {
    if (element instanceof HTMLInputElement) {
      if (skippedTypes.includes(element.type)) continue

      const selector = selectorFor(element)

      if (element.type === 'checkbox' || element.type === 'radio') {
        fields.push({selector, kind: 'checked', checked: element.checked})
      } else {
        fields.push({selector, kind: 'value', value: element.value})
      }
    } else if (element instanceof HTMLSelectElement && element.multiple) {
      fields.push({
        selector: selectorFor(element),
        kind: 'multiple',
        values: [...element.selectedOptions].map((option) => option.value)
      })
    } else if (
      element instanceof HTMLSelectElement ||
      element instanceof HTMLTextAreaElement
    ) {
      fields.push({
        selector: selectorFor(element),
        kind: 'value',
        value: element.value
      })
    }
  }

  return {title: document.title, path: location.pathname, fields}
}

export function replayFields(origin: string, fields: Field[]): ReplayResult {
  if (location.origin !== origin) return {filled: 0, missing: fields.length}

  const fire = (element: Element) => {
    element.dispatchEvent(new Event('input', {bubbles: true}))
    element.dispatchEvent(new Event('change', {bubbles: true}))
  }

  let filled = 0
  let missing = 0

  for (const field of fields) {
    const element = document.querySelector(field.selector)

    if (!element) {
      missing++
      continue
    }

    if (field.kind === 'checked' && element instanceof HTMLInputElement) {
      const turnsOn = field.checked || element.type === 'checkbox'

      if (element.checked !== field.checked && turnsOn) element.click()
    } else if (
      field.kind === 'multiple' &&
      element instanceof HTMLSelectElement
    ) {
      for (const option of element.options) {
        option.selected = field.values.includes(option.value)
      }
      fire(element)
    } else if (field.kind === 'value') {
      const setter = Object.getOwnPropertyDescriptor(
        Object.getPrototypeOf(element),
        'value'
      )?.set

      if (!setter) {
        missing++
        continue
      }

      setter.call(element, field.value)
      fire(element)
    } else {
      missing++
      continue
    }

    filled++
  }

  return {filled, missing}
}
