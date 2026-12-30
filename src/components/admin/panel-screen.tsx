import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { areas, findPanel, type Area } from "@/lib/content/panels";
import type { Item } from "@/lib/content/schema";
import { readContent } from "@/lib/content/store";
import { Editor } from "./editor";
import { LinkList, type LinkListItem } from "./link-list";
import { PageTitle } from "./page-title";

type AreaScreenProps = { path: string; back?: { href: string; label: string }; extra?: LinkListItem[] };

/** The list of screens in one area, such as the sections of the homepage. */
export async function AreaScreen({ path, back, extra = [] }: AreaScreenProps) {
  await requireAdmin();
  const area = areas.find((item) => item.path === path);
  if (!area) notFound();
  return (
    <>
      <PageTitle title={area.title} text={area.description} back={back} />
      <LinkList
        items={[...area.panels.map((panel) => ({ href: `/admin/${path}/${panel.id}`, title: panel.title, text: panel.description })), ...extra]}
      />
    </>
  );
}

export async function PanelEditor({ path }: { path: string }) {
  await requireAdmin();
  const panel = findPanel(path);
  if (!panel) notFound();
  const content = readContent();
  return <Editor key={path} path={path} panel={panel} initial={panel.parts.map((part) => content[part.key] as Item | Item[])} />;
}

/** One screen of an area. */
export async function PanelScreen({ path, panel: id }: { path: string; panel: string }) {
  await requireAdmin();
  const area: Area | undefined = areas.find((item) => item.path === path);
  const panel = area?.panels.find((item) => item.id === id);
  if (!area || !panel) notFound();
  return (
    <>
      <PageTitle title={panel.title} text={panel.description} view={panel.view} back={{ href: `/admin/${path}`, label: area.title }} />
      <PanelEditor path={`${path}/${id}`} />
    </>
  );
}
