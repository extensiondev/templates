#!/usr/bin/env node

import fs from 'node:fs'
import path from 'node:path'
import {requireTemplates} from '../lib/templates.mjs'
import {
  missingSampleLabel,
  signInRefusal,
  standInRefusal
} from '../lib/stand-in-refusal.mjs'

const meta = JSON.parse(fs.readFileSync('templates-meta.json', 'utf8'))

// A page at an invented .example address can hold a form, because no real
// site's sign-in can be copied there.
function onInventedSite(dir) {
  const entry = meta.templates.find((t) => t.slug === path.basename(dir))

  return Boolean(
    entry?.standInUrl && new URL(entry.standInUrl).hostname.endsWith('.example')
  )
}

const problems = []
let pages = 0

for (const dir of requireTemplates('assert-stand-ins')) {
  const folder = path.join(dir, 'stand-in')

  if (!fs.existsSync(folder)) continue

  for (const file of fs.readdirSync(folder)) {
    if (!file.endsWith('.html')) continue

    pages++
    const html = fs.readFileSync(path.join(folder, file), 'utf8')
    const refusal =
      standInRefusal(html) ??
      (onInventedSite(dir) ? null : signInRefusal(html) ?? missingSampleLabel(html))

    if (refusal) {
      problems.push(`${path.basename(dir)}/stand-in/${file} ${refusal}`)
    }
  }
}

if (problems.length) {
  console.error(
    `assert-stand-ins: ${problems.length} problems:\n` +
      problems.map((p) => `  - ${p}`).join('\n') +
      '\nA stand-in page loads nothing: no scripts, no outside addresses, and links only to fragments. At a real site\'s address it also holds no form or sign-in field, and opens with the sample-note line.'
  )
  process.exit(1)
}

console.log(`assert-stand-ins: ${pages} stand-in pages load nothing from outside`)
