import { FC } from 'react';
import { InvitationMusic } from '../components/ui/InvitationMusic';
import { LookProvider } from '../components/ui/PageSection';
import { CountdownSection, GallerySection, RSVPSection, WishesSection } from '../components/sections';
import { formatDate, LONG_DATE } from '../utils/date';
import type { TemplateProps } from './types';

/**
 * Template C: Dark Luxe
 * Near-black with gold serif type, composed like a film: a wide opening frame, then the title card.
 */
export const TemplateC_DarkLuxe: FC<TemplateProps> = ({ data }) => {
  const { couple } = data;

  return (
    <LookProvider value="luxe">
      <div className="theme-luxe min-h-screen">
        <InvitationMusic track={data.music} />
        <main>
          <section className="flex min-h-screen flex-col justify-center">
            {couple?.couple_photo_url && (
              <div className="relative">
                <img src={couple.couple_photo_url} alt="" className="aspect-[4/3] max-h-screen w-full object-cover md:aspect-[21/9]" />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-bg to-transparent" />
              </div>
            )}
            <div className="mx-auto w-full max-w-4xl animate-enter px-6 py-20 text-center">
              <p className="text-text-muted">Save the Date</p>
              <h1 className="mt-6 font-display text-names">
                {couple?.groom_name || 'Groom'}
                <span className="block italic text-primary"> & </span>
                {couple?.bride_name || 'Bride'}
              </h1>
              {couple?.wedding_date && (
                <p className="mx-auto mt-10 w-fit border-t border-primary pt-6 text-lg text-primary">{formatDate(couple.wedding_date, LONG_DATE)}</p>
              )}
              {couple?.venue_name && <p className="mt-2 text-text-muted">{couple.venue_name}</p>}
            </div>
          </section>

          <CountdownSection countdown={data.countdown ?? undefined} heading="Counting Down" />

          <section className="px-4 py-16 md:px-8 md:py-24">
            <div className="mx-auto max-w-4xl text-center">
              <h2 className="font-display text-title italic text-primary">The Celebration</h2>
              <dl className="mt-10 grid gap-10 border-y border-border py-10 md:grid-cols-2 md:gap-0 md:divide-x md:divide-border">
                <div className="md:px-8">
                  <dt className="text-text-muted">When</dt>
                  <dd className="mt-2 font-display text-3xl">{couple?.wedding_date ? formatDate(couple.wedding_date, LONG_DATE) : 'TBA'}</dd>
                  {couple?.wedding_time && <dd className="mt-2 text-text-muted">at {couple.wedding_time.substring(0, 5)}</dd>}
                </div>
                <div className="md:px-8">
                  <dt className="text-text-muted">Where</dt>
                  <dd className="mt-2 font-display text-3xl">{couple?.venue_name || 'TBA'}</dd>
                  {couple?.venue_address && <dd className="mt-2 text-text-muted">{couple.venue_address}</dd>}
                </div>
              </dl>
            </div>
          </section>

          <GallerySection photos={data.gallery} heading="Gallery" />
          <RSVPSection coupleSlug={couple?.slug} guestId={data.guestId} heading="Join Us" note="Your presence is the only gift we need" />
          <WishesSection wishes={data.wishes} coupleSlug={couple?.slug} heading="Wishes" />
        </main>

        <footer className="border-t border-border px-6 py-14 text-center">
          <p className="font-display text-3xl text-primary">
            {couple?.groom_name} & {couple?.bride_name}
          </p>
          <p className="mt-4 text-sm text-text-subtle">WeddingInv</p>
        </footer>
      </div>
    </LookProvider>
  );
};
