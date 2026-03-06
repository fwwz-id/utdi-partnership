"use client";

import React from "react";
import type { JSONContent } from "@tiptap/react";

type RichTextReaderProps = {
  content: JSONContent | Record<string, unknown> | null | undefined;
  className?: string;
};

function renderNode(node: JSONContent, key?: number | string): React.ReactNode {
  if (!node) return null;
  const type = node.type || "paragraph";
  const content = node.content?.map((child, idx) =>
    renderNode(child as JSONContent, idx)
  );

  const wrap = (x: React.ReactNode) =>
    key !== undefined ? <React.Fragment key={key}>{x}</React.Fragment> : x;

  switch (type) {
    case "doc":
      return wrap(<div className="space-y-3">{content}</div>);
    case "paragraph":
      return wrap(<p className="leading-7">{content ?? null}</p>);
    case "heading": {
      const level = (node.attrs?.level as number) ?? 1;
      const H = ["h1", "h2", "h3", "h4", "h5", "h6"][
        Math.min(5, Math.max(0, level - 1))
      ] as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
      return wrap(
        React.createElement(
          H,
          { className: "font-semibold mt-4 mb-2" },
          content
        )
      );
    }
    case "bulletList":
      return wrap(<ul className="list-disc pl-6 space-y-1">{content}</ul>);
    case "orderedList":
      return wrap(<ol className="list-decimal pl-6 space-y-1">{content}</ol>);
    case "listItem":
      return wrap(<li>{content}</li>);
    case "blockquote":
      return wrap(
        <blockquote className="border-l-4 border-muted-foreground/30 pl-4 italic text-muted-foreground">
          {content}
        </blockquote>
      );
    case "codeBlock":
      return wrap(
        <pre className="rounded-md bg-muted p-4 overflow-x-auto text-sm">
          <code>{content}</code>
        </pre>
      );
    case "text":
      if (node.marks?.length) {
        let out: React.ReactNode = node.text ?? "";
        for (const mark of node.marks ?? []) {
          if (mark.type === "bold") out = <strong>{out}</strong>;
          else if (mark.type === "italic") out = <em>{out}</em>;
          else if (mark.type === "link")
            out = (
              <a
                href={mark.attrs?.href as string}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline"
              >
                {out}
              </a>
            );
          else if (mark.type === "code") out = <code className="rounded bg-muted px-1">{out}</code>;
        }
        return wrap(<>{out}</>);
      }
      return wrap(<>{node.text ?? ""}</>);
    case "image": {
      const src = node.attrs?.src as string | undefined;
      const alt = (node.attrs?.alt as string) ?? "";
      if (!src) return null;
      return wrap(
        <span className="block my-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            className="max-w-full h-auto rounded-lg border"
          />
        </span>
      );
    }
    case "hardBreak":
      return wrap(<br />);
    default:
      return wrap(content ? <span>{content}</span> : null);
  }
}

export function RichTextReader({ content, className }: RichTextReaderProps) {
  if (content == null) return null;
  const doc = content as JSONContent;
  const list =
    doc.type === "doc" && Array.isArray(doc.content) && doc.content.length > 0
      ? doc.content
      : doc.type === "doc"
        ? null
        : [doc];
  if (!list || list.length === 0) return null;
  return (
    <div className={className}>
      {list.map((node, i) => (
        <React.Fragment key={i}>
          {renderNode(node as JSONContent)}
        </React.Fragment>
      ))}
    </div>
  );
}
