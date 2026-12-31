import { FC } from 'react';
import { InvitationMusic } from '../components/ui/InvitationMusic';
import { LookProvider } from '../components/ui/PageSection';
import { CountdownSection, GallerySection, RSVPSection, WishesSection, GiftSection } from '../components/sections';
import { formatDate, LONG_DATE } from '../utils/date';
import type { TemplateProps } from './types';

/**
 * Template B: Gen-Z Minimal
 * White page, sans-serif only, oversized left-aligned names, one block of solid colour, a square photo feed.
 */
export const TemplateB_GenZ: FC<TemplateProps> = ({ data }) => {
  const { couple } = data;
  const groom = couple?.groom_name || 'Alex';
  const bride = couple?.bride_name || 'Sam';
  const date = couple?.wedding_date;

  return (
    <LookProvider value="bold">
      <div className="theme-bold min-h-screen">
        <InvitationMusic track={data.music} />
        <main>
          <section className="mx-auto grid min-h-screen max-w-6xl content-center gap-10 px-4 py-20 md:px-8 lg:grid-cols-5 lg:items-center">
            <div className="animate-enter lg:col-span-3">
              <p className="font-semibold text-primary">We're Getting Married</p>
              <h1 className="mt-5 text-names font-semibold tracking-tight">
                {groom} <span className="text-primary">&</span> {bride}
              </h1>
              {date && <p className="mt-6 text-xl">{formatDate(date, LONG_DATE)}</p>}
              {couple?.venue_name && <p className="mt-1 text-text-muted">{couple.venue_name}</p>}
            </div>
            <div className="lg:col-span-2">
              {couple?.couple_photo_url ? (
                <img src={couple.couple_photo_url} alt={`${groom} & ${bride}`} className="aspect-[4/5] w-full rounded-xl object-cover" />
              ) : (
                date && (
                  <div className="flex flex-col justify-between gap-10 rounded-xl bg-primary p-7 text-on-primary lg:aspect-[4/5]" aria-hidden="true">
                    <p className="text-xl font-semibold">{formatDate(date, { month: 'long' })}</p>
                    <p className="text-names font-semibold tabular-nums tracking-tight">{formatDate(date, { day: 'numeric' })}</p>
                    <p className="text-xl font-semibold">{formatDate(date, { year: 'numeric' })}</p>
                  </div>
                )
              )}
            </div>
          </section>

          <CountdownSection countdown={data.countdown ?? undefined} />

          <section className="px-4 py-16 md:px-8 md:py-24">
            <div className="mx-auto max-w-6xl">
              <h2 className="text-title font-semibold tracking-tight">When & Where</h2>
              <dl className="mt-8 grid gap-8 border-t-2 border-text pt-6 md:grid-cols-2">
                <div>
                  <dt className="font-semibold text-primary">Date</dt>
                  <dd className="mt-1 text-2xl font-semibold">{date ? formatDate(date, LONG_DATE) : 'TBA'}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-primary">Venue</dt>
                  <dd className="mt-1 text-2xl font-semibold">{couple?.venue_name || 'TBA'}</dd>
                  {couple?.venue_address && <dd className="mt-1 text-text-muted">{couple.venue_address}</dd>}
                </div>
              </dl>
            </div>
          </section>

          <GallerySection photos={data.gallery} heading="Our Moments" />
          <RSVPSection
            coupleSlug={couple?.slug} guestId={data.guestId}
            heading="Are You Coming?"
            note={`Let us know by ${date ? formatDate(date, { month: 'long', day: 'numeric' }) : 'the wedding day'}`}
          />
          <WishesSection wishes={data.wishes} coupleSlug={couple?.slug} heading="Wishes" />
          <GiftSection gifts={data.gifts} heading="Gift" />
        </main>

        <footer className="px-4 py-12 md:px-8">
          <div className="mx-auto flex max-w-6xl flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-t-2 border-text pt-6">
            <p className="text-xl font-semibold">{couple?.groom_name} & {couple?.bride_name}</p>
            <p className="text-sm text-text-muted">Made with WeddingInv</p>
          </div>
        </footer>
      </div>
    </LookProvider>
  );
};
