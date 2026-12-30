import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { ContentLink } from "@/components/shared/content-link";
import { Heading, Lead } from "@/components/shared/heading";
import { Lines } from "@/components/shared/lines";
import { SectionBadge } from "@/components/shared/section-badge";
import { Button } from "@/components/ui/button";
import { projectStatuses, type Content } from "@/lib/content/defaults";
import { getContent } from "@/lib/content/store";
import { ProjectTabs } from "./project-tabs";

function ProjectCard({ project, href, button }: { project: Content["projects"][number]; href: string; button: string }) {
  return (
    <article className="flex w-(--card) shrink-0 snap-start flex-col overflow-hidden rounded-[20px] bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_2px_4px_rgba(0,0,0,0.12)]">
      <div className="relative aspect-[410/516] pin:aspect-auto pin:min-h-0 pin:flex-1">
        <Image src={project.image} alt={`${project.name}, ${project.location}`} fill sizes="(min-width: 768px) 660px, 480px" className="object-cover" />
      </div>
      <div className="px-[19px] pt-4 pb-[25px]">
        <h3 className="font-heading text-[25px] leading-10 font-medium tracking-[-0.044em] md:text-[32px]">{project.name}</h3>
        <p className="mt-[2px] text-[16px] leading-5 text-black/60">{project.location}</p>
        <ul className="mt-[10px] flex flex-wrap gap-[9px] text-[12px] leading-5 font-medium text-[#181613]">
          <li className="rounded-full bg-[#f5f5f5] px-[9px]">{project.plot}</li>
          <li className="rounded-full bg-[#f5f5f5] px-[9px]">{project.buildUp}</li>
        </ul>
        <ContentLink href={href} className="group mt-[15px] inline-flex items-center gap-[10px] text-[14px] leading-[22px] font-medium uppercase">
          {button}
          <span className="flex size-[22px] items-center justify-center rounded-full bg-graphite text-white transition-transform group-hover:translate-x-0.5">
            <ArrowRight className="size-[14px]" />
          </span>
        </ContentLink>
      </div>
    </article>
  );
}

export async function Projects() {
  const { text, projects, links } = await getContent();
  const tabs = projectStatuses
    .map((status) => ({ ...status, projects: projects.filter((project) => project.status === status.value) }))
    .filter((tab) => tab.projects.length > 0);

  return (
    <section id="projects" className="pt-[51px] text-center">
      <div className="frame">
        <SectionBadge className="sm:text-[14px]">{text.projectsBadge}</SectionBadge>
        <Heading className="mt-[11px] leading-[1.238] font-medium">
          <Lines text={text.projectsTitle} />
        </Heading>
        <Lead className="mx-auto mt-[11px] max-w-[1140px]">
          <Lines text={text.projectsText} />
        </Lead>
      </div>
      <ProjectTabs
        tabs={tabs.map((tab) => ({
          value: tab.value,
          label: tab.label,
          count: tab.projects.length,
          cards: tab.projects.map((item, i) => <ProjectCard key={i} project={item} href={item.link || links.projects} button={text.projectsCardButton} />),
        }))}
      />
      <Button asChild className="mt-[17px]">
        <ContentLink href={links.projects}>{text.projectsButton}</ContentLink>
      </Button>
    </section>
  );
}
