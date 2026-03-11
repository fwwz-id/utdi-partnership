"use client";

import { useCallback, useEffect, useRef } from "react";
import { useEditor, EditorContent, useEditorState, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Button } from "@/components/ui/button";
import {
  BoldIcon,
  ItalicIcon,
  ListIcon,
  ListOrderedIcon,
  Heading1Icon,
  Heading2Icon,
  ImageIcon,
  QuoteIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const DEFAULT_CONTENT: JSONContent = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

export type RichTextEditorContent = JSONContent;

export interface RichTextEditorProps {
  initialContent?: JSONContent | null;
  onChange?: (json: JSONContent) => void;
  onImageUpload?: (file: File) => Promise<string>;
  className?: string;
  editable?: boolean;
}

export function RichTextEditor({
  initialContent,
  onChange,
  onImageUpload,
  className,
  editable = true,
}: RichTextEditorProps) {
  const imageInputRef = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Image.configure({
        inline: false,
        allowBase64: false,
      }),
    ],
    content: initialContent ?? DEFAULT_CONTENT,
    editable,
    editorProps: {
      attributes: {
        class:
          "prose prose-sm dark:prose-invert max-w-none min-h-[200px] px-3 py-2 focus:outline-none",
      },
    },
    onUpdate: ({ editor }) => {
      onChange?.(editor.getJSON());
    },
  });

  const activeState = useEditorState({
    editor,
    selector: (snap) =>
      snap.editor
        ? {
            isBold: snap.editor.isActive("bold"),
            isItalic: snap.editor.isActive("italic"),
            isHeading1: snap.editor.isActive("heading", { level: 1 }),
            isHeading2: snap.editor.isActive("heading", { level: 2 }),
            isBulletList: snap.editor.isActive("bulletList"),
            isOrderedList: snap.editor.isActive("orderedList"),
            isBlockquote: snap.editor.isActive("blockquote"),
          }
        : null,
  });

  useEffect(() => {
    if (!editor || initialContent === undefined) return;
    const current = editor.getJSON();
    if (JSON.stringify(current) !== JSON.stringify(initialContent)) {
      editor.commands.setContent(initialContent ?? DEFAULT_CONTENT, { emitUpdate: false });
    }
  }, [editor, initialContent]);

  const handleImageClick = useCallback(() => {
    if (onImageUpload) {
      imageInputRef.current?.click();
    } else {
      const url = window.prompt("Enter image URL");
      if (url) editor?.chain().focus().setImage({ src: url }).run();
    }
  }, [editor, onImageUpload]);

  const handleImageFile = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file || !onImageUpload || !editor) return;
      try {
        const url = await onImageUpload(file);
        editor.chain().focus().setImage({ src: url }).run();
      } catch (err) {
        console.error("Image upload failed:", err);
      }
    },
    [editor, onImageUpload]
  );

  if (!editor) return null;

  const active = activeState ?? {
    isBold: false,
    isItalic: false,
    isHeading1: false,
    isHeading2: false,
    isBulletList: false,
    isOrderedList: false,
    isBlockquote: false,
  };

  return (
    <div className={cn("rounded-md border bg-background", className)}>
      {editable && (
        <div className="flex flex-wrap gap-1 border-b p-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={active.isBold ? "bg-muted" : ""}
            aria-label="Bold"
          >
            <BoldIcon className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={active.isItalic ? "bg-muted" : ""}
            aria-label="Italic"
          >
            <ItalicIcon className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 1 }).run()
            }
            className={active.isHeading1 ? "bg-muted" : ""}
            aria-label="Heading 1"
          >
            <Heading1Icon className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run()
            }
            className={active.isHeading2 ? "bg-muted" : ""}
            aria-label="Heading 2"
          >
            <Heading2Icon className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={active.isBulletList ? "bg-muted" : ""}
            aria-label="Bullet list"
          >
            <ListIcon className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={active.isOrderedList ? "bg-muted" : ""}
            aria-label="Ordered list"
          >
            <ListOrderedIcon className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={active.isBlockquote ? "bg-muted" : ""}
            aria-label="Quote"
          >
            <QuoteIcon className="h-4 w-4" />
          </Button>
          <input
            ref={imageInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            className="hidden"
            onChange={handleImageFile}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={handleImageClick}
            aria-label="Insert image"
          >
            <ImageIcon className="h-4 w-4" />
          </Button>
        </div>
      )}
      <EditorContent editor={editor} />
    </div>
  );
}
