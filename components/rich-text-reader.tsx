"use client";

import React from "react";
import type { JSONContent } from "@tiptap/react";

type RichTextReaderProps = {
  content: JSONContent | Record<string, unknown> | null | undefined;
  className?: string;
  headingPreset?: "default" | "compact";
};

const defaultHeadingClasses: Record<1 | 2 | 3 | 4 | 5 | 6, string> = {
  1: "text-4xl font-extrabold mt-8 mb-4 leading-tight",
  2: "text-3xl font-bold mt-7 mb-3 leading-tight",
  3: "text-2xl font-semibold mt-6 mb-3 leading-snug",
  4: "text-xl font-semibold mt-5 mb-2 leading-snug",
  5: "text-lg font-medium mt-4 mb-2 leading-snug",
  6: "text-base font-medium mt-4 mb-2 uppercase tracking-wide text-muted-foreground",
};

const compactHeadingClasses: Record<1 | 2 | 3 | 4 | 5 | 6, string> = {
  1: "text-2xl sm:text-3xl md:text-4xl font-bold mt-5 md:mt-6 mb-2 md:mb-3 leading-tight",
  2: "text-xl sm:text-2xl md:text-3xl font-semibold mt-4 md:mt-5 mb-2 leading-snug",
  3: "text-lg sm:text-xl md:text-2xl font-semibold mt-4 mb-2 leading-snug",
  4: "text-base sm:text-lg md:text-xl font-semibold mt-3 md:mt-4 mb-2 leading-snug",
  5: "text-sm sm:text-base md:text-lg font-medium mt-3 mb-1 leading-snug",
  6: "text-xs sm:text-sm md:text-base font-medium mt-3 mb-1 uppercase tracking-wide text-muted-foreground",
};

function getHeadingClasses(
  level: 1 | 2 | 3 | 4 | 5 | 6,
  preset: "default" | "compact"
): string {
  return preset === "compact"
    ? compactHeadingClasses[level]
    : defaultHeadingClasses[level];
}

function renderNode(
  node: JSONContent,
  headingPreset: "default" | "compact",
  key?: number | string
): React.ReactNode {
  if (!node) return null;
  const type = node.type || "paragraph";
  const content = node.content?.map((child, idx) =>
    renderNode(child as JSONContent, headingPreset, idx)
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
      const normalizedLevel = Math.min(6, Math.max(1, level)) as 1 | 2 | 3 | 4 | 5 | 6;
      const H = ["h1", "h2", "h3", "h4", "h5", "h6"][
        normalizedLevel - 1
      ] as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
      return wrap(
        React.createElement(
          H,
          { className: getHeadingClasses(normalizedLevel, headingPreset) },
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

export function RichTextReader({
  content,
  className,
  headingPreset = "default",
}: RichTextReaderProps) {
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
          {renderNode(node as JSONContent, headingPreset)}
        </React.Fragment>
      ))}
    </div>
  );
}
