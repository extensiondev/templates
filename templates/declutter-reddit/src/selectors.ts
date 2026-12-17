export const SELECTORS = {
  promoted: [
    'shreddit-ad-post',
    'shreddit-ad-post + hr',
    'shreddit-comments-page-ad',
    'shreddit-sidebar-ad',
    'shreddit-dynamic-ad-link',
    'article:has(> shreddit-ad-post)'
  ],
  sidebar: ['#right-sidebar-container', '[slot="right-sidebar"]'],
  recommended: [
    'shreddit-gallery-carousel',
    'community-recommendation',
    'shreddit-post[recommendation-source]',
    'article:has(> shreddit-post[recommendation-source])',
    'aside[aria-label="Recommended"]'
  ],
  popular: [
    '#popular-communities-list',
    'aside:has(#popular-communities-list)',
    'faceplate-tracker[noun="popular"]',
    'li:has(> a[href="/r/popular/"])',
    'a[href="/r/popular/"]'
  ],
  chat: [
    'reddit-chat-entry-point',
    '#header-action-item-chat-button',
    'span:has(> a[href^="/chat"])',
    'a[href^="/chat"]',
    'a[href^="https://chat.reddit.com"]'
  ]
} satisfies Record<string, string[]>

export const WIDEN = {
  container: ['.main-container'],
  column: ['#main-content', 'main.main']
}

export const SUBREDDIT_PATH = /^\/r\/([^/?#]+)/i
