import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const BUILD_FILES = new Set([
  'package.json',
  'package-lock.json',
  'pnpm-lock.yaml',
  'yarn.lock',
  'bun.lockb',
  'bun.lock',
  '.npmrc',
  'deno.json',
  'deno.jsonc',
  'tsconfig.json',
  'jsconfig.json',
  'extension-js-control.json'
])

const CONFIG_FILE = /\.config\.[cm]?[jt]s$|^\.(?:postcss|babel)rc/

const PLAN_FILE =
  /\.(?:html|css|js|mjs|png|jpe?g|gif|webp|svg|ico|woff2?|ttf|otf|json|md|txt)$/i

const PREFIXED_IDENTITY = new Set([
  'name',
  'version',
  'default_locale',
  'key',
  'update_url'
])

function allowedPlanFile(filePath) {
  const segments = filePath.split('/')
  const name = segments[segments.length - 1]

  return (
    !segments.some((segment) => segment.startsWith('.')) &&
    !/\.config\./i.test(name) &&
    PLAN_FILE.test(name)
  )
}

function updatesOrKeys(manifest) {
  return Object.entries(manifest).some(([key, value]) => {
    const prefixed = key.includes(':')
    const base = key.slice(key.indexOf(':') + 1)
    const gecko =
      (base === 'browser_specific_settings' || base === 'applications') &&
      value &&
      typeof value === 'object'
        ? value.gecko
        : undefined

    return (
      base === 'key' ||
      base === 'update_url' ||
      (prefixed && PREFIXED_IDENTITY.has(base)) ||
      (gecko !== undefined &&
        gecko !== null &&
        typeof gecko === 'object' &&
        gecko.update_url !== undefined)
    )
  })
}

export function planableFiles(paths, manifest, manifestText) {
  const names = paths.map((filePath) => filePath.slice(filePath.lastIndexOf('/') + 1))

  return (
    names.filter((name) => name === 'manifest.json').length === 1 &&
    !names.some(
      (name) =>
        BUILD_FILES.has(name) ||
        name.startsWith('extension.config.') ||
        CONFIG_FILE.test(name)
    ) &&
    paths.every(allowedPlanFile) &&
    typeof manifest.manifest_version === 'number' &&
    !manifestText.includes('$EXTENSION_') &&
    !JSON.stringify(manifest).includes('$EXTENSION_') &&
    !updatesOrKeys(manifest)
  )
}

export function templateFiles(root, templateDir) {
  const relative = path.relative(root, templateDir).split(path.sep).join('/')
  const listed = execFileSync(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', relative],
    {cwd: root, encoding: 'utf8'}
  )

  return listed
    .split('\0')
    .filter(Boolean)
    .filter((file) => fs.existsSync(path.join(root, file)))
    .map((file) => file.slice(relative.length + 1))
    .sort()
}

export function isPlanable(root, templateDir) {
  const manifestPath = path.join(templateDir, 'src', 'manifest.json')

  if (!fs.existsSync(manifestPath)) return false

  const manifestText = fs.readFileSync(manifestPath, 'utf8')
  let manifest

  try {
    manifest = JSON.parse(manifestText)
  } catch {
    return false
  }

  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    return false
  }

  return planableFiles(templateFiles(root, templateDir), manifest, manifestText)
}
