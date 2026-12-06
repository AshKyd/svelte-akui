import { describe, expect, it } from "vitest";
import { getSchema } from "@tiptap/core";
import { MarkdownManager } from "@tiptap/markdown";
import StarterKit from "@tiptap/starter-kit";
import { dropConflictingMarks } from "./markdownMarks";

const extensions = [StarterKit];
const schema = getSchema(extensions);
const manager = new MarkdownManager({ extensions });

/** Builds and validates a document, as Tiptap does when it loads or inserts content. */
const checkedDoc = (json: ReturnType<typeof manager.parse>) => {
  const doc = schema.nodeFromJSON(json);
  doc.check();
  return doc;
};

/** Parses markdown the way the editor does, then builds the ProseMirror document. */
const buildDoc = (markdown: string) =>
  checkedDoc(dropConflictingMarks(manager.parse(markdown), schema));

describe("dropConflictingMarks", () => {
  it("reproduces the raw parse failure", () => {
    expect(() => checkedDoc(manager.parse("*`npm i`*"))).toThrow(
      /Invalid collection of marks/,
    );
  });

  it.each(["*`npm i`*", "**`npm i`**", "[`npm i`](https://example.com)"])(
    "keeps only the code mark for %j",
    (markdown) => {
      const text = buildDoc(markdown).firstChild?.firstChild;
      expect(text?.text).toBe("npm i");
      expect(text?.marks.map(({ type }) => type.name)).toEqual(["code"]);
    },
  );

  it("leaves compatible marks alone", () => {
    const text = buildDoc("***both***").firstChild?.firstChild;
    expect(text?.marks.map(({ type }) => type.name).sort()).toEqual([
      "bold",
      "italic",
    ]);
  });
});
