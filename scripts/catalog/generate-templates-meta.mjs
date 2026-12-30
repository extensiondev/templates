#!/usr/bin/env node

import {createHash} from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import {
  ROOT,
  listTemplateDirs,
  purposeMetaProblems,
  readJson
} from '../lib/templates.mjs'
import {isPlanable} from '../lib/planable.mjs'

const REPO = 'extensiondev/templates'
const OUT_FILE = path.join(ROOT, 'templates-meta.json')
const OUT_DTS_FILE = path.join(ROOT, 'templates-meta.d.ts')
const CHECK = process.argv.includes('--check')

const CURATED_META_FILENAME = 'template.meta.json'
const CURATED_ALLOWED_KEYS = [
  'title',
  'featured',
  'tags',
  'difficulty',
  'timeToFirstSuccessMinutes',
  'firstSteps',
  'useCases',
  'docsUrl',
  'video'
]
const PURPOSE_KEYS = [
  'purpose',
  'makeItYours',
  'selectors',
  'standIn',
  'standInUrl',
  'target',
  'shelf',
  'builtWith',
  'heroOrder'
]

const TITLE_TOKEN_MAP = {
  ai: 'AI',
  newtab: 'New Tab',
  css: 'CSS',
  js: 'JS',
  ts: 'TS',
  ui: 'UI',
  api: 'API',
  url: 'URL',
  youtube: 'YouTube',
  chatgpt: 'ChatGPT',
  typescript: 'TypeScript',
  javascript: 'JavaScript'
}

function prettifyTitle(slug) {
  return String(slug || '')
    .split('-')
    .filter(Boolean)
    .map((token) => {
      const lower = token.toLowerCase()
      if (TITLE_TOKEN_MAP[lower]) return TITLE_TOKEN_MAP[lower]

      return lower.charAt(0).toUpperCase() + lower.slice(1)
    })
    .join(' ')
}

const FALLBACK_ICON_CANDIDATES = [
  ['public', 'logo.png'],
  ['public', 'logo.svg'],
  ['public', 'icon.png'],
  ['public', 'icon.svg'],
  ['src', 'images', 'logo.png'],
  ['src', 'images', 'logo.svg'],
  ['src', 'images', 'icon.png'],
  ['src', 'images', 'icon.svg']
]

function readJsonSafe(filePath) {
  try {
    return readJson(filePath)
  } catch {
    return null
  }
}

function exists(filePath) {
  return fs.existsSync(filePath)
}

function resolveManifestPath(templateDir) {
  for (const candidate of [
    path.join(templateDir, 'src', 'manifest.json'),
    path.join(templateDir, 'manifest.json')
  ]) {
    if (exists(candidate)) return candidate
  }

  return null
}

function normalizeStringArray(value) {
  if (!value) return []
  if (Array.isArray(value)) return value.filter((v) => typeof v === 'string')

  if (typeof value === 'string') {
    return value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  }

  return []
}

function pickCuratedMeta(meta) {
  if (!meta || typeof meta !== 'object') return null

  const out = {}

  for (const k of CURATED_ALLOWED_KEYS) {
    if (Object.prototype.hasOwnProperty.call(meta, k)) out[k] = meta[k]
  }

  if (out.tags) out.tags = normalizeStringArray(out.tags)
  if (out.firstSteps) out.firstSteps = normalizeStringArray(out.firstSteps)
  if (out.useCases) out.useCases = normalizeStringArray(out.useCases)
  if (typeof out.title !== 'string') delete out.title
  if (typeof out.docsUrl !== 'string') delete out.docsUrl

  if (typeof out.video !== 'string' || !/^[A-Za-z0-9_-]{11}$/.test(out.video)) {
    delete out.video
  }

  if ('featured' in out && typeof out.featured !== 'boolean') {
    delete out.featured
  }

  if (
    out.difficulty &&
    !['beginner', 'intermediate', 'advanced'].includes(out.difficulty)
  ) {
    delete out.difficulty
  }

  if (
    out.timeToFirstSuccessMinutes &&
    typeof out.timeToFirstSuccessMinutes !== 'number'
  ) {
    delete out.timeToFirstSuccessMinutes
  }

  return out
}

const BROWSER_KEY_PREFIXES = [
  'chromium',
  'chrome',
  'edge',
  'gecko',
  'firefox',
  'safari',
  'webkit',
  'opera',
  'brave'
]

