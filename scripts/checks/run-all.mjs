#!/usr/bin/env node

import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {ROOT} from '../lib/templates.mjs'

const CHECKS = [
  'scripts/checks/assert-strict-json.mjs',
  'scripts/checks/assert-exact-template-pins.mjs',
  'scripts/checks/assert-template-screenshots.mjs',
  'scripts/checks/assert-purpose-meta.mjs',
  'scripts/checks/assert-no-data-declaration.mjs',
  'scripts/checks/assert-readme-sections.mjs',
  'scripts/checks/assert-stand-ins.mjs',
  'scripts/catalog/generate-templates-meta.mjs'
]

let failed = 0

for (const check of CHECKS) {
  const args = [path.join(ROOT, check)]
  if (check.endsWith('generate-templates-meta.mjs')) args.push('--check')

  const result = spawnSync(process.execPath, args, {stdio: 'inherit'})
  if (result.status !== 0) failed++
}

if (failed) {
  console.error(`check: ${failed} of ${CHECKS.length} checks failed`)
  process.exit(1)
}

console.log(`check: all ${CHECKS.length} checks passed`)
