import type { JSONContent } from "@tiptap/core";
import type { Schema } from "@tiptap/pm/model";

type JSONMark = NonNullable<JSONContent["marks"]>[number];

/**
 * Drops marks the schema can't hold together on one node, keeping code marks first.
 *
 * Why: markdown can nest marks that ProseMirror forbids. `` *`npm i`* `` or `` [`x`](url) `` parse
 * (via `@tiptap/markdown`) to text with `code` plus `italic`/`link`, but Tiptap's `code` mark
 * excludes every other mark, so building the document threw "Invalid collection of marks for node
 * text: code,italic". Keeping the code mark keeps the text readable as code; the outer formatting
 * is lost.
 */
export function dropConflictingMarks(
  node: JSONContent,
  schema: Schema,
): JSONContent {
  const content = node.content?.map((child) =>
    dropConflictingMarks(child, schema),
  );
  const withContent = content ? { ...node, content } : node;
  if (!node.marks || node.marks.length < 2) return withContent;

  const isCode = ({ type }: JSONMark) => Boolean(schema.marks[type]?.spec.code);
  const codeFirst = [
    ...node.marks.filter(isCode),
    ...node.marks.filter((mark) => !isCode(mark)),
  ];

  const kept = codeFirst.reduce<JSONMark[]>((keptMarks, mark) => {
    const type = schema.marks[mark.type];
    // Unknown marks are left for Tiptap to handle as before.
    if (!type) return [...keptMarks, mark];
    const clashes = keptMarks.some(({ type: keptName }) => {
      const keptType = schema.marks[keptName];
      return keptType && (keptType.excludes(type) || type.excludes(keptType));
    });
    return clashes ? keptMarks : [...keptMarks, mark];
  }, []);

  // Keep the original order of the marks that survive.
  return {
    ...withContent,
    marks: node.marks.filter((mark) => kept.includes(mark)),
  };
}
