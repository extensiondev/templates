#!/usr/bin/env node

import fs from 'node:fs'
import path from 'node:path'
import {requireTemplates} from '../lib/templates.mjs'
import {standInRefusal} from '../lib/stand-in-refusal.mjs'

const problems = []
let pages = 0

for (const dir of requireTemplates('assert-stand-ins')) {
  const folder = path.join(dir, 'stand-in')

  if (!fs.existsSync(folder)) continue

  for (const file of fs.readdirSync(folder)) {
    if (!file.endsWith('.html')) continue

    pages++
    const refusal = standInRefusal(fs.readFileSync(path.join(folder, file), 'utf8'))

    if (refusal) {
      problems.push(`${path.basename(dir)}/stand-in/${file} ${refusal}`)
    }
  }
}

if (problems.length) {
  console.error(
    `assert-stand-ins: ${problems.length} problems:\n` +
      problems.map((p) => `  - ${p}`).join('\n') +
      '\nA stand-in page loads nothing: no scripts, no outside addresses, and links only to fragments.'
  )
  process.exit(1)
}

console.log(`assert-stand-ins: ${pages} stand-in pages load nothing from outside`)
