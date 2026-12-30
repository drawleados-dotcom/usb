"use client";

import { Image as ImageExtension } from "@tiptap/extension-image";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Minus, Quote, Redo2, Underline, Undo2, type LucideIcon } from "lucide-react";
import { useState } from "react";
import type { DocNode } from "@/lib/blog/doc";
import { LINK } from "@/lib/content/patterns";
import { cn } from "@/lib/utils";
import { Input, primaryButton, secondaryButton } from "./form";
import { MediaPicker } from "./media-picker";
import { Modal } from "./modal";

const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    code: false,
    codeBlock: false,
    link: { openOnClick: false, defaultProtocol: "https", isAllowedUri: (url) => LINK.test(url) },
  }),
  ImageExtension,
];

const contentClass = cn(
  "min-h-[320px] px-4 py-4 text-[16px] leading-7 text-ink outline-none [&>*+*]:mt-4",
  "[&_h2]:font-heading [&_h2]:text-[24px] [&_h2]:font-semibold [&_h2]:text-navy [&_h3]:font-heading [&_h3]:text-[19px] [&_h3]:font-semibold [&_h3]:text-navy",
  "[&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:underline [&_a]:decoration-amber-dot [&_a]:underline-offset-4",
  "[&_blockquote]:rounded-xl [&_blockquote]:bg-cream [&_blockquote]:px-5 [&_blockquote]:py-3 [&_hr]:border-black/15",
  "[&_img]:max-h-[420px] [&_img]:rounded-xl [&_img.ProseMirror-selectednode]:outline-2 [&_img.ProseMirror-selectednode]:outline-amber-dot",
);

function ToolButton({ icon: Icon, label, active, disabled, onClick }: { icon: LucideIcon; label: string; active?: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      // Keeps the cursor in the article, so typing can continue straight away.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn("flex size-10 items-center justify-center rounded-lg transition disabled:opacity-30", active ? "bg-brand text-black" : "text-slate hover:bg-black/5")}
    >
      <Icon className="size-[18px]" />
    </button>
  );
}

function LinkForm({ editor, onDone }: { editor: Editor; onDone: () => void }) {
  const current = String(editor.getAttributes("link").href ?? "");
  const [href, setHref] = useState(current);
  const [error, setError] = useState("");

  function apply() {
    const value = /^[\w-]+(\.[\w-]+)+/.test(href.trim()) ? `https://${href.trim()}` : href.trim();
    if (!LINK.test(value)) return setError("Start with https://, tel:, mailto:, / or #.");
    const chain = editor.chain().focus().extendMarkRange("link");
    // With nothing selected, the address itself becomes the link text.
    if (editor.state.selection.empty && !current) chain.insertContent({ type: "text", text: value, marks: [{ type: "link", attrs: { href: value } }] }).run();
    else chain.setLink({ href: value }).run();
    onDone();
  }

  return (
    <div>
      <Input
        id="link-address"
        label="Address"
        value={href}
        placeholder="https://"
        onChange={(event) => setHref(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          apply();
        }}
      />
      {error && <p role="alert" className="mt-1.5 text-[13px] text-red-700">{error}</p>}
      <div className="mt-5 flex gap-3">
        <button type="button" onClick={apply} className={primaryButton}>Save link</button>
        {current && (
          <button
            type="button"
            className={secondaryButton}
            onClick={() => {
              editor.chain().focus().extendMarkRange("link").unsetLink().run();
              onDone();
            }}
          >
            Remove link
          </button>
        )}
      </div>
    </div>
  );
}

