#!/usr/bin/env node

import fs from 'node:fs'
import path from 'node:path'
import {readJson, requireTemplates} from '../lib/templates.mjs'

const problems = []
const dirs = requireTemplates('assert-readme-sections')

function hasHeading(readme, title) {
  return new RegExp(`^#{2,3}\\s+${title}\\s*$`, 'im').test(readme)
}

for (const dir of dirs) {
  const slug = path.basename(dir)
  const readmePath = path.join(dir, 'README.md')

  if (!fs.existsSync(readmePath)) {
    problems.push(`${slug}: README.md is missing`)
    continue
  }

  const readme = fs.readFileSync(readmePath, 'utf8')
  const metaPath = path.join(dir, 'template.meta.json')
  const shelf = fs.existsSync(metaPath) ? readJson(metaPath).shelf : null

  if (!hasHeading(readme, 'What to change first')) {
    problems.push(`${slug}: README.md has no "What to change first" section`)
  }

  if (shelf !== 'theme' && !hasHeading(readme, 'What it can read')) {
    problems.push(`${slug}: README.md has no "What it can read" section`)
  }
}

if (problems.length) {
  console.error(
    `assert-readme-sections: ${problems.length} problems:\n` +
      problems.map((p) => `  - ${p}`).join('\n') +
      '\nEvery README says what to change first, and every purpose template says what it can read.'
  )
  process.exit(1)
}

console.log(
  `assert-readme-sections: ${dirs.length} READMEs carry their required sections`
)