function normalizeBrowserPrefixes(node) {
  if (Array.isArray(node)) return node.map(normalizeBrowserPrefixes)
  if (!node || typeof node !== 'object') return node

  const plain = {}
  const prefixed = {}

  for (const [key, value] of Object.entries(node)) {
    const colon = key.indexOf(':')
    const prefix = colon === -1 ? '' : key.slice(0, colon)

    if (colon === -1 || !BROWSER_KEY_PREFIXES.includes(prefix)) {
      plain[key] = normalizeBrowserPrefixes(value)
      continue
    }

    const baseKey = key.slice(colon + 1)
    if (!prefixed[baseKey]) prefixed[baseKey] = {}

    prefixed[baseKey][prefix] = normalizeBrowserPrefixes(value)
  }

  const result = {...plain}

  for (const [baseKey, byPrefix] of Object.entries(prefixed)) {
    if (Object.prototype.hasOwnProperty.call(result, baseKey)) continue

    const chosenPrefix =
      BROWSER_KEY_PREFIXES.find((p) => p in byPrefix) ||
      Object.keys(byPrefix)[0]
    result[baseKey] = byPrefix[chosenPrefix]
  }

  return result
}

function inferUIContext(manifest) {
  const surfaces = []

  if (!manifest || typeof manifest !== 'object') return surfaces

  if (
    Array.isArray(manifest.content_scripts) &&
    manifest.content_scripts.length
  ) {
    surfaces.push('content')
  }

  if (manifest.chrome_url_overrides?.newtab) surfaces.push('newtab')
  if (manifest.side_panel?.default_path) surfaces.push('sidebar')

  if (manifest.action || manifest.browser_action || manifest.page_action) {
    surfaces.push('action')
  }

  if (manifest.devtools_page) surfaces.push('devtools')
  if (manifest.options_ui?.page || manifest.options_page) {
    surfaces.push('options')
  }
  if (manifest.background) surfaces.push('background')

  return Array.from(new Set(surfaces))
}

const SURFACE_ORDER = [
  'content',
  'action',
  'devtools',
  'newtab',
  'sidebar',
  'options',
  'background'
]

function inferSurfaces(manifest) {
  const context = inferUIContext(manifest)

  return SURFACE_ORDER.filter((surface) => context.includes(surface))
}

function inferEntrypoints(manifest) {
  const entrypoints = []

  if (!manifest || typeof manifest !== 'object') return entrypoints

  const action =
    manifest.action?.default_popup ||
    manifest.browser_action?.default_popup ||
    manifest.page_action?.default_popup
  if (typeof action === 'string') entrypoints.push(action)

  const newtab = manifest.chrome_url_overrides?.newtab
  if (typeof newtab === 'string') entrypoints.push(newtab)

  const sidebar = manifest.side_panel?.default_path
  if (typeof sidebar === 'string') entrypoints.push(sidebar)

  if (typeof manifest.devtools_page === 'string') {
    entrypoints.push(manifest.devtools_page)
  }

  const options = manifest.options_ui?.page || manifest.options_page
  if (typeof options === 'string') entrypoints.push(options)

  const bg = manifest.background

  if (bg) {
    if (typeof bg.service_worker === 'string') {
      entrypoints.push(bg.service_worker)
    }

    if (Array.isArray(bg.scripts)) {
      for (const s of bg.scripts) if (typeof s === 'string') entrypoints.push(s)
    }

    if (typeof bg.page === 'string') entrypoints.push(bg.page)
  }

  if (Array.isArray(manifest.content_scripts)) {
    for (const cs of manifest.content_scripts) {
      if (!cs || typeof cs !== 'object') continue

      for (const list of [cs.js, cs.css]) {
        if (!Array.isArray(list)) continue
        for (const s of list) if (typeof s === 'string') entrypoints.push(s)
      }
    }
  }

  return Array.from(new Set(entrypoints))
}

function stringList(value) {
  return Array.isArray(value) ? value.filter((v) => typeof v === 'string') : []
}

