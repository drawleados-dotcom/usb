import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { ContentLink } from "@/components/shared/content-link";
import { Heading, Lead } from "@/components/shared/heading";
import { Lines } from "@/components/shared/lines";
import { SectionBadge } from "@/components/shared/section-badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { projectStatuses, type Content } from "@/lib/content/defaults";
import { getContent } from "@/lib/content/store";

function ProjectCard({ project, href }: { project: Content["projects"][number]; href: string }) {
  return (
    <article className="flex w-[300px] shrink-0 snap-start flex-col overflow-hidden rounded-[40px] bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_2px_4px_rgba(0,0,0,0.12)] md:w-[410px]">
      <div className="relative aspect-[410/516]">
        <Image src={project.image} alt={`${project.name}, ${project.location}`} fill sizes="410px" className="object-cover" />
      </div>
      <div className="px-[19px] pt-4 pb-[25px]">
        <h3 className="font-heading text-[25px] leading-10 font-medium tracking-[-0.044em] md:text-[32px]">{project.name}</h3>
        <p className="mt-[2px] text-[16px] leading-5 text-black/60">{project.location}</p>
        <ul className="mt-[10px] flex flex-wrap gap-[9px] text-[12px] leading-5 font-medium text-[#181613]">
          <li className="rounded-full bg-[#f5f5f5] px-[9px]">{project.plot}</li>
          <li className="rounded-full bg-[#f5f5f5] px-[9px]">{project.buildUp}</li>
        </ul>
        <ContentLink href={href} className="group mt-[15px] inline-flex items-center gap-[10px] text-[14px] leading-[22px] font-medium uppercase">
          View Project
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
      <Tabs defaultValue={tabs[0]?.value} className="mt-7">
        <TabsList aria-label="Project status">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {tabs.map((tab) => (
          <TabsContent key={tab.value} value={tab.value} className="mt-8 text-left md:mt-[55px]">
            <div className="no-scrollbar flex snap-x snap-proximity gap-5 overflow-x-auto scroll-pl-(--gutter) px-(--gutter) py-1 [--gutter:20px] md:[--gutter:max(56px,calc((100vw-1440px)/2+56px))]">
              {tab.projects.map((item, i) => (
                <ProjectCard key={i} project={item} href={item.link || links.projects} />
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
      <Button asChild className="mt-[17px]">
        <ContentLink href={links.projects}>View Project</ContentLink>
      </Button>
    </section>
  );
}
