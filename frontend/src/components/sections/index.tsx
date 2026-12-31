import { FC, useState } from 'react';
import toast from 'react-hot-toast';
import { MapPin } from 'lucide-react';
import type { Couple, CountdownInfo } from '../../api/types';
import { useCountdown } from '../../hooks/useCountdown';
import { copyText } from '../../utils/clipboard';
import { formatDate, LONG_DATE, today } from '../../utils/date';
import { PageSection, SectionCopy, useLook } from '../ui/PageSection';

export { GallerySection } from './Gallery';
export { RSVPSection, WishesSection } from './Forms';

// ── Hero: the printed card itself ──
export const HeroSection: FC<{ couple?: Couple }> = ({ couple }) => (
  <section id="hero" className="flex min-h-screen items-center justify-center px-4 py-20">
    <div className="press-card w-full max-w-2xl animate-enter px-7 py-16 text-center sm:px-14 sm:py-24">
      <p className="text-text-muted">We're Getting Married</p>
      <h1 className="pressed mt-8 font-display text-names text-primary">
        {couple?.groom_name || 'John'} & {couple?.bride_name || 'Jane'}
      </h1>
      {couple?.wedding_date && (
        <p className="mx-auto mt-8 w-fit border-y border-border-strong px-4 py-3 text-lg">{formatDate(couple.wedding_date, LONG_DATE)}</p>
      )}
      {couple?.quote && <p className="mx-auto mt-8 max-w-md font-display text-2xl italic text-text-muted">"{couple.quote}"</p>}
    </div>
  </section>
);

// ── Countdown ──
export const CountdownSection: FC<{ countdown?: CountdownInfo } & SectionCopy> = ({ countdown, ...copy }) => {
  const look = useLook();
  const targetDate = countdown?.wedding_date;
  const timeLeft = useCountdown(targetDate, countdown?.wedding_time);

  if (!targetDate || targetDate.slice(0, 10) < today()) return null;

  const isOver = timeLeft.days === 0 && timeLeft.hours === 0 && timeLeft.minutes === 0 && timeLeft.seconds === 0;
  const isWeddingDay = isOver && targetDate.slice(0, 10) === today();
  const units = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Minutes', value: timeLeft.minutes },
    { label: 'Seconds', value: timeLeft.seconds },
  ];
  const figure = { classic: 'font-display text-4xl sm:text-title', bold: 'text-3xl font-semibold tracking-tight sm:text-title', luxe: 'font-display text-4xl text-primary sm:text-headline' }[look];

  return (
    <PageSection id="countdown" title="Save The Date" subtitle="Counting down to our special day" alternate {...copy}>
      {isWeddingDay ? (
        <div className="text-center">
          <h3 className="font-display text-title text-primary">Today's the Day!</h3>
          <p className="mt-2 text-text-muted">We're getting married today!</p>
        </div>
      ) : (
        <dl className={`grid grid-cols-4 text-center ${look === 'bold' ? 'gap-2 sm:gap-3' : 'divide-x divide-border-strong/50 border-y border-border-strong/50 py-6'}`}>
          {units.map(({ label, value }, i) => (
            <div
              key={label}
              className={`flex flex-col-reverse gap-1 ${look === 'bold' ? `rounded-lg px-1 py-5 ${i === 0 ? 'bg-primary text-on-primary' : 'bg-surface'}` : 'px-1'}`}
            >
              <dt className={`text-xs sm:text-sm ${look === 'bold' && i === 0 ? '' : 'text-text-muted'}`}>{label}</dt>
              <dd className={`tabular-nums ${figure}`}>{String(value).padStart(2, '0')}</dd>
            </div>
          ))}
        </dl>
      )}
    </PageSection>
  );
};

