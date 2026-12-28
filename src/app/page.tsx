import { SiteHeader } from "@/components/layout/site-header";
import { About } from "@/components/sections/about";
import { Careers } from "@/components/sections/careers";
import { ChennaiBanner } from "@/components/sections/chennai-banner";
import { Faq } from "@/components/sections/faq";
import { Hero } from "@/components/sections/hero";
import { HomeApp } from "@/components/sections/home-app";
import { Interiors } from "@/components/sections/interiors";
import { LeadingCompany } from "@/components/sections/leading-company";
import { Packages } from "@/components/sections/packages";
import { ProjectStats } from "@/components/sections/project-stats";
import { Projects } from "@/components/sections/projects";
import { Residential } from "@/components/sections/residential";
import { Reviews } from "@/components/sections/reviews";
import { Stories } from "@/components/sections/stories";
import { Team } from "@/components/sections/team";
import { WhyUs } from "@/components/sections/why-us";
import { getContent } from "@/lib/content/store";

export default async function HomePage() {
  const { nav, links } = await getContent();

  return (
    <>
      <SiteHeader nav={nav} contact={links.contact} />
      <main>
        <Hero />
        <ProjectStats />
        <Stories />
        <About />
        <ChennaiBanner />
        <Residential />
        <Projects />
        <HomeApp />
        <LeadingCompany />
        <Interiors />
        <WhyUs />
        <Careers />
        <Team />
        <Packages />
        <Reviews />
        <Faq />
      </main>
    </>
  );
}
