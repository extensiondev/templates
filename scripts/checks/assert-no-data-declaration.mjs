#!/usr/bin/env node

import path from 'node:path'
import {ROOT, readJson, requireTemplates, walk} from '../lib/templates.mjs'

const KEY = 'data_collection_permissions'
const offenders = []
let manifests = 0

function findKey(value, trail) {
  if (!value || typeof value !== 'object') return []

  const hits = []

  for (const [key, child] of Object.entries(value)) {
    const next = [...trail, key]

    if (key === KEY) hits.push(next.join('.'))

    hits.push(...findKey(child, next))
  }

  return hits
}

for (const dir of requireTemplates('assert-no-data-declaration')) {
  walk(dir, (file, name) => {
    if (!/^manifest.*\.json$/.test(name)) return

    manifests++

    for (const hit of findKey(readJson(file), [])) {
      offenders.push(`${path.relative(ROOT, file)}: ${hit}`)
    }
  })
}

if (manifests === 0) {
  console.error(
    'assert-no-data-declaration: scanned no manifests. The scan stopped matching.'
  )
  process.exit(1)
}

if (offenders.length) {
  console.error(
    `assert-no-data-declaration: ${offenders.length} template manifests declare ${KEY}:\n` +
      offenders.map((line) => `  ${line}`).join('\n') +
      '\nRemove the key and keep the rest of browser_specific_settings. Templates ship no data declaration: the owner declares it to Mozilla.'
  )
  process.exit(1)
}

console.log(
  `assert-no-data-declaration: ${manifests} manifests scanned, none declare ${KEY}`
)
