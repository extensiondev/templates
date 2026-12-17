// Unverified against the live sites: every selector below was written without
// signing in to Jira or Zendesk, and is proven only against stand-in/jira.html
// and stand-in/zendesk.html. The URL patterns follow the public address shapes
// (/browse/KEY-1, ?selectedIssue=KEY-1, /agent/tickets/1). Check each list on a
// real ticket before you rely on it.

export type SiteId = 'jira' | 'zendesk'

export type Site = {
  host: RegExp
  keyFromUrl: (url: URL) => string | null
  ticketUrl: (origin: string, key: string) => string
  key: string[]
  title: string[]
  status: string[]
  assignee: string[]
}

export const SITES: Record<SiteId, Site> = {
  jira: {
    host: /\.atlassian\.net$/,
    keyFromUrl: (url) =>
      url.pathname.match(/\/browse\/([A-Z][A-Z0-9_]*-\d+)/)?.[1] ??
      url.searchParams.get('selectedIssue'),
    ticketUrl: (origin, key) => `${origin}/browse/${key}`,
    key: [
      '[data-testid="issue.views.issue-base.foundation.breadcrumbs.current-issue.item"]'
    ],
    title: [
      '[data-testid="issue.views.issue-base.foundation.summary.heading"]'
    ],
    status: [
      '[data-testid="issue.views.issue-base.foundation.status.status-field-wrapper"] button',
      '[data-testid="issue.views.issue-base.foundation.status.status-field-wrapper"]'
    ],
    assignee: [
      '[data-testid="issue.views.field.user.assignee"] [data-testid="issue.views.field.user.assignee.name"]',
      '[data-testid="issue.views.field.user.assignee"]'
    ]
  },
  zendesk: {
    host: /\.zendesk\.com$/,
    keyFromUrl: (url) => url.pathname.match(/\/agent\/tickets\/(\d+)/)?.[1] ?? null,
    ticketUrl: (origin, key) => `${origin}/agent/tickets/${key}`,
    key: [],
    title: [
      'input[data-test-id="omni-header-subject"]',
      '[data-test-id="ticket-pane-subject"]'
    ],
    status: [
      '[data-test-id="ticket-fields-status-select"] [data-garden-id="dropdowns.select"]',
      '[data-test-id="ticket-fields-status-select"]'
    ],
    assignee: [
      '[data-test-id="assignee-field-autocomplete-trigger"] [data-garden-id="tags.tag_view"]',
      '[data-test-id="assignee-field-autocomplete-trigger"]'
    ]
  }
}
