import { Play } from "lucide-react";
import Image from "next/image";
import { ContentLink } from "@/components/shared/content-link";
import { CheckDisc, YouTubeIcon } from "@/components/shared/icons";
import type { Content } from "@/lib/content/defaults";
import { getContent } from "@/lib/content/store";

function ChannelCard({ channel, href }: { channel: Content["channel"]; href: string }) {
  return (
    <div className="flex min-h-36 flex-col items-start gap-5 rounded-3xl border border-black/5 bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.05)] sm:flex-row sm:items-center md:px-8">
      <Image src="/images/channel-avatar.png" alt="" width={94} height={94} className="-m-[7px] shrink-0" />
      <div className="grow">
        <h2 className="flex items-center gap-[10px] font-heading text-[20px] leading-[30px] font-semibold tracking-[-0.06em] text-navy md:text-[24px]">
          {channel.name}
          <CheckDisc className="size-4 text-amber-dot" />
        </h2>
        <p className="mt-1 flex flex-wrap gap-x-[13px] text-[14px] leading-5 text-slate-light [&_b]:font-bold [&_b]:text-navy">
          <span><b>{channel.subscribers}</b> subscribers</span>
          <span aria-hidden className="text-[#cbd5e1]">•</span>
          <span><b>{channel.stories}</b> project stories</span>
          <span aria-hidden className="text-[#cbd5e1]">•</span>
          <span><b>{channel.views}</b> views</span>
        </p>
      </div>
      <ContentLink
        href={href}
        className="flex h-11 items-center gap-[10px] rounded-full bg-youtube px-6 text-[14px] font-medium text-white transition hover:brightness-95"
      >
        <YouTubeIcon className="h-[14px] w-5" />
        Subscribe
        <span className="flex h-5 items-center rounded-full bg-white px-[14px] text-[12px] text-black">{channel.subscribers}</span>
      </ContentLink>
    </div>
  );
}

function StoryCard({ story, href }: { story: Content["stories"][number]; href: string }) {
  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-[0_1px_3px_rgba(0,0,0,0.3)]">
      <ContentLink href={href} aria-label={`Watch the ${story.name} home tour`} className="relative block h-[164px]">
        <Image src={story.image} alt="" fill sizes="(min-width: 1280px) 313px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
        <span className="absolute top-1/2 left-1/2 flex size-[46px] -translate-x-1/2 -translate-y-[72%] items-center justify-center rounded-full bg-play text-white">
          <Play className="ml-0.5 size-[15px] fill-current" />
        </span>
      </ContentLink>
      <div className="px-[13px] pt-[15px] pb-[19px]">
        <div className="relative">
          <h3 className="font-heading text-[18px] leading-[22px] font-semibold tracking-[-0.055em] text-navy">{story.name}</h3>
          <p className="mt-1 text-[12px] leading-4 text-slate-light">{story.area}</p>
          <ContentLink
            href={href}
            className="absolute top-[7px] -right-[2px] flex h-5 items-center rounded-full border border-[#f0f0f0] bg-white px-[9px] text-[10px] font-medium text-amber"
          >
            Watch Tour
          </ContentLink>
        </div>
        <blockquote className="mt-[14px] text-[11px] leading-4 text-slate/80 italic">&quot;{story.quote}&quot;</blockquote>
        <div className="mt-[11px] flex items-center justify-between border-t border-black/[0.03] pt-[14px] pr-3 text-[10px] leading-4">
          <span className="flex items-center gap-[7px] font-medium text-[#313131]">
            <CheckDisc className="size-[13px] text-success" />
            {story.handedOver}
          </span>
          <span className="text-[#8e8e8e]">{story.location}</span>
        </div>
      </div>
    </article>
  );
}

export async function Stories() {
  const { channel, stories, links } = await getContent();
  return (
    <section aria-label="Customer stories" className="frame pb-[53px]">
      <ChannelCard channel={channel} href={links.youtube} />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:mt-[49px] xl:grid-cols-4">
        {stories.map((story, i) => (
          <StoryCard key={i} story={story} href={story.link || links.tour} />
        ))}
      </div>
    </section>
  );
}
