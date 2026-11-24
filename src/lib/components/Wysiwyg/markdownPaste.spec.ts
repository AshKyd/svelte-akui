import { describe, expect, it } from "vitest";
import { looksLikeMarkdown, markdownToParseFromPaste } from "./markdownPaste";

describe("looksLikeMarkdown", () => {
  it.each([
    "# Shopping",
    "Intro\n\n## Section",
    "- milk\n- eggs",
    "1. first\n2. second",
    "- [ ] task",
    "> quoted",
    "```js\nconst x = 1;\n```",
    "---",
    "| a | b |\n| - | - |",
    "some **bold** text",
    "some *italic* text",
    "use `npm install`",
    "see [docs](https://example.com)",
  ])("detects %j", (text) => {
    expect(looksLikeMarkdown(text)).toBe(true);
  });

  it.each([
    "just a sentence",
    "2 * 3 * 4 = 24",
    "snake_case_name",
    "https://example.com/some_path",
    "#hashtag",
    "-5 degrees",
  ])("ignores %j", (text) => {
    expect(looksLikeMarkdown(text)).toBe(false);
  });
});

describe("markdownToParseFromPaste", () => {
  it("returns markdown text with no HTML", () => {
    expect(markdownToParseFromPaste({ text: "# Title" })).toBe("# Title");
  });

  it("ignores styling-only HTML from code editors", () => {
    const html = '<div style="color:#ccc"><span># Title</span></div>';
    expect(markdownToParseFromPaste({ text: "# Title", html })).toBe("# Title");
  });

  it("lets rich HTML win", () => {
    const html = "<h1>Title</h1>";
    expect(markdownToParseFromPaste({ text: "# Title", html })).toBeNull();
  });

  it("skips plain text and empty pastes", () => {
    expect(markdownToParseFromPaste({ text: "hello" })).toBeNull();
    expect(markdownToParseFromPaste({ text: "  " })).toBeNull();
    expect(markdownToParseFromPaste({})).toBeNull();
  });
});