function inferSetup(packageJson, templateDir) {
  const scripts =
    packageJson?.scripts && typeof packageJson.scripts === 'object'
      ? packageJson.scripts
      : {}
  const pickedScripts = {}

  for (const k of ['dev', 'build', 'test', 'lint', 'typecheck']) {
    if (typeof scripts[k] === 'string') pickedScripts[k] = scripts[k]
  }

  return {
    packageManager: 'pnpm',
    scripts: pickedScripts,
    env: {
      hasEnvExample: exists(path.join(templateDir, '.env.example')),
      hasEnv: hasEnv(templateDir)
    }
  }
}

function hasEnv(templateDir) {
  return (
    exists(path.join(templateDir, '.env')) ||
    exists(path.join(templateDir, '.env.example'))
  )
}

function inferFramework(packageJson) {
  const dependencies = {
    ...(packageJson?.dependencies || {}),
    ...(packageJson?.devDependencies || {})
  }

  for (const name of ['react', 'preact', 'vue', 'svelte']) {
    if (dependencies[name]) return name
  }

  return ''
}

const WALK_SKIP = new Set([
  'node_modules',
  'dist',
  '.extension',
  '.extension-js',
  'build'
])

function walkFiles(directory) {
  const filePaths = []

  for (const entry of fs.readdirSync(directory, {withFileTypes: true})) {
    if (WALK_SKIP.has(entry.name)) continue

    const fullPath = path.join(directory, entry.name)

    if (entry.isDirectory()) filePaths.push(...walkFiles(fullPath))
    else filePaths.push(fullPath)
  }

  return filePaths
}

function inferCss(templateDir, packageJson) {
  const dependencies = {
    ...(packageJson?.dependencies || {}),
    ...(packageJson?.devDependencies || {})
  }
  const files = walkFiles(templateDir)

  if (dependencies.less || files.some((f) => f.endsWith('.less'))) {
    return 'less'
  }

  if (
    dependencies.sass ||
    files.some((f) => f.endsWith('.scss') || f.endsWith('.sass'))
  ) {
    return 'sass'
  }

  return 'css'
}

function detectConfigFiles(templateDir) {
  return [
    'postcss.config.js',
    'tailwind.config.js',
    'tsconfig.json',
    '.stylelintrc.json',
    'extension.config.js',
    'babel.config.json',
    '.prettierrc',
    'eslint.config.mjs'
  ].filter((fileName) => exists(path.join(templateDir, fileName)))
}

function templatePath(slug, relative) {
  return `templates/${slug}/${relative.replace(/\\/g, '/').replace(/^\.?\/+/, '')}`
}

function detectScreenshot(templateDir, slug) {
  const found = ['screenshot.png', 'public/screenshot.png'].find((candidate) =>
    exists(path.join(templateDir, candidate))
  )

  return found ? templatePath(slug, found) : null
}

function pickIconPath(value) {
  if (!value) return null
  if (typeof value === 'string') return value.trim() || null
  if (typeof value !== 'object') return null

  for (const size of [128, 96, 64, 48, 32, 16]) {
    const v = value[String(size)]
    if (typeof v === 'string' && v.trim()) return v.trim()
  }

  for (const v of Object.values(value)) {
    if (typeof v === 'string' && v.trim()) return v.trim()
  }

  return null
}

function detectTemplateIcon(templateDir, slug, manifest) {
  for (const candidate of FALLBACK_ICON_CANDIDATES) {
    const relative = path.join(...candidate)
    if (exists(path.join(templateDir, relative))) {
      return templatePath(slug, relative)
    }
  }

  const iconPath =
    pickIconPath(manifest?.icons) ||
    pickIconPath(manifest?.action?.default_icon) ||
    pickIconPath(manifest?.browser_action?.default_icon)

  if (!iconPath || /^(data:|http)/.test(iconPath)) return null
  if (!iconPath.toLowerCase().endsWith('.png')) return null

  const cleaned = iconPath.replace(/^\.?\/+/, '')

  for (const relative of [cleaned, path.join('src', cleaned)]) {
    if (exists(path.join(templateDir, relative))) {
      return templatePath(slug, relative)
    }
  }

  return null
}

const ROOT_SPECIAL_FOLDERS_PATTERN = /^(pages|scripts|locales|_locales)\//

function collectFiles(templateDir, slug) {
  return walkFiles(templateDir)
    .map((filePath) =>
      path.relative(templateDir, filePath).replace(/\\/g, '/')
    )
    .filter(
      (relative) =>
        relative.startsWith('src/') ||
        relative.startsWith('public/') ||
        relative.endsWith('manifest.json') ||
        relative === 'extension.config.js' ||
        ROOT_SPECIAL_FOLDERS_PATTERN.test(relative)
    )
    .sort()
    .slice(0, 500)
    .map((relative) => templatePath(slug, relative))
}

