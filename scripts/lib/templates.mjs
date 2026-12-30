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
export const BUILT_WITH = ['mcp', 'chatgpt-app']

export function listTemplateDirs() {
  if (!fs.existsSync(TEMPLATES_DIR)) return []

  return fs
    .readdirSync(TEMPLATES_DIR, {withFileTypes: true})
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(TEMPLATES_DIR, entry.name))
    .filter(
      (dir) =>
        fs.existsSync(path.join(dir, 'package.json')) ||
        fs.existsSync(path.join(dir, 'src', 'manifest.json'))
    )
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

const STAND_IN_PATH = /^stand-in\/[^/]+\.html$/

function reachableHosts(templateDir) {
  const manifest = readJson(path.join(templateDir, 'src', 'manifest.json'))

  return [
    ...(manifest?.content_scripts ?? []).flatMap((script) => script.matches ?? []),
    ...(manifest?.host_permissions ?? []),
    ...(manifest?.optional_host_permissions ?? []),
    ...((manifest?.permissions ?? []).includes('activeTab') ? ['<all_urls>'] : [])
  ]
}

function addressMatches(address, patterns) {
  let host

  try {
    const url = new URL(address)

    if (url.protocol !== 'https:') return false
    host = url.hostname
  } catch {
    return false
  }

  return patterns.some((pattern) => {
    if (pattern === '<all_urls>') return true

    const found = pattern.match(/^(\*|https):\/\/([^/]+)\//)

    if (!found) return false

    const want = found[2]

    if (want === '*') return true
    if (want.startsWith('*.')) return host === want.slice(2) || host.endsWith(want.slice(1))

    return host === want
  })
}

function standInProblems(templateDir, standIn, standInUrl) {
  const problems = []

  if (!STAND_IN_PATH.test(standIn)) {
    problems.push(`a sample page must be one HTML file in stand-in/ (got ${JSON.stringify(standIn)})`)
  }

  if (!addressMatches(standInUrl, reachableHosts(templateDir))) {
    problems.push(`${standIn} is shown at ${standInUrl}, which the manifest gives the extension no access to`)
  }

  return problems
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

  if (meta.builtWith !== null && !BUILT_WITH.includes(meta.builtWith)) {
    problems.push(`"builtWith" must be one of ${BUILT_WITH.join(', ')} or null`)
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

  if (typeof meta.standIn === 'string') {
    problems.push(...standInProblems(templateDir, meta.standIn, meta.standInUrl))
  }

  if ('moreStandIns' in meta) {
    const more = meta.moreStandIns
    const seen = new Set([path.normalize(String(meta.standIn))])

    if (meta.standIn === null || !Array.isArray(more) || more.length === 0) {
      problems.push('"moreStandIns" must be a non-empty list, beside a "standIn" page')
    } else {
      for (const entry of more) {
        if (!isOptionalPath(templateDir, entry?.standIn) || entry?.standIn === null || seen.has(path.normalize(entry.standIn))) {
          problems.push(`"moreStandIns" names a page that is missing or listed twice (got ${JSON.stringify(entry?.standIn)})`)
        } else if (!isHttpsUrl(entry.standInUrl)) {
          problems.push(`"moreStandIns" needs the https address ${entry.standIn} is shown at`)
        } else {
          problems.push(...standInProblems(templateDir, entry.standIn, entry.standInUrl))
        }

        seen.add(path.normalize(String(entry?.standIn)))
      }
    }
  }

  if (!('target' in meta)) {
    problems.push('"target" must be present, as the site name or null')
  } else if (meta.target !== null && !isNonEmptyString(meta.target)) {
    problems.push(`"target" must be null or the site name (got ${JSON.stringify(meta.target)})`)
  }

  if ('heroOrder' in meta && !(Number.isInteger(meta.heroOrder) && meta.heroOrder > 0)) {
    problems.push(`"heroOrder" must be a whole number from 1, the template's place in the hero carousel (got ${JSON.stringify(meta.heroOrder)})`)
  }

  if (meta.shelf === 'theme' && meta.selectors !== null) {
    problems.push('a theme has no selectors file, so "selectors" must be null')
  }

  return problems
}
