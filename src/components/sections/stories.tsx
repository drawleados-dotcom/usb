import { Play } from "lucide-react";
import Image from "next/image";
import { ContentLink } from "@/components/shared/content-link";
import { Heading } from "@/components/shared/heading";
import { YouTubeIcon } from "@/components/shared/icons";
import { Lines } from "@/components/shared/lines";
import type { Content } from "@/lib/content/defaults";
import { getContent } from "@/lib/content/store";

function Channel({ channel, href }: { channel: Content["channel"]; href: string }) {
  return (
    <div className="flex items-center gap-3 max-sm:w-full sm:gap-4">
      <span className="flex size-14 shrink-0 items-center justify-center rounded-full border-2 border-brand bg-white">
        <Image src="/images/logo.png" alt="" width={38} height={27} />
      </span>
      <p className="mr-auto min-w-0 leading-5 sm:mr-3">
        <span className="block text-[15px] font-semibold text-navy">{channel.name}</span>
        <span className="block text-[14px] text-slate">{channel.subscribers} subscribers</span>
      </p>
      <ContentLink
        href={href}
        aria-label={`Subscribe to ${channel.name} on YouTube`}
        className="flex h-11 shrink-0 items-center gap-2.5 rounded-full bg-youtube px-5 text-[15px] font-semibold text-white transition hover:brightness-90"
      >
        <YouTubeIcon className="h-[14px] w-5 max-sm:hidden" />
        Subscribe
      </ContentLink>
    </div>
  );
}

function StoryCard({ story, href }: { story: Content["stories"][number]; href: string }) {
  return (
    <ContentLink href={href} aria-label={`Watch the home tour: ${story.name}, ${story.location}`} className="group block rounded-[20px] focus-visible:outline-offset-4">
      <span className="relative block aspect-[4/3] overflow-hidden rounded-[20px] bg-black/5">
        <Image
          src={story.image}
          alt=""
          fill
          sizes="(min-width: 1280px) 420px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <span className="absolute bottom-3 left-3 flex h-10 items-center gap-2 rounded-full bg-brand pr-4 pl-3.5 text-[14px] font-semibold text-black">
          <Play className="size-4 fill-current" />
          Watch tour
        </span>
      </span>
      <span className="mt-4 block font-heading text-[20px] leading-7 font-semibold tracking-[-0.02em] text-navy">{story.name}</span>
      <span className="mt-0.5 block text-[15px] leading-6 text-slate">{story.location}</span>
    </ContentLink>
  );
}

export async function Stories() {
  const { text, channel, stories, links } = await getContent();
  return (
    <section aria-label="Customer stories" className="frame pt-10 pb-16 md:pb-20">
      <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <Heading className="text-navy">
            <Lines text={text.storiesTitle} />
          </Heading>
          <p className="mt-2 text-[clamp(16px,1.25vw,18px)] leading-[1.556] text-slate">
            <Lines text={text.storiesText} />
          </p>
        </div>
        <Channel channel={channel} href={links.youtube} />
      </div>
      <ul className="mt-8 grid gap-x-6 gap-y-9 sm:grid-cols-2 md:mt-10 xl:grid-cols-4">
        {stories.map((story, i) => (
          <li key={i}>
            <StoryCard story={story} href={story.link || links.tour} />
          </li>
        ))}
      </ul>
    </section>
  );
}
