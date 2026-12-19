#!/usr/bin/env node

import fs from 'node:fs'
import path from 'node:path'
import {
  purposeMetaProblems,
  readJson,
  requireTemplates
} from '../lib/templates.mjs'

const problems = []
const dirs = requireTemplates('assert-purpose-meta')

for (const dir of dirs) {
  const slug = path.basename(dir)
  const file = path.join(dir, 'template.meta.json')

  if (!fs.existsSync(file)) {
    problems.push(`${slug}: template.meta.json is missing`)
    continue
  }

  for (const problem of purposeMetaProblems(dir, readJson(file))) {
    problems.push(`${slug}: ${problem}`)
  }
}

if (problems.length) {
  console.error(
    `assert-purpose-meta: ${problems.length} problems:\n` +
      problems.map((p) => `  - ${p}`).join('\n')
  )
  process.exit(1)
}

console.log(
  `assert-purpose-meta: ${dirs.length} templates carry purpose, makeItYours, selectors, standIn, target, shelf and builtWith`
)
