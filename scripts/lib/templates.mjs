import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

export const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '..'
)
export const TEMPLATES_DIR = path.join(ROOT, 'templates')
export const SKIP_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  '.extension',
  '.extension-js',
  '.xdg-config'
])

export const SHELVES = ['purpose', 'theme']
export const BUILT_WITH = ['mcp', 'code', 'claude-app', 'chatgpt-app']

export function listTemplateDirs() {
  if (!fs.existsSync(TEMPLATES_DIR)) return []

  return fs
    .readdirSync(TEMPLATES_DIR, {withFileTypes: true})
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(TEMPLATES_DIR, entry.name))
    .filter((dir) => fs.existsSync(path.join(dir, 'package.json')))
    .sort()
}

export function requireTemplates(checkName) {
  const dirs = listTemplateDirs()

  if (dirs.length === 0) {
    console.error(
      `${checkName}: found no templates under templates/. The scan stopped matching.`
    )
    process.exit(1)
  }

  return dirs
}

export function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8').replace(/^﻿/, ''))
}

export function walk(dir, onFile) {
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    if (SKIP_DIRS.has(entry.name)) continue

    const full = path.join(dir, entry.name)

    if (entry.isDirectory()) walk(full, onFile)
    else onFile(full, entry.name)
  }
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function isHttpsUrl(value) {
  return isNonEmptyString(value) && URL.canParse(value) && value.startsWith('https://')
}

function isOptionalPath(templateDir, value) {
  if (value === null) return true
  if (!isNonEmptyString(value)) return false

  return fs.existsSync(path.join(templateDir, value))
}

export function purposeMetaProblems(templateDir, meta) {
  const problems = []

  if (!meta || typeof meta !== 'object') {
    return ['template.meta.json is missing or not an object']
  }

  if (!isNonEmptyString(meta.purpose)) {
    problems.push('"purpose" must be a one-sentence string')
  } else if (!/[.!?]$/.test(meta.purpose.trim())) {
    problems.push('"purpose" must be one sentence ending with a period')
  }

  if (
    !Array.isArray(meta.makeItYours) ||
    meta.makeItYours.length !== 3 ||
    !meta.makeItYours.every(isNonEmptyString)
  ) {
    problems.push('"makeItYours" must be an array of exactly 3 prompts')
  }

  if (!SHELVES.includes(meta.shelf)) {
    problems.push(`"shelf" must be one of ${SHELVES.join(', ')}`)
  }

  if (!BUILT_WITH.includes(meta.builtWith)) {
    problems.push(`"builtWith" must be one of ${BUILT_WITH.join(', ')}`)
  }

  for (const key of ['selectors', 'standIn']) {
    if (!(key in meta)) {
      problems.push(`"${key}" must be present, as a path or null`)
    } else if (!isOptionalPath(templateDir, meta[key])) {
      problems.push(
        `"${key}" must be null or a path that exists in the template (got ${JSON.stringify(meta[key])})`
      )
    }
  }

  if (!('standInUrl' in meta)) {
    problems.push('"standInUrl" must be present, as an https address or null')
  } else if (meta.standIn === null && meta.standInUrl !== null) {
    problems.push('"standInUrl" must be null when there is no stand-in page')
  } else if (meta.standIn !== null && !isHttpsUrl(meta.standInUrl)) {
    problems.push('"standInUrl" must be the https address the stand-in page is shown at')
  }

  if ('moreStandIns' in meta) {
    const more = meta.moreStandIns
    const seen = new Set([meta.standIn])

    if (meta.standIn === null || !Array.isArray(more) || more.length === 0) {
      problems.push('"moreStandIns" must be a non-empty list, beside a "standIn" page')
    } else {
      for (const entry of more) {
        if (!isOptionalPath(templateDir, entry?.standIn) || entry?.standIn === null || seen.has(entry.standIn)) {
          problems.push(`"moreStandIns" names a page that is missing or listed twice (got ${JSON.stringify(entry?.standIn)})`)
        } else if (!isHttpsUrl(entry.standInUrl)) {
          problems.push(`"moreStandIns" needs the https address ${entry.standIn} is shown at`)
        }

        seen.add(entry?.standIn)
      }
    }
  }

  if (!('target' in meta)) {
    problems.push('"target" must be present, as the site name or null')
  } else if (meta.target !== null && !isNonEmptyString(meta.target)) {
    problems.push(`"target" must be null or the site name (got ${JSON.stringify(meta.target)})`)
  }

  if (meta.shelf === 'theme' && meta.selectors !== null) {
    problems.push('a theme has no selectors file, so "selectors" must be null')
  }

  return problems
}
