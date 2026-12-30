import { SiteShell } from "@/components/layout/site-shell";
import { About } from "@/components/sections/about";
import { Careers } from "@/components/sections/careers";
import { ChennaiBanner } from "@/components/sections/chennai-banner";
import { Contact } from "@/components/sections/contact";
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
import { pageMetadata } from "@/lib/content/metadata";
import { getContent } from "@/lib/content/store";

export async function generateMetadata() {
  return pageMetadata({ ...(await getContent()).seoHome, path: "/" });
}

export default function HomePage() {
  return (
    <SiteShell path="/">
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
        <Contact />
      </main>
    </SiteShell>
  );
}
