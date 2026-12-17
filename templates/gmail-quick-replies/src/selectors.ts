// Unverified against the live mail.google.com: these come from Gmail's
// markup as it is commonly described, not from a signed-in session.
// stand-in/index.html uses the same class names and attributes. When the
// button stops appearing, inspect a reply box and update this file.
export const SELECTORS = {
  toolbar: 'tr.btC',
  sendCell: 'td.gU.Up',
  body: [
    'div.Am.Al.editable[contenteditable="true"]',
    'div[contenteditable="true"][role="textbox"]'
  ].join(', ')
}

export const MAX_CONTAINER_DEPTH = 15
