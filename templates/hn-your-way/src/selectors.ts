export const SELECTORS = {
  story: 'tr.athing:not(.comtr)',
  storyTitle: '.titleline > a',
  storySite: '.sitestr',
  storyPage: 'table.fatitem',
  comment: 'tr.athing.comtr',
  commentIndent: 'td.ind[indent]',
  commentHead: '.comhead',
  commentBody: '.comment'
} satisfies Record<string, string>
