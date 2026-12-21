// Copied from packages/ui/src/lib/stand-in-refusal.ts in the monorepo, which
// preview and code read before they serve a sample page. Change it there first.
const LOADING_TAGS = new Set([
  "link",
  "base",
  "iframe",
  "frame",
  "object",
  "embed",
  "portal",
  "applet",
]);

const ADDRESS_ATTRIBUTES = new Set([
  "src",
  "poster",
  "action",
  "formaction",
  "background",
  "data",
]);

const SIGN_IN_TYPES = new Set(["password", "email", "tel"]);

const SIGN_IN_AUTOCOMPLETE = /username|password|one-time-code|webauthn/i;

const TAG_START = /<([a-z][^\t\n\f\r />]*)/gi;

const ATTRIBUTE =
  /[\t\n\f\r /]*([^\t\n\f\r />][^\t\n\f\r />=]*)(?:[\t\n\f\r ]*=[\t\n\f\r ]*("[^"]*"|'[^']*'|[^\t\n\f\r >]*))?/y;

const TEXT_REFUSALS = [
  [/@import[^;]*;?/i, "a stylesheet import"],
  [/url\(\s*(?!["']?(?:data:|#))[^)]*\)?/i, "a url() outside the page"],
  [/image-set\([^)]*\)?/i, "an image-set()"],
  [/[^\w-]src\([^)]*\)?/i, "a src()"],
  [/text-security[^;}]*/i, "a masked text style"],
  [/\\.?/, "a backslash, which can spell a stylesheet address"],
  [/<style\b(?:(?!<\/style)[\s\S])*?&/i, "an entity inside a style"],
];

const FORM_HOSTS = new Set(["forms.northwind.example"]);

const STAND_IN_EXCERPT_MAX = 120;

function lineOf(html, index) {
  let line = 1;

  for (let at = html.indexOf("\n"); at !== -1 && at < index; at = html.indexOf("\n", at + 1)) line += 1;

  return line;
}

/* @invariant
 * A TAG IS READ THE WAY A BROWSER READS IT, FROM EVERY PLACE ONE COULD START.
 *
 * A slash separates attributes as well as a space, a quoted value may hold a
 * ">", and a value may spell itself in entities, so a pattern over the raw
 * tag misses what the browser accepts. Every "<" before a letter is read on
 * its own, inside comments and quoted text too, so nothing written around a
 * tag can hide it. The cost is a refusal of a page that only quotes markup,
 * and a stand-in has no reason to.
 */
function readAttributes(html, from) {
  const attributes = [];

  ATTRIBUTE.lastIndex = from;

  for (let found = ATTRIBUTE.exec(html); found; found = ATTRIBUTE.exec(html)) {
    attributes.push({
      name: (found[1] ?? "").toLowerCase(),
      value: (found[2] ?? "").replace(/^(["'])([\s\S]*)\1$/, "$2").trim(),
      index: ATTRIBUTE.lastIndex - found[0].trimStart().length,
      text: found[0].replace(/^[\s/]+/, ""),
    });
  }

  return attributes;
}

function attributeReason(tag, { name, value }) {
  if (name.startsWith("on")) return "an event handler attribute";
  if (tag === "meta" && name === "http-equiv") return "a meta http-equiv";
  if (name === "srcset" || name === "imagesrcset") return "a srcset";
  if (name === "ping") return "a ping attribute";
  if (name === "attributename") return "an animated attribute";
  if (ADDRESS_ATTRIBUTES.has(name) && !/^data:/i.test(value)) return "an address outside the page";
  if ((name === "href" || name === "xlink:href") && !value.startsWith("#")) return "a link to anything but a fragment";
  if (name === "style" && value.includes("&")) return "an entity inside a style";

  return null;
}

function signInReason(tag, { name, value }) {
  if (name === "autocomplete" && (value.includes("&") || SIGN_IN_AUTOCOMPLETE.test(value))) return "a sign-in field";
  if (tag !== "input" || name !== "type") return null;

  return value.includes("&") || SIGN_IN_TYPES.has(value.toLowerCase()) ? "a sign-in field" : null;
}

function tagRefusal(html, mayHoldForm) {
  for (const found of html.matchAll(TAG_START)) {
    const tag = (found[1] ?? "").toLowerCase();
    const end = html.indexOf(">", found.index);
    const at = { index: found.index, text: html.slice(found.index, end === -1 ? undefined : end + 1) };

    if (tag === "script" || tag.endsWith(":script")) return { reason: "a script", ...at };
    if (LOADING_TAGS.has(tag)) return { reason: "an element that loads another document", ...at };
    if (tag === "form" && !mayHoldForm) return { reason: "a form", ...at };

    for (const attribute of readAttributes(html, found.index + found[0].length)) {
      const reason = attributeReason(tag, attribute) ?? (mayHoldForm ? null : signInReason(tag, attribute));

      if (reason) return { reason, index: attribute.index, text: attribute.text };
    }
  }

  return null;
}

function textRefusal(html) {
  for (const [pattern, reason] of TEXT_REFUSALS) {
    const found = pattern.exec(html);

    if (found) return { reason, index: found.index, text: found[0] };
  }

  return null;
}

/* @invariant
 * A FORM IS SAFE ONLY AT AN ADDRESS NOBODY OWNS.
 *
 * A stand-in is drawn under the address it names, so a form or a password
 * field there would be a look-alike sign-in. Only the hosts listed here may
 * hold one: the form filling template draws its sign-up page on a reserved
 * .example name. They are listed whole, because accounts.google.com.example
 * is a .example name too. The hostname is parsed, never matched as text, and
 * a caller that names no address gets the refusal.
 */
function isFormAddress(address) {
  if (!address) return false;

  try {
    return FORM_HOSTS.has(new URL(address).hostname);
  } catch {
    return false;
  }
}

/* @invariant
 * A STAND-IN LOADS NOTHING: NO SCRIPT, NO ADDRESS BUT ITS OWN FRAGMENTS.
 *
 * The emulator serves a declared document in place of the real site, so
 * anything it loads would be fetched under that site's address. The stand-ins
 * the templates repository publishes are static drawings, and this check holds
 * them to that: no script or handler, no element that opens another document,
 * and every src, href, url() and import a data: URL or a fragment. It is a
 * refusal list over the text, read before the bytes are declared.
 *
 * One list, read in three places (ledger 2101): preview and code read it
 * before they declare the bytes, and the capture script reads it the moment
 * it has fetched them, before a browser starts, so a stand-in that breaks it
 * is refused in seconds instead of after a whole capture. The refusal leads with
 * the rule and names the line and the text that broke it, so the author can
 * fix the page without opening a capture log. This file imports nothing,
 * because the capture script loads it with Node's own type stripping.
 */
export function standInRefusal(html, address) {
  const refusal = tagRefusal(html, isFormAddress(address)) ?? textRefusal(html);

  if (!refusal) return null;

  const text = refusal.text.trim().replace(/\s+/g, " ");
  const excerpt = text.length > STAND_IN_EXCERPT_MAX ? `${text.slice(0, STAND_IN_EXCERPT_MAX)}…` : text;

  return `the stand-in holds ${refusal.reason}: ${excerpt} on line ${lineOf(html, refusal.index)}`;
}

// Ours, not in the monorepo file: every sample page at a real address opens
// with the line that says it is a sample, styled so it cannot scroll away.
const SAMPLE_LINE = /<body[^>]*>\s*<p class="sample-note">[^<]*from extension\.dev[^<]*It is not [^<]+<\/p>/i
const SAMPLE_STYLE = /\.sample-note \{\s*position: sticky;\s*top: 0;\s*z-index: 2147483647;\s*margin: 0;\s*padding: 8px 20px;\s*background: #e8eef7;\s*color: #3c4043;\s*font: 13px\/18px Arial, sans-serif;\s*\}/

export function missingSampleLabel(html) {
  if (!SAMPLE_LINE.test(html)) {
    return "does not open with the \"sample page from extension.dev\" line"
  }

  return SAMPLE_STYLE.test(html) && html.split("sample-note").length === 3
    ? null
    : "restyles the sample line, which has one fixed style"
}