function standInFacts(templateDir, standIn, manifest) {
  if (typeof standIn !== 'string') {
    return {standInSha256: null, opensOnStandIn: false}
  }

  const page = fs.readFileSync(path.join(templateDir, standIn))
  const hasOwnSurface = Boolean(
    manifest.action ||
      manifest.side_panel ||
      manifest.devtools_page ||
      Object.keys(manifest.chrome_url_overrides || {}).length
  )

  return {
    standInSha256: createHash('sha256').update(page).digest('hex'),
    opensOnStandIn: Boolean(manifest.content_scripts?.length) && !hasOwnSurface
  }
}

function buildTemplateEntry(templateDir, problems) {
  const slug = path.basename(templateDir)
  const packageJson = readJsonSafe(path.join(templateDir, 'package.json')) || {}
  const manifestPath = resolveManifestPath(templateDir)

  if (!manifestPath) {
    problems.push(`${slug}: no src/manifest.json`)

    return null
  }

  const manifest = normalizeBrowserPrefixes(readJsonSafe(manifestPath) || {})
  const rawMeta = readJsonSafe(path.join(templateDir, CURATED_META_FILENAME))
  const metaProblems = purposeMetaProblems(templateDir, rawMeta)

  for (const problem of metaProblems) problems.push(`${slug}: ${problem}`)

  const planable = isPlanable(ROOT, templateDir)

  if (!exists(path.join(templateDir, 'package.json')) && !planable) {
    problems.push(
      `${slug}: has no package.json, so every file must load in the browser as it is (see scripts/lib/planable.mjs)`
    )
  }

  const curated = pickCuratedMeta(rawMeta) || {}
  const purposeMeta = {}

  for (const key of PURPOSE_KEYS) purposeMeta[key] = rawMeta?.[key] ?? null

  for (const key of ['selectors', 'standIn']) {
    if (typeof purposeMeta[key] === 'string') {
      purposeMeta[key] = templatePath(slug, purposeMeta[key])
    }
  }

  return {
    slug,
    name: packageJson.name || slug,
    title: curated.title || prettifyTitle(slug),
    version: packageJson.version || manifest.version || '0.0.1',
    manifest_version: Number(manifest.manifest_version || 3),
    description: manifest.description || packageJson.description || '',
    uiContext: inferUIContext(manifest),
    surfaces: inferSurfaces(manifest),
    entrypoints: inferEntrypoints(manifest),
    uiFramework: inferFramework(packageJson),
    css: inferCss(templateDir, packageJson),
    configFiles: detectConfigFiles(templateDir),
    hasBackground: Boolean(manifest.background),
    hasEnv: hasEnv(templateDir),
    setup: inferSetup(packageJson, templateDir),
    permissions: stringList(manifest.permissions),
    host_permissions: stringList(manifest.host_permissions),
    optional_permissions: stringList(manifest.optional_permissions),
    featured: curated.featured || false,
    tags: curated.tags,
    difficulty: curated.difficulty,
    timeToFirstSuccessMinutes: curated.timeToFirstSuccessMinutes,
    firstSteps: curated.firstSteps,
    useCases: curated.useCases,
    docsUrl: curated.docsUrl,
    video: curated.video,
    files: collectFiles(templateDir, slug),
    browsers: manifest.theme ? ['chrome', 'edge'] : ['chrome', 'edge', 'firefox'],
    screenshot: detectScreenshot(templateDir, slug),
    icon: detectTemplateIcon(templateDir, slug, manifest),
    repositoryUrl: `https://github.com/${REPO}/tree/main/templates/${slug}`,
    planable,
    ...purposeMeta,
    ...standInFacts(templateDir, rawMeta?.standIn, manifest),
    moreStandIns: (rawMeta?.moreStandIns ?? []).map((entry) => ({
      standIn: templatePath(slug, entry.standIn),
      standInUrl: entry.standInUrl,
      standInSha256: createHash('sha256')
        .update(fs.readFileSync(path.join(templateDir, entry.standIn)))
        .digest('hex')
    }))
  }
}

