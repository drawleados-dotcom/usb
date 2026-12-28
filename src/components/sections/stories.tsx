import { MapPin, Play } from "lucide-react";
import Image from "next/image";
import { ContentLink } from "@/components/shared/content-link";
import { CheckDisc, YouTubeIcon } from "@/components/shared/icons";
import type { Content } from "@/lib/content/defaults";
import { getContent } from "@/lib/content/store";

function ChannelCard({ channel, href }: { channel: Content["channel"]; href: string }) {
  const stats = [
    { value: channel.subscribers, label: "Subscribers" },
    { value: channel.stories, label: "Project stories" },
    { value: channel.views, label: "Views" },
  ];
  return (
    <div className="grid items-center gap-7 rounded-[28px] bg-white p-6 shadow-[0_0_0_1px_rgba(15,23,42,0.07),0_10px_30px_-12px_rgba(15,23,42,0.18)] sm:p-8 lg:grid-cols-[1fr_auto_auto] lg:gap-8 xl:gap-14 xl:px-10">
      <div className="flex items-center gap-5">
        <span className="relative flex size-20 shrink-0 items-center justify-center rounded-full border-[3px] border-brand bg-white">
          <Image src="/images/logo.png" alt="" width={54} height={38} />
          <span className="absolute -right-1 bottom-0 flex size-6 items-center justify-center rounded-full bg-youtube text-white ring-[3px] ring-white">
            <Play className="ml-px size-2.5 fill-current" />
          </span>
        </span>
        <h2 className="font-heading text-[22px] leading-[1.25] font-semibold tracking-[-0.02em] text-balance text-navy lg:text-[22px] xl:text-[26px]">
          {channel.name}
          <CheckDisc className="ml-2.5 inline size-[18px] align-[-1px] text-amber-dot" />
        </h2>
      </div>
      <dl className="grid grid-cols-[repeat(3,auto)] divide-x max-lg:justify-between sm:max-lg:justify-start divide-black/10 max-lg:border-t max-lg:border-black/10 max-lg:pt-6">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse justify-end px-2 first:pl-0 last:pr-0 min-[380px]:px-4 sm:px-6 xl:px-7">
            <dt className="mt-1.5 text-[13px] leading-5 whitespace-nowrap text-slate sm:text-[14px]">{stat.label}</dt>
            <dd className="font-heading text-[24px] leading-none font-semibold tracking-[-0.02em] text-navy md:text-[30px]">{stat.value}</dd>
          </div>
        ))}
      </dl>
      <ContentLink
        href={href}
        className="flex h-12 items-center justify-center gap-3 rounded-full bg-youtube sm:justify-self-start px-7 text-[16px] font-semibold text-white transition hover:brightness-90"
      >
        <YouTubeIcon className="h-[15px] w-[22px]" />
        Subscribe
      </ContentLink>
    </div>
  );
}

function StoryCard({ story, href }: { story: Content["stories"][number]; href: string }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_0_0_1px_rgba(15,23,42,0.07),0_10px_30px_-12px_rgba(15,23,42,0.18)] transition-shadow duration-300 hover:shadow-[0_0_0_1px_rgba(15,23,42,0.07),0_20px_40px_-14px_rgba(15,23,42,0.32)]">
      <ContentLink href={href} aria-label={`Watch the ${story.name} home tour`} className="relative block aspect-[4/3] overflow-hidden focus-visible:-outline-offset-4">
        <Image
          src={story.image}
          alt=""
          fill
          sizes="(min-width: 1280px) 420px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-black/70 to-transparent" />
        <span className="absolute bottom-4 left-5 flex items-center gap-3 text-[15px] font-semibold text-white">
          <span className="flex size-10 items-center justify-center rounded-full bg-brand text-black">
            <Play className="ml-0.5 size-4 fill-current" />
          </span>
          Watch tour
        </span>
      </ContentLink>
      <div className="flex grow flex-col p-5">
        <h3 className="font-heading text-[20px] leading-7 font-semibold tracking-[-0.02em] text-navy">{story.name}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-[14px] leading-5 text-slate">
          <MapPin aria-hidden className="size-[15px] shrink-0 text-amber-dot" />
          {story.location}
        </p>
        <ul className="mt-3.5 flex flex-wrap gap-2 text-[12px] leading-6 font-medium text-[#181613]">
          {story.area.split("·").map((part) => (
            <li key={part} className="rounded-full bg-[#f5f5f5] px-2.5">
              {part.trim()}
            </li>
          ))}
        </ul>
        <blockquote className="mt-4 mb-5 text-[14px] leading-[1.6] text-pretty text-slate">“{story.quote}”</blockquote>
        <p className="mt-auto flex items-center gap-2 border-t border-black/[0.08] pt-4 text-[13px] leading-5 font-medium text-navy">
          <CheckDisc className="size-4 shrink-0 text-success" />
          {story.handedOver}
        </p>
      </div>
    </article>
  );
}

export async function Stories() {
  const { channel, stories, links } = await getContent();
  return (
    <section aria-label="Customer stories" className="frame pb-[53px]">
      <ChannelCard channel={channel} href={links.youtube} />
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:mt-8 xl:grid-cols-4">
        {stories.map((story, i) => (
          <StoryCard key={i} story={story} href={story.link || links.tour} />
        ))}
      </div>
    </section>
  );
}
