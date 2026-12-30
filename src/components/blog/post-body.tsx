import Image from "next/image";
import { ContentLink } from "@/components/shared/content-link";
import type { DocNode, Mark } from "@/lib/blog/doc";

const marks: Record<string, (children: React.ReactNode, mark: Mark) => React.ReactNode> = {
  bold: (children) => <strong className="font-semibold text-navy">{children}</strong>,
  italic: (children) => <em>{children}</em>,
  underline: (children) => <u>{children}</u>,
  strike: (children) => <s>{children}</s>,
  link: (children, mark) => (
    <ContentLink href={mark.attrs!.href!} className="font-medium text-navy underline decoration-amber-dot underline-offset-4 hover:decoration-2">
      {children}
    </ContentLink>
  ),
};

function Node({ node }: { node: DocNode }): React.ReactNode {
  const children = node.content?.map((child, i) => <Node key={i} node={child} />);
  switch (node.type) {
    case "text":
      return (node.marks ?? []).reduce<React.ReactNode>((text, mark) => marks[mark.type]?.(text, mark) ?? text, node.text);
    case "paragraph":
      return children?.length ? <p>{children}</p> : null;
    case "heading":
      return node.attrs?.level === 3 ? (
        <h3 className="mt-4 font-heading text-[20px] leading-tight font-semibold text-navy md:text-[22px]">{children}</h3>
      ) : (
        <h2 className="mt-6 font-heading text-[24px] leading-tight font-semibold text-navy md:text-[30px]">{children}</h2>
      );
    case "bulletList":
      return <ul className="grid list-disc gap-2 pl-6 marker:text-amber-dot">{children}</ul>;
    case "orderedList":
      return <ol start={node.attrs?.start} className="grid list-decimal gap-2 pl-6">{children}</ol>;
    case "listItem":
      return <li className="[&>*+*]:mt-2">{children}</li>;
    case "blockquote":
      return <blockquote className="grid gap-3 rounded-2xl bg-cream px-6 py-5 text-navy">{children}</blockquote>;
    case "image":
      return (
        <Image src={node.attrs!.src!} alt={node.attrs!.alt ?? ""} width={1520} height={900} sizes="(min-width: 800px) 760px, 100vw" className="my-2 h-auto w-full rounded-2xl" />
      );
    case "horizontalRule":
      return <hr className="my-4 border-black/10" />;
    case "hardBreak":
      return <br />;
    default:
      return children;
  }
}

export const PostBody = ({ body }: { body: DocNode }) => (
  <div className="grid gap-5 text-[17px] leading-[1.75] text-slate md:text-[18px]">
    <Node node={body} />
  </div>
);
