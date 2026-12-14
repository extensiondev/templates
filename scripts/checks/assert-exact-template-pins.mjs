#!/usr/bin/env node

import path from 'node:path'
import {ROOT, readJson, requireTemplates, walk} from '../lib/templates.mjs'

const FIELDS = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
  'optionalDependencies'
]
const EXACT = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/
const LOCAL = /^(workspace|file|link):/

const manifests = [path.join(ROOT, 'package.json')]

for (const dir of requireTemplates('assert-exact-template-pins')) {
  walk(dir, (file, name) => {
    if (name === 'package.json') manifests.push(file)
  })
}

const ranged = []

for (const file of manifests) {
  const pkg = readJson(file)

  for (const field of FIELDS) {
    for (const [name, spec] of Object.entries(pkg[field] || {})) {
      if (EXACT.test(spec) || LOCAL.test(spec)) continue

      ranged.push(`  ${path.relative(ROOT, file)} ${field}.${name}: ${spec}`)
    }
  }
}

const rootCli = readJson(path.join(ROOT, 'package.json')).devDependencies
  ?.extension

for (const file of manifests.slice(1)) {
  const cli = readJson(file).devDependencies?.extension

  if (cli && cli !== rootCli) {
    ranged.push(
      `  ${path.relative(ROOT, file)} devDependencies.extension: ${cli} differs from the root pin ${rootCli}`
    )
  }
}

if (ranged.length) {
  console.error(
    `assert-exact-template-pins: ${ranged.length} dependencies are not pinned exactly:\n` +
      ranged.join('\n') +
      '\nPin each one to an exact version, so a release reaches the templates only through a pull request.'
  )
  process.exit(1)
}

console.log(
  `assert-exact-template-pins: ${manifests.length} package.json files pin every dependency exactly`
)
