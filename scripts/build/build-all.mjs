#!/usr/bin/env node

import fs from 'node:fs'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
import {ROOT, requireTemplates} from '../lib/templates.mjs'

const BROWSERS = ['chrome', 'firefox', 'edge']
const XDG_CONFIG_HOME =
  process.env.XDG_CONFIG_HOME || path.join(ROOT, '.xdg-config')

fs.mkdirSync(XDG_CONFIG_HOME, {recursive: true})

const only = process.argv.slice(2).filter((arg) => !arg.startsWith('-'))
const dirs = requireTemplates('build-all').filter(
  (dir) => only.length === 0 || only.includes(path.basename(dir))
)
const failures = []

for (const dir of dirs) {
  const slug = path.basename(dir)
  const cli = path.join(dir, 'node_modules', '.bin', 'extension')

  if (!fs.existsSync(cli)) {
    failures.push(`${slug}: the extension CLI is not installed, run pnpm install`)
    continue
  }

  fs.rmSync(path.join(dir, 'dist'), {recursive: true, force: true})

  for (const browser of BROWSERS) {
    console.log(`build-all: ${slug} for ${browser}`)

    const result = spawnSync(cli, ['build', '--browser', browser], {
      cwd: dir,
      stdio: 'inherit',
      env: {...process.env, XDG_CONFIG_HOME, EXTENSION_TELEMETRY_DISABLED: '1'}
    })

    const manifest = path.join(dir, 'dist', browser, 'manifest.json')

    if (result.status !== 0) {
      failures.push(`${slug} for ${browser}: exited ${result.status}`)
    } else if (!fs.existsSync(manifest)) {
      failures.push(`${slug} for ${browser}: no dist/${browser}/manifest.json`)
    }
  }
}

if (failures.length) {
  console.error(
    `build-all: ${failures.length} builds failed:\n` +
      failures.map((f) => `  - ${f}`).join('\n')
  )
  process.exit(1)
}

console.log(
  `build-all: ${dirs.length} templates built for ${BROWSERS.join(', ')}`
)
