// Signed out, Reddit marks every post on the front page and r/popular as
// recommended. Hiding them all would leave an empty page, so recommended
// posts are hidden only when the page also has a post without the mark.
const MIXED_FEED = 'body:has(shreddit-post:not([recommendation-source]))'

export const SELECTORS = {
  promoted: [
    'shreddit-ad-post',
    'shreddit-ad-post + hr',
    'shreddit-comments-page-ad',
    'shreddit-sidebar-ad',
    'shreddit-dynamic-ad-link',
    'article:has(> shreddit-ad-post)',
    'ad-event-tracker[ad-type]',
    'li:has(> reddit-pdp-right-rail-post ad-event-tracker[ad-type])'
  ],
  sidebar: ['#right-sidebar-container', '[slot="right-sidebar"]'],
  recommended: [
    'shreddit-gallery-carousel',
    'community-recommendation',
    `${MIXED_FEED} shreddit-post[recommendation-source]`,
    `${MIXED_FEED} article:has(> shreddit-post[recommendation-source])`,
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
