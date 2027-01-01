import type { TemplateProps } from './types';
import { formatDate, LONG_DATE, today } from '../utils/date.ts';
import { mapEmbedUrl, safeLink } from '../utils/links.ts';

/**
 * What a static theme (public/themes) receives: finished text and checked links, so the theme only has to
 * place them. An empty string or list means the couple gave nothing, and the theme hides that part.
 */
export interface ThemeView {
  groom: string;
  bride: string;
  names: string;
  quote: string;
  date: string;
  dateLong: string;
  /** Moment the countdown runs to, in milliseconds. Null without a date and after the day itself. */
  countdownTo: number | null;
  times: { label: string; time: string; note: string }[];
  venue: string;
  address: string;
  dressCode: string;
  mapUrl: string;
  directionsUrl: string;
  mapEmbed: string;
  hasPlace: boolean;
  hasDetails: boolean;
  story: { no: string; year: string; title: string; text: string; icon: string }[];
  gifts: { bank: string; number: string; holder: string; qris: string; qrisAlt: string; copyLabel: string }[];
  gallery: { url: string; caption: string; alt: string }[];
  wishes: { name: string; message: string; date: string }[];
  hasMusic: boolean;
}

const clock = (time: string | null | undefined) => (time || '').slice(0, 5);

export function themeView(data: TemplateProps['data'], origin: string): ThemeView {
  const { couple } = data;
  const text = (value: string | null | undefined) => (value || '').trim();
  // Absolute, because a relative address would be read from the theme's own folder.
  const web = (url: string | undefined) => (/^(https?:|\/)/i.test(text(url)) && safeLink(text(url)) ? new URL(text(url), origin).href : '');
  const day = (value: string | undefined, options: Intl.DateTimeFormatOptions) => (value && !Number.isNaN(Date.parse(value)) ? formatDate(value, options) : '');

  const groom = text(couple?.groom_name) || 'Groom';
  const bride = text(couple?.bride_name) || 'Bride';
  const weddingDate = text(couple?.wedding_date);
  const dateLong = day(weddingDate, LONG_DATE);
  const address = text(couple?.venue_address);
  const venue = text(couple?.venue_name);
  const dressCode = text(couple?.dress_code);
  const mapUrl = web(couple?.maps_url) || (address ? `https://maps.google.com/?q=${encodeURIComponent(address)}` : '');

  // The couple's own schedule comes first; the fixed times are added when it does not list them.
  const schedule = data.schedule.map((e) => ({ label: text(e.title), time: clock(e.event_time), note: text(e.description) }));
  const fixed = [
    { label: 'Ceremony', time: clock(couple?.ceremony_time), note: '' },
    { label: 'Reception', time: clock(couple?.reception_time), note: '' },
  ].filter((e) => e.time);
  const start = clock(couple?.wedding_time);
  if (start && ![...schedule, ...fixed].some((e) => e.time === start)) fixed.unshift({ label: 'Time', time: start, note: '' });
  const times = [...fixed.filter((f) => !schedule.some((e) => e.time === f.time)), ...schedule].sort((a, b) => a.time.localeCompare(b.time));

  const target = dateLong ? new Date(`${weddingDate.slice(0, 10)}T${start || clock(couple?.ceremony_time) || '00:00'}`).getTime() : NaN;
  const upcoming = dateLong !== '' && weddingDate.slice(0, 10) >= today() && !Number.isNaN(target);

  return {
    groom,
    bride,
    names: `${groom} & ${bride}`,
    quote: text(couple?.quote),
    date: day(weddingDate, { year: 'numeric', month: 'long', day: 'numeric' }),
    dateLong,
    countdownTo: upcoming ? target : null,
    times,
    venue,
    address,
    dressCode,
    mapUrl,
    directionsUrl: address ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}` : '',
    mapEmbed: mapEmbedUrl(couple?.maps_embed_url),
    hasPlace: Boolean(venue || address || mapUrl),
    hasDetails: Boolean(dateLong || times.length || venue || address || dressCode),
    story: data.loveStory.map((e, i) => ({ no: String(i + 1).padStart(2, '0'), year: text(e.year), title: text(e.title), text: text(e.description), icon: text(e.icon) })),
    gifts: data.gifts.flatMap((g) => {
      const holder = text(g.account_name);
      const entry = (bank: string, number: string, qris: string) => ({ bank, number, holder, qris, qrisAlt: `QRIS code${bank ? `, ${bank}` : ''}`, copyLabel: `Copy number${bank ? `, ${bank}` : ''}` });
      const qris = web(g.qris_image_url);
      const list = [];
      if (text(g.account_number) || qris) list.push(entry(text(g.bank_name), text(g.account_number), qris));
      if (text(g.ewallet_number)) list.push(entry(text(g.ewallet_provider), text(g.ewallet_number), ''));
      return list;
    }),
    gallery: data.gallery
      .map((p) => ({ url: web(p.url), caption: text(p.caption) }))
      .filter((p) => p.url)
      .map((p, i) => ({ ...p, alt: p.caption || `Photo ${i + 1}` })),
    wishes: data.wishes.slice(0, 10).map((w) => ({ name: text(w.guest_name), message: text(w.message), date: day(w.created_at, {}) })),
    hasMusic: Boolean(safeLink(data.music?.url)),
  };
}