// ── Wedding information ──
export const WeddingInfoSection: FC<{ couple?: Couple }> = ({ couple }) => {
  if (!couple) return null;
  const info = [
    { title: 'Date', value: couple.wedding_date ? formatDate(couple.wedding_date, LONG_DATE) : 'TBD' },
    { title: 'Time', value: couple.wedding_time ? couple.wedding_time.substring(0, 5) : 'TBD' },
    { title: 'Venue', value: couple.venue_name || 'TBD' },
    { title: 'Address', value: couple.venue_address || 'TBD' },
    { title: 'Dress Code', value: couple.dress_code || 'Formal' },
    { title: 'Reception', value: 'Dinner reception to follow ceremony' },
  ];

  return (
    <PageSection id="wedding-info" title="Wedding Information" subtitle="Details about our wedding celebration">
      <dl className="divide-y divide-border border-y border-border">
        {info.map(({ title, value }) => (
          <div key={title} className="grid gap-1 py-4 sm:grid-cols-3 sm:gap-6">
            <dt className="text-text-muted">{title}</dt>
            <dd className="font-display text-2xl sm:col-span-2">{value}</dd>
          </div>
        ))}
      </dl>
    </PageSection>
  );
};

// ── Love story ──
export const LoveStorySection: FC<{ events?: Array<{ year: string; title: string; description: string; icon: string }> }> = ({ events = [] }) => {
  if (events.length === 0) return null;
  return (
    <PageSection id="love-story" title="Love Story" subtitle="Our journey together" alternate>
      <ol className="space-y-10 border-l border-border-strong pl-7 sm:pl-10">
        {events.map((event, i) => (
          <li key={i} className="relative">
            <span className="absolute -left-7 top-4 h-px w-5 bg-border-strong sm:-left-10 sm:w-7" aria-hidden="true" />
            <p className="flex items-center gap-3 font-display text-title text-primary">
              {event.year}
              {event.icon && <span className="text-2xl" aria-hidden="true">{event.icon}</span>}
            </p>
            <h3 className="mt-1 font-display text-2xl font-semibold">{event.title}</h3>
            <p className="mt-2 text-text-muted">{event.description}</p>
          </li>
        ))}
      </ol>
    </PageSection>
  );
};

// ── Schedule ──
export const ScheduleSection: FC<{ events?: Array<{ event_time: string; title: string; description: string }> }> = ({ events = [] }) => {
  if (events.length === 0) return null;
  return (
    <PageSection id="schedule" title="Event Schedule" subtitle="What to expect on our wedding day">
      <ol className="divide-y divide-border border-y border-border">
        {events.map((event, i) => (
          <li key={i} className="flex gap-6 py-5 sm:gap-10">
            <p className="w-16 shrink-0 font-display text-3xl tabular-nums text-primary">{event.event_time?.substring(0, 5)}</p>
            <div className="min-w-0">
              <h3 className="font-display text-2xl font-semibold">{event.title}</h3>
              {event.description && <p className="mt-1 text-text-muted">{event.description}</p>}
            </div>
          </li>
        ))}
      </ol>
    </PageSection>
  );
};

// ── Map ──
function isValidEmbedUrl(url: string): boolean {
  return url.includes('/embed') || url.includes('maps.google.com/maps') || url.includes('google.com/maps/embed');
}