function AltForm({ editor, onDone }: { editor: Editor; onDone: () => void }) {
  const [alt, setAlt] = useState(String(editor.getAttributes("image").alt ?? ""));
  return (
    <div>
      <Input id="image-alt" label="Photo description" maxLength={160} value={alt} onChange={(event) => setAlt(event.target.value)} />
      <p className="mt-1.5 text-[13px] text-slate-light">Read aloud to visitors who can&apos;t see the photo.</p>
      <button
        type="button"
        className={cn(primaryButton, "mt-5")}
        onClick={() => {
          editor.chain().focus().updateAttributes("image", { alt }).run();
          onDone();
        }}
      >
        Save description
      </button>
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const [dialog, setDialog] = useState<"link" | "image" | "alt" | null>(null);
  const close = () => setDialog(null);
  const active = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bullets: e.isActive("bulletList"),
      numbers: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      image: e.isActive("image"),
      undo: e.can().undo(),
      redo: e.can().redo(),
    }),
  });
  const run = () => editor.chain().focus();

  return (
    <div role="toolbar" aria-label="Formatting" className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 rounded-t-lg border-b border-black/10 bg-white p-1.5 max-lg:top-16">
      <ToolButton icon={Heading2} label="Heading" active={active.h2} onClick={() => run().toggleHeading({ level: 2 }).run()} />
      <ToolButton icon={Heading3} label="Small heading" active={active.h3} onClick={() => run().toggleHeading({ level: 3 }).run()} />
      <ToolButton icon={Bold} label="Bold" active={active.bold} onClick={() => run().toggleBold().run()} />
      <ToolButton icon={Italic} label="Italic" active={active.italic} onClick={() => run().toggleItalic().run()} />
      <ToolButton icon={Underline} label="Underline" active={active.underline} onClick={() => run().toggleUnderline().run()} />
      <ToolButton icon={Link2} label="Link" active={active.link} onClick={() => setDialog("link")} />
      <ToolButton icon={List} label="Bulleted list" active={active.bullets} onClick={() => run().toggleBulletList().run()} />
      <ToolButton icon={ListOrdered} label="Numbered list" active={active.numbers} onClick={() => run().toggleOrderedList().run()} />
      <ToolButton icon={Quote} label="Highlighted quote" active={active.quote} onClick={() => run().toggleBlockquote().run()} />
      <ToolButton icon={Minus} label="Dividing line" onClick={() => run().setHorizontalRule().run()} />
      <ToolButton icon={ImagePlus} label="Add photo" onClick={() => setDialog("image")} />
      {active.image && (
        <button type="button" onClick={() => setDialog("alt")} className="h-10 rounded-lg px-3 text-[14px] text-slate hover:bg-black/5">
          Describe photo
        </button>
      )}
      <span className="ml-auto flex">
        <ToolButton icon={Undo2} label="Undo" disabled={!active.undo} onClick={() => run().undo().run()} />
        <ToolButton icon={Redo2} label="Redo" disabled={!active.redo} onClick={() => run().redo().run()} />
      </span>
      <Modal open={dialog === "link"} onClose={close} title="Link">
        <LinkForm editor={editor} onDone={close} />
      </Modal>
      <Modal open={dialog === "alt"} onClose={close} title="Describe photo">
        <AltForm editor={editor} onDone={close} />
      </Modal>
      <MediaPicker open={dialog === "image"} onClose={close} onPick={(src) => run().setImage({ src }).run()} />
    </div>
  );
}

export function RichText({ initial, labelledBy, onChange }: { initial: DocNode; labelledBy: string; onChange: (doc: DocNode) => void }) {
  const editor = useEditor({
    extensions,
    content: initial,
    // The page is rendered on the server first, where the editor can't run.
    immediatelyRender: false,
    editorProps: { attributes: { class: contentClass, role: "textbox", "aria-multiline": "true", "aria-labelledby": labelledBy } },
    // The copy makes ordinary objects. The editor's own ones lose links and photos on the way to the server.
    onUpdate: ({ editor: current }) => onChange(JSON.parse(JSON.stringify(current.getJSON()))),
  });
  if (!editor) return <div className="min-h-[380px] rounded-lg border border-black/15" />;
  return (
    <div className="rounded-lg border border-black/15 focus-within:border-amber-dot">
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}
