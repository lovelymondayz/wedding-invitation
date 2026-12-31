import { FC } from 'react';
import { FloatingNav } from '../components/ui/FloatingNav';
import { InvitationMusic } from '../components/ui/InvitationMusic';
import { LookProvider } from '../components/ui/PageSection';
import { HeroSection, CountdownSection, WeddingInfoSection, LoveStorySection, ScheduleSection, MapSection, GallerySection, VideoSection, RSVPSection, WishesSection, GiftSection, Footer } from '../components/sections';
import type { TemplateProps } from './types';

/**
 * Template A: Classic Elegance
 * Warm cream and gold, everything centred, set as a printed card with a plate mark.
 */
export const TemplateA_Classic: FC<TemplateProps> = ({ data }) => (
  <LookProvider value="classic">
    <div className="theme-classic min-h-screen">
      <InvitationMusic track={data.music} />
      <main>
        <HeroSection couple={data.couple ?? undefined} />
        <CountdownSection countdown={data.countdown ?? undefined} />
        <WeddingInfoSection couple={data.couple ?? undefined} />
        <LoveStorySection events={data.loveStory} />
        <ScheduleSection events={data.schedule} />
        <GallerySection photos={data.gallery} />
        {data.couple?.video_url && <VideoSection videoUrl={data.couple.video_url} videoType={data.couple.video_type} />}
        <MapSection couple={data.couple ?? undefined} />
        <RSVPSection coupleSlug={data.couple?.slug} guestId={data.guestId} />
        <WishesSection wishes={data.wishes} coupleSlug={data.couple?.slug} />
        <GiftSection gifts={data.gifts} />
      </main>
      <Footer couple={data.couple ?? undefined} />
      <FloatingNav />
    </div>
  </LookProvider>
);