export const MapSection: FC<{ couple?: Couple }> = ({ couple }) => {
  const address = couple?.venue_address || '';
  const mapsUrl = couple?.maps_url || (address ? `https://maps.google.com/?q=${encodeURIComponent(address)}` : '');
  // Only use an iframe for actual embed URLs, not goo.gl short links
  const hasEmbed = couple?.maps_embed_url && isValidEmbedUrl(couple.maps_embed_url);
  if (!hasEmbed && !mapsUrl) return null;

  return (
    <PageSection id="map" title="Location" subtitle="Find your way to our celebration" alternate>
      {hasEmbed ? (
        <iframe src={couple.maps_embed_url} height="400" className="w-full rounded-sm border border-border" allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Wedding Venue Map" />
      ) : (
        address && (
          <address className="press-card px-8 py-12 text-center not-italic">
            <MapPin size={24} strokeWidth={1.5} className="mx-auto mb-4 text-primary" aria-hidden="true" />
            {couple?.venue_name && <p className="font-display text-3xl">{couple.venue_name}</p>}
            <p className="mt-2 text-text-muted">{address}</p>
          </address>
        )
      )}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {mapsUrl && (
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">Open in Google Maps</a>
        )}
        {address && (
          <>
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`} target="_blank" rel="noopener noreferrer" className="btn-outline">Navigate</a>
            <button
              type="button"
              className="btn-outline"
              onClick={async () => ((await copyText(address)) ? toast.success('Address copied') : toast.error('Could not copy the address'))}
            >
              Copy Address
            </button>
          </>
        )}
      </div>
    </PageSection>
  );
};

// ── Video ──
export const VideoSection: FC<{ videoUrl?: string; videoType?: string }> = ({ videoUrl, videoType }) => {
  if (!videoUrl) return null;
  const getEmbedUrl = () => {
    if (videoType === 'youtube') {
      const match = videoUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
      return match ? `https://www.youtube.com/embed/${match[1]}` : null;
    }
    if (videoType === 'vimeo') {
      const match = videoUrl.match(/vimeo\.com\/(\d+)/);
      return match ? `https://player.vimeo.com/video/${match[1]}` : null;
    }
    return null;
  };
  const embedUrl = getEmbedUrl();
  return (
    <PageSection id="video" title="Video" subtitle="Our pre-wedding film" alternate wide>
      {embedUrl ? (
        <iframe src={embedUrl} className="aspect-video w-full rounded-sm border border-border" allowFullScreen loading="lazy" title="Wedding Video" />
      ) : (
        <p className="text-center">
          <a href={videoUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">Watch Our Video</a>
        </p>
      )}
    </PageSection>
  );
};

// ── Gift ──
export const GiftSection: FC<{ gifts?: Array<{ bank_name: string; account_number: string; account_name: string; qris_image_url: string }> } & SectionCopy> = ({ gifts = [], ...copy }) => {
  const [copied, setCopied] = useState<number | null>(null);
  if (gifts.length === 0) return null;

  const copy_ = async (text: string, index: number) => {
    if (!(await copyText(text))) {
      toast.error('Could not copy the number');
      return;
    }
    setCopied(index);
    setTimeout(() => setCopied(null), 2000);
  };
  const qris = gifts.map((g) => g.qris_image_url).find((url) => url && (url.startsWith('http') || url.startsWith('/')));

  return (
    <PageSection id="gift" title="Wedding Gift" subtitle="Your presence is the greatest gift, but if you wish to give" alternate {...copy}>
      <ul className="divide-y divide-border border-y border-border">
        {gifts.map((gift, i) => (
          <li key={i} className="flex flex-wrap items-center justify-between gap-4 py-5">
            <div className="min-w-0">
              <h3 className="font-semibold">{gift.bank_name}</h3>
              <p className="mt-1 text-xl tabular-nums text-primary">{gift.account_number}</p>
              <p className="mt-1 text-sm text-text-muted">a.n. {gift.account_name}</p>
            </div>
            <button type="button" onClick={() => copy_(gift.account_number, i)} aria-label={`Copy the ${gift.bank_name} account number`} className="btn-outline">
              <span aria-live="polite">{copied === i ? 'Copied!' : 'Copy'}</span>
            </button>
          </li>
        ))}
      </ul>
      {qris && (
        <div className="mt-8 text-center">
          <p className="mb-4 text-text-muted">Scan QRIS to send gift</p>
          <img src={qris} alt="QRIS" className="mx-auto h-64 w-64 rounded-md border border-border object-contain" />
        </div>
      )}
    </PageSection>
  );
};

// ── Footer ──
export const Footer: FC<{ couple?: Couple }> = ({ couple }) => (
  <footer className="px-4 pb-32 pt-20 text-center">
    <p className="font-display text-title text-primary">
      {couple?.groom_name || 'John'} & {couple?.bride_name || 'Jane'}
    </p>
    <p className="mt-3 text-text-muted">Thank you for being part of our love story</p>
    <p className="mt-10 text-sm text-text-subtle">Made with WeddingInv</p>
  </footer>
);