function withoutTimestamp(meta) {
  if (!meta || typeof meta !== 'object') return null

  const {generatedAt, ...rest} = meta

  return JSON.stringify(rest)
}

const DTS = `export type TemplateDifficulty = 'beginner' | 'intermediate' | 'advanced'

export type TemplateShelf = 'purpose' | 'theme'

export type TemplateBuiltWith = 'mcp' | 'chatgpt-app'

export interface TemplateIntegrity {
  sha256: string
  size: number
}

export interface TemplateSetup {
  packageManager: 'pnpm'
  scripts: Record<string, string>
  env: {
    hasEnvExample: boolean
    hasEnv: boolean
  }
}

export interface TemplateMeta {
  slug: string
  name: string
  title?: string
  version: string
  manifest_version: number
  description: string
  uiContext: string[]
  surfaces: string[]
  entrypoints: string[]
  uiFramework: string
  css: string
  configFiles: string[]
  hasBackground: boolean
  hasEnv: boolean
  setup: TemplateSetup
  permissions: string[]
  host_permissions: string[]
  optional_permissions: string[]
  featured: boolean
  tags?: string[]
  difficulty?: TemplateDifficulty
  timeToFirstSuccessMinutes?: number
  firstSteps?: string[]
  useCases?: string[]
  docsUrl?: string
  video?: string
  files: string[]
  browsers: string[]
  screenshot: string | null
  icon: string | null
  downloads?: Record<string, string>
  integrity?: Record<string, TemplateIntegrity>
  repositoryUrl?: string
  planable: boolean
  purpose: string
  makeItYours: string[]
  selectors: string | null
  standIn: string | null
  standInUrl: string | null
  standInSha256: string | null
  opensOnStandIn: boolean
  moreStandIns: {standIn: string; standInUrl: string; standInSha256: string}[]
  target: string | null
  shelf: TemplateShelf
  builtWith: TemplateBuiltWith | null
  heroOrder: number | null
}

export interface TemplatesMetaV2 {
  version: '2'
  sourceRepo: string
  generatorVersion: string
  commit: string
  generatedAt: string
  templates: TemplateMeta[]
}

declare const templatesMeta: TemplatesMetaV2
export default templatesMeta
`

function heroOrderProblems(templates) {
  const places = templates
    .filter((entry) => entry.heroOrder !== null)
    .map((entry) => entry.heroOrder)
    .sort((a, b) => a - b)

  return places.every((place, index) => place === index + 1)
    ? []
    : [`heroOrder must number the hero templates 1 to ${places.length} with no gap or repeat (got ${places.join(', ')})`]
}

function main() {
  const dirs = listTemplateDirs()

  if (dirs.length === 0) {
    console.error('templates-meta: found no templates under templates/')
    process.exit(1)
  }

  const problems = []
  const templates = dirs
    .map((dir) => buildTemplateEntry(dir, problems))
    .filter(Boolean)

  problems.push(...heroOrderProblems(templates))

  if (problems.length) {
    console.error(
      `templates-meta: ${problems.length} problems:\n` +
        problems.map((p) => `  - ${p}`).join('\n')
    )
    process.exit(1)
  }

  const previous = readJsonSafe(OUT_FILE)
  const next = {
    version: '2',
    sourceRepo: REPO,
    generatorVersion: '2',
    commit: 'main',
    generatedAt: new Date().toISOString(),
    templates: JSON.parse(JSON.stringify(templates))
  }
  const unchanged = withoutTimestamp(previous) === withoutTimestamp(next)
  const previousDts = exists(OUT_DTS_FILE)
    ? fs.readFileSync(OUT_DTS_FILE, 'utf8')
    : null

  if (CHECK) {
    if (!unchanged || previousDts !== DTS) {
      console.error(
        'templates-meta: templates-meta.json or templates-meta.d.ts is out of date. Run "pnpm generate" and commit the result.'
      )
      process.exit(1)
    }

    console.log(
      `templates-meta: templates-meta.json is current with ${templates.length} templates`
    )

    return
  }

  if (unchanged) next.generatedAt = previous.generatedAt

  fs.writeFileSync(OUT_FILE, JSON.stringify(next, null, 2) + '\n', 'utf8')
  fs.writeFileSync(OUT_DTS_FILE, DTS, 'utf8')
  console.log(
    `templates-meta: wrote templates-meta.json with ${templates.length} templates`
  )
}

main()
