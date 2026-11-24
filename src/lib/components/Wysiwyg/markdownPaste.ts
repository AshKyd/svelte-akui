// ---------------------------------------------------------------------------
// Markdown paste detection
//
// ProseMirror inserts pasted plain text as plain paragraphs, so markdown copied from a text editor,
// a chat app or a README showed up as literal `#`, `**` and `- [ ]`. These helpers decide when a
// paste should go through the markdown parser instead.
// ---------------------------------------------------------------------------

/** Line-level markdown: headings, lists, task items, quotes, code fences, rules and tables. */
const BLOCK_MARKDOWN =
  /^(?:#{1,6}\s+\S|\s*(?:[-*+]|\d+[.)])\s+\S|\s*[-*+]\s+\[[ xX]\]|>\s?\S|```|~~~|(?:-{3,}|\*{3,}|_{3,})\s*$|\|.*\|\s*$)/m;

/** Inline markdown: bold, italic with underscores or stars, code, links and images. */
const INLINE_MARKDOWN =
  /(\*\*[^*\n]+\*\*|__[^_\n]+__|(?<![\w*])\*[^*\s][^*\n]*\*(?![\w*])|`[^`\n]+`|!?\[[^\]\n]+\]\([^)\s]+\))/;

/**
 * HTML tags that carry formatting of their own. Clipboard HTML without any of these (for example the
 * coloured `<div>`/`<span>` soup VS Code copies) holds nothing the markdown text doesn't.
 */
const SEMANTIC_HTML =
  /<(?:h[1-6]|ul|ol|li|strong|b|em|i|a|table|blockquote|img|hr|s|del)[\s>]/i;

/** Whether plain text contains markdown syntax worth parsing. */
export function looksLikeMarkdown(text: string): boolean {
  return BLOCK_MARKDOWN.test(text) || INLINE_MARKDOWN.test(text);
}

/**
 * Returns the pasted text to parse as markdown, or null to let the editor paste as usual.
 *
 * Why the HTML check: rich sources (web pages, Word, other notes) put real formatting in the HTML
 * flavour, which the editor already understands, so that wins. Code editors put the markdown source in
 * both flavours, with only styling in the HTML, so their HTML is ignored.
 */
export function markdownToParseFromPaste({
  text = "",
  html = "",
}: {
  text?: string;
  html?: string;
}): string | null {
  if (!text.trim()) return null;
  if (html && SEMANTIC_HTML.test(html)) return null;
  return looksLikeMarkdown(text) ? text : null;
}
