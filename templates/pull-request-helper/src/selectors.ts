export const SELECTORS = {
  fileHeaders: [
    '[data-tagsearch-path]',
    '.file-header[data-path]',
    '[data-file-path]',
    'copilot-diff-entry[data-file-path]'
  ],
  pathAttributes: ['data-tagsearch-path', 'data-path', 'data-file-path']
}

export const PULL_PATH = /^\/([^/]+)\/([^/]+)\/pull\/(\d+)/
