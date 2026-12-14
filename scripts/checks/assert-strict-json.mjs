#!/usr/bin/env node

import fs from 'node:fs'
import path from 'node:path'
import {ROOT, walk} from '../lib/templates.mjs'

const bad = []
let checked = 0

walk(ROOT, (file, name) => {
  if (!name.endsWith('.json')) return

  checked++
  const raw = fs.readFileSync(file, 'utf8').replace(/^﻿/, '')

  try {
    JSON.parse(raw)
  } catch (err) {
    bad.push(`${path.relative(ROOT, file)}: ${err.message}`)
  }
})

if (bad.length) {
  console.error(
    `assert-strict-json: ${bad.length} of ${checked} .json files are not strict JSON:\n` +
      bad.map((line) => `  ${line}`).join('\n') +
      '\nQuote keys and drop comments and trailing commas. JSONC and JSON5 are not allowed in this repo.'
  )
  process.exit(1)
}

console.log(`assert-strict-json: ${checked} .json files parse as strict JSON`)
