import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { RichTextReader } from "./rich-text-reader";

describe("RichTextReader", () => {
  test("returns null for null content", () => {
    const { container } = render(<RichTextReader content={null} />);
    expect(container.firstChild).toBeNull();
  });

  test("returns null for undefined content", () => {
    const { container } = render(<RichTextReader content={undefined} />);
    expect(container.firstChild).toBeNull();
  });

  test("returns null for empty doc content", () => {
    const { container } = render(
      <RichTextReader content={{ type: "doc", content: [] }} />
    );
    expect(container.firstChild).toBeNull();
  });

  test("renders paragraph with text", () => {
    const content = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: "Hello world" }],
        },
      ],
    };
    render(<RichTextReader content={content} />);
    expect(screen.getByText("Hello world")).toBeDefined();
  });

  test("renders bold text", () => {
    const content = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "Bold part",
              marks: [{ type: "bold" }],
            },
          ],
        },
      ],
    };
    const { container } = render(<RichTextReader content={content} />);
    const strong = container.querySelector("strong");
    expect(strong).toBeDefined();
    expect(strong?.textContent).toBe("Bold part");
  });

  test("renders heading with level", () => {
    const content = {
      type: "doc",
      content: [
        {
          type: "heading",
          attrs: { level: 1 },
          content: [{ type: "text", text: "Title" }],
        },
      ],
    };
    render(<RichTextReader content={content} />);
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1).toBeDefined();
    expect(h1.textContent).toBe("Title");
  });

  test("renders bullet list", () => {
    const content = {
      type: "doc",
      content: [
        {
          type: "bulletList",
          content: [
            {
              type: "listItem",
              content: [
                {
                  type: "paragraph",
                  content: [{ type: "text", text: "Item one" }],
                },
              ],
            },
            {
              type: "listItem",
              content: [
                {
                  type: "paragraph",
                  content: [{ type: "text", text: "Item two" }],
                },
              ],
            },
          ],
        },
      ],
    };
    render(<RichTextReader content={content} />);
    expect(screen.getByText("Item one")).toBeDefined();
    expect(screen.getByText("Item two")).toBeDefined();
    const ul = document.querySelector("ul.list-disc");
    expect(ul).toBeDefined();
  });

  test("renders blockquote", () => {
    const content = {
      type: "doc",
      content: [
        {
          type: "blockquote",
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: "Quoted text" }],
            },
          ],
        },
      ],
    };
    render(<RichTextReader content={content} />);
    expect(screen.getByText("Quoted text")).toBeDefined();
    const blockquote = document.querySelector("blockquote");
    expect(blockquote).toBeDefined();
  });

  test("renders image with src", () => {
    const content = {
      type: "doc",
      content: [
        {
          type: "image",
          attrs: { src: "/test.jpg", alt: "Test" },
        },
      ],
    };
    const { container } = render(<RichTextReader content={content} />);
    const img = container.querySelector('img[src="/test.jpg"]');
    expect(img).toBeDefined();
    expect(img?.getAttribute("alt")).toBe("Test");
  });
});
