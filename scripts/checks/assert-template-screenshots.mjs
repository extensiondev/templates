#!/usr/bin/env node

import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {ROOT, requireTemplates} from '../lib/templates.mjs'

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

const tracked = new Set(
  execFileSync('git', ['ls-files', '-z', '--', 'templates'], {
    cwd: ROOT,
    encoding: 'utf8'
  })
    .split('\0')
    .filter(Boolean)
)

const problems = []
const dirs = requireTemplates('assert-template-screenshots')

for (const dir of dirs) {
  const relative = path.relative(ROOT, path.join(dir, 'screenshot.png'))
  const file = path.join(ROOT, relative)

  if (!fs.existsSync(file)) {
    problems.push(`${relative}: missing`)
    continue
  }

  if (!tracked.has(relative)) {
    problems.push(`${relative}: exists but is not tracked by git`)
  }

  const head = fs.readFileSync(file).subarray(0, 24)

  if (!head.subarray(0, 8).equals(PNG_SIGNATURE)) {
    problems.push(`${relative}: is not a PNG file`)
    continue
  }

  const width = head.readUInt32BE(16)
  const height = head.readUInt32BE(20)

  if (width < 640 || height < 400) {
    problems.push(`${relative}: is ${width}x${height}, smaller than 640x400`)
  }
}

if (problems.length) {
  console.error(
    `assert-template-screenshots: ${problems.length} problems:\n` +
      problems.map((p) => `  - ${p}`).join('\n') +
      '\nEvery template ships a tracked screenshot.png: the catalog shows it.'
  )
  process.exit(1)
}

console.log(
  `assert-template-screenshots: ${dirs.length} templates ship a tracked screenshot.png`
)
