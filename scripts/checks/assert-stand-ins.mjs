#!/usr/bin/env node

import fs from 'node:fs'
import path from 'node:path'
import {requireTemplates} from '../lib/templates.mjs'
import {missingSampleLabel, standInRefusal} from '../lib/stand-in-refusal.mjs'

const meta = JSON.parse(fs.readFileSync('templates-meta.json', 'utf8'))

// The catalog names one page and one address. Any other page in the folder has
// no address of its own, so it is held to the rules for a real site.
function addressOf(dir, file) {
  const entry = meta.templates.find((t) => t.slug === path.basename(dir))

  const pages = [entry, ...(entry?.moreStandIns ?? [])]

  return pages.find((page) => path.basename(page?.standIn ?? '') === file)?.standInUrl
}

function atInventedSite(address) {
  return Boolean(address) && new URL(address).hostname.endsWith('.northwind.example')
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
    const address = addressOf(dir, file)
    const refusal =
      standInRefusal(html, address) ??
      (atInventedSite(address) ? null : missingSampleLabel(html))

    if (refusal) {
      problems.push(`${path.basename(dir)}/stand-in/${file}: ${refusal}`)
    }
  }
}

if (problems.length) {
  console.error(
    `assert-stand-ins: ${problems.length} problems:\n` +
      problems.map((p) => `  - ${p}`).join('\n') +
      '\nA stand-in page loads nothing: no scripts, no outside addresses, and links only to fragments. At a real site\'s address it holds no form or sign-in field, and opens with the sample-note line.'
  )
  process.exit(1)
}

console.log(`assert-stand-ins: ${pages} stand-in pages load nothing from outside`)
