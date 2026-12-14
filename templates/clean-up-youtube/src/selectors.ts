export const SELECTORS = {
  shorts: [
    'ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts])',
    'ytd-rich-shelf-renderer[is-shorts]',
    'ytd-reel-shelf-renderer',
    'grid-shelf-view-model:has(ytm-shorts-lockup-view-model, ytm-shorts-lockup-view-model-v2)',
    'ytd-rich-item-renderer:has(a[href^="/shorts/"])',
    'ytd-video-renderer:has(a[href^="/shorts/"])',
    'ytd-grid-video-renderer:has(a[href^="/shorts/"])',
    'ytd-compact-video-renderer:has(a[href^="/shorts/"])',
    'ytd-guide-entry-renderer:has(a[title="Shorts"])',
    'ytd-mini-guide-entry-renderer[aria-label="Shorts"]',
    'ytd-mini-guide-entry-renderer:has(a[title="Shorts"])',
    'yt-tab-shape[tab-title="Shorts"]',
    'ytm-reel-shelf-renderer',
    'ytm-pivot-bar-item-renderer:has(.pivot-shorts)'
  ],
  sidebar: [
    'ytd-watch-flexy #related',
    'ytd-watch-next-secondary-results-renderer',
    'ytm-item-section-renderer[section-identifier="related-items"]'
  ],
  comments: [
    'ytd-comments#comments',
    'ytd-item-section-renderer[section-identifier="comment-item-section"]',
    'ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-comments-section"]',
    'ytm-comments-entry-point-header-renderer',
    'ytm-item-section-renderer[section-identifier="comments-entry-point"]'
  ]
} satisfies Record<string, string[]>
