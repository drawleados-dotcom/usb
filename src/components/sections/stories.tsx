import { Play } from "lucide-react";
import Image from "next/image";
import { ContentLink } from "@/components/shared/content-link";
import { CheckDisc, YouTubeIcon } from "@/components/shared/icons";
import type { Content } from "@/lib/content/defaults";
import { getContent } from "@/lib/content/store";

function ChannelCard({ channel, href }: { channel: Content["channel"]; href: string }) {
  const stats = [
    { value: channel.subscribers, label: channel.subscribersLabel },
    { value: channel.stories, label: channel.storiesLabel },
    { value: channel.views, label: channel.viewsLabel },
  ];
  return (
    <div className="grid items-center gap-7 rounded-[28px] bg-white p-6 shadow-[0_0_0_1px_rgba(15,23,42,0.07),0_10px_30px_-12px_rgba(15,23,42,0.18)] sm:p-8 lg:grid-cols-[1fr_auto_auto] lg:gap-8 xl:gap-14 xl:px-10">
      <div className="flex items-center gap-5">
        <span className="relative flex size-20 shrink-0 items-center justify-center rounded-full border-[3px] border-brand bg-white">
          <Image src={channel.image} alt="" width={54} height={38} className="h-[38px] w-[54px] object-contain" />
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
        {stats.map((stat, i) => (
          <div key={i} className="flex flex-col-reverse justify-end px-2 first:pl-0 last:pr-0 min-[380px]:px-4 sm:px-6 xl:px-7">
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
        {channel.button}
      </ContentLink>
    </div>
  );
}

function VideoCard({ video, href }: { video: Content["stories"][number]; href: string }) {
  return (
    <article className="overflow-hidden rounded-[20px] bg-white shadow-[0_0_0_1px_rgba(15,23,42,0.07),0_10px_30px_-12px_rgba(15,23,42,0.18)] transition-shadow duration-300 hover:shadow-[0_0_0_1px_rgba(15,23,42,0.07),0_20px_40px_-14px_rgba(15,23,42,0.32)]">
      <ContentLink href={href} title={video.title} className="group block rounded-[20px] focus-visible:-outline-offset-4">
        <span className="relative block aspect-video overflow-hidden">
          <Image
            src={video.image}
            alt=""
            fill
            sizes="(min-width: 1280px) 313px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
          <span className="absolute right-3 bottom-3 flex size-10 items-center justify-center rounded-full bg-brand text-black shadow-[0_2px_8px_rgba(0,0,0,0.3)]">
            <Play aria-hidden className="ml-0.5 size-4 fill-current" />
          </span>
        </span>
        <h3 className="truncate px-4 py-4 text-[14px] leading-6 font-medium text-navy">{video.title}</h3>
      </ContentLink>
    </article>
  );
}

export async function Stories() {
  const { channel, stories, links } = await getContent();
  return (
    <section id="videos" aria-label="YouTube videos" className="frame pb-[53px]">
      <ChannelCard channel={channel} href={links.youtube} />
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:mt-8 xl:grid-cols-4">
        {stories.map((video, i) => (
          <VideoCard key={i} video={video} href={video.link || links.tour} />
        ))}
      </div>
    </section>
  );
}
