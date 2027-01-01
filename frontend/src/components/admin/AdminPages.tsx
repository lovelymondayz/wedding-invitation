import { FC, FormEvent, useEffect, useId, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Camera, Plus, Trash2 } from 'lucide-react';
import { apiErrorMessage } from '../../api/errors';
import * as api from '../../api/services';
import type { Guest, Wish, GalleryPhoto, MusicTrack, Couple, AnalyticsStats, RSVPStats } from '../../api/types';
import { copyText } from '../../utils/clipboard';
import { formatDate } from '../../utils/date';
import { getAllTemplates } from '../../templates/registry';
import { Dialog } from '../ui/Dialog';
import { Loading } from '../ui/Loading';
import { TemplatePicker, TemplatePreview } from '../ui/TemplatePicker';
import { BatchUpload } from './BatchUpload';
import { Empty, LoadError, PageHead, Status } from './parts';

const useCoupleSlug = () => useParams<{ coupleSlug: string }>().coupleSlug || '';

/** Loads once per couple and keeps loading, failed and loaded apart. */
function useLoad<T>(load: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);
  const reload = () => {
    setFailed(false);
    return load().then(setData).catch(() => setFailed(true));
  };
  useEffect(() => {
    reload();
  }, deps);
  return { data, setData, failed, reload };
}

// ── Overview: who is coming and who still has to answer ──
export const Overview: FC = () => {
  const coupleSlug = useCoupleSlug();
  const [couple, setCouple] = useState<Couple | null>(null);
  const { data: stats, failed, reload } = useLoad<AnalyticsStats>(() => api.adminGetAnalytics(coupleSlug), [coupleSlug]);

  useEffect(() => {
    api.getCouple(coupleSlug).then(setCouple).catch(() => {});
  }, [coupleSlug]);

  const parts = stats
    ? [
        { label: 'Attending', value: stats.attending, bar: 'bg-success' },
        { label: 'Not attending', value: stats.not_attending, bar: 'bg-danger' },
        { label: 'No reply yet', value: stats.pending, bar: 'bg-border-strong' },
      ]
    : [];

  return (
    <div>
      <PageHead title="Overview" note={couple && `${couple.groom_name} & ${couple.bride_name}`} />
      {failed && <LoadError what="the numbers" onRetry={reload} />}
      {!stats && !failed && <Loading label="Loading the numbers" />}
      {stats && (
        <div className="space-y-10">
          {stats.total_guests === 0 ? (
            <Empty title="No guests yet" action={<Link to={`/admin/${coupleSlug}/guests`} className="btn-primary">Add guests</Link>}>
              Every guest you add gets a personal link to send.
            </Empty>
          ) : (
            <section className="panel p-5 sm:p-8">
              <h2 className="text-lg">
                <span className="mr-3 font-display text-headline tabular-nums text-primary">{stats.pending}</span>
                of {stats.total_guests} guests still have to answer
              </h2>
              <div className="mt-6 flex h-4 gap-0.5 overflow-hidden rounded-sm" aria-hidden="true">
                {parts.map((p) => p.value > 0 && <span key={p.label} className={p.bar} style={{ flexGrow: p.value }} />)}
              </div>
              <dl className="mt-5 grid grid-cols-3 gap-4">
                {parts.map((p) => (
                  <div key={p.label}>
                    <dt className="flex items-start gap-2 text-sm text-text-muted">
                      <span className={`mt-1 h-3 w-3 shrink-0 rounded-sm ${p.bar}`} aria-hidden="true" />
                      {p.label}
                    </dt>
                    <dd className="mt-1 text-2xl font-semibold tabular-nums">{p.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <ul className="divide-y divide-border border-y border-border">
            {[
              { to: 'rsvps', label: 'RSVPs received', value: stats.total_rsvps },
              { to: 'wishes', label: 'Wishes written', value: stats.total_wishes },
              { to: 'gallery', label: 'Photos in the gallery', value: stats.gallery_count },
            ].map((r) => (
              <li key={r.to}>
                <Link to={`/admin/${coupleSlug}/${r.to}`} className="flex min-h-touch items-center justify-between gap-4 px-1 py-3 transition-colors duration-fast hover:bg-surface-alt">
                  {r.label}
                  <span className="text-lg font-semibold tabular-nums">{r.value}</span>
                </Link>
              </li>
            ))}
          </ul>

          {stats.recent_opened?.length > 0 && (
            <section>
              <h2 className="mb-3 font-display text-2xl font-semibold">Last opened invitations</h2>
              <ul className="divide-y divide-border border-y border-border">
                {stats.recent_opened.map((r, i) => (
                  <li key={i} className="flex flex-wrap justify-between gap-x-4 px-1 py-3">
                    <span>{r.name}</span>
                    <span className="text-sm text-text-muted">{r.opened_at ? new Date(r.opened_at).toLocaleString() : ''}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
};

// ── Guests ──
export const GuestManagement: FC = () => {
  const id = useId();
  const coupleSlug = useCoupleSlug();
  const [guests, setGuests] = useState<Guest[] | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [failed, setFailed] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newGuest, setNewGuest] = useState({ full_name: '', phone: '', notes: '' });
  const pages = Math.ceil(total / 20);

  const loadGuests = async () => {
    setFailed(false);
    try {
      const res = await api.adminGetGuests(coupleSlug, page, 20, search);
      setGuests(res.data || []);
      setTotal(res.total);
    } catch {
      setFailed(true);
    }
  };

  useEffect(() => { loadGuests(); }, [page, search, coupleSlug]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await api.adminCreateGuest(coupleSlug, newGuest);
      toast.success('Guest added');
      setShowAdd(false);
      setNewGuest({ full_name: '', phone: '', notes: '' });
      loadGuests();
    } catch { toast.error('Failed to add guest'); }
  };

  const handleDelete = async (guest: Guest) => {
    if (!confirm(`Delete ${guest.full_name}? Their link will stop showing their name.`)) return;
    try { await api.adminDeleteGuest(coupleSlug, guest.id); toast.success('Guest deleted'); loadGuests(); } catch { toast.error('Failed to delete guest'); }
  };

  const copyLink = async (guest: Guest) => {
    const ok = await copyText(`${window.location.origin}/${coupleSlug}/invite/${guest.slug}`);
    if (ok) toast.success('Link copied');
    else toast.error('Could not copy the link');
  };

  const addButton = (
    <button type="button" onClick={() => setShowAdd(true)} className="btn-primary">
      <Plus size={20} strokeWidth={1.5} aria-hidden="true" />
      Add guest
    </button>
  );

  return (
    <div>
      <PageHead title="Guests" note="Copy a guest's link and send it to them. It opens with their name on it." action={addButton} />

      <div className="mb-5 max-w-sm">
        <label htmlFor={`${id}-search`} className="label">Search by name</label>
        <input id={`${id}-search`} type="search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="field" />
      </div>

      {failed && <LoadError what="the guest list" onRetry={loadGuests} />}
      {!guests && !failed && <Loading label="Loading guests" />}
      {guests?.length === 0 && (search ? <Empty title="No guest by that name">Try a shorter part of the name.</Empty> : <Empty title="No guests yet">Add the first name to get a personal link.</Empty>)}
      {guests && guests.length > 0 && (
        <ul className="panel divide-y divide-border">
          {guests.map((g) => (
            <li key={g.id} className="flex flex-col gap-x-4 gap-y-2 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{g.full_name}</p>
                <p className="text-sm text-text-muted">
                  {g.phone && `${g.phone}, `}
                  {g.invitation_opened ? 'link opened' : 'link not opened yet'}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <span className="mr-auto sm:mr-2"><Status value={g.attendance_status} /></span>
                <button type="button" onClick={() => copyLink(g)} aria-label={`Copy link for ${g.full_name}`} className="btn-quiet">Copy link</button>
                <button type="button" onClick={() => handleDelete(g)} aria-label={`Delete ${g.full_name}`} className="btn-danger">
                  <Trash2 size={20} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-4">
          <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)} className="btn-outline">Previous</button>
          <span className="text-sm text-text-muted">Page {page} of {pages}</span>
          <button type="button" disabled={page === pages} onClick={() => setPage(page + 1)} className="btn-outline">Next</button>
        </nav>
      )}

      {showAdd && (
        <Dialog label="Add guest" onClose={() => setShowAdd(false)}>
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <label htmlFor={`${id}-name`} className="label">Full Name *</label>
              <input id={`${id}-name`} data-autofocus type="text" required value={newGuest.full_name} onChange={(e) => setNewGuest({ ...newGuest, full_name: e.target.value })} className="field" />
              <p className="hint">Printed on the invitation exactly as you type it.</p>
            </div>
            <div>
              <label htmlFor={`${id}-phone`} className="label">Phone</label>
              <input id={`${id}-phone`} type="text" inputMode="tel" value={newGuest.phone} onChange={(e) => setNewGuest({ ...newGuest, phone: e.target.value })} className="field" />
            </div>
            <div>
              <label htmlFor={`${id}-notes`} className="label">Notes</label>
              <textarea id={`${id}-notes`} rows={2} value={newGuest.notes} onChange={(e) => setNewGuest({ ...newGuest, notes: e.target.value })} className="field resize-y" />
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button type="button" onClick={() => setShowAdd(false)} className="btn-outline">Cancel</button>
              <button type="submit" className="btn-primary">Add guest</button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
};

// ── Wishes ──
export const WishesManagement: FC = () => {
  const coupleSlug = useCoupleSlug();
  const { data: wishes, setData, failed, reload } = useLoad<Wish[]>(() => api.adminGetWishes(coupleSlug).then((w) => w || []), [coupleSlug]);

  const handleDelete = async (wish: Wish) => {
    if (!confirm(`Delete the wish from ${wish.guest_name}?`)) return;
    try { await api.adminDeleteWish(coupleSlug, wish.id); setData((wishes || []).filter((w) => w.id !== wish.id)); toast.success('Wish deleted'); } catch { toast.error('Failed to delete wish'); }
  };

  return (
    <div>
      <PageHead title="Wishes" note="New wishes appear on the invitation right away. Delete one to take it down." />
      {failed && <LoadError what="the wishes" onRetry={reload} />}
      {!wishes && !failed && <Loading label="Loading wishes" />}
      {wishes?.length === 0 && <Empty title="No wishes yet">Guests write them at the bottom of your invitation.</Empty>}
      <ul className="divide-y divide-border">
        {wishes?.map((w) => (
          <li key={w.id} className="flex items-start justify-between gap-4 py-5">
            <div className="min-w-0">
              <p className="font-display text-2xl">{w.message}</p>
              <p className="mt-2 text-sm text-text-muted">
                <span className="font-semibold text-text">{w.guest_name}</span>, {new Date(w.created_at).toLocaleDateString()}
                {!w.is_approved && <span className="ml-2 rounded-sm bg-warning-subtle px-2 py-0.5 text-warning">Pending</span>}
              </p>
            </div>
            <button type="button" onClick={() => handleDelete(w)} aria-label={`Delete the wish from ${w.guest_name}`} className="btn-danger">
              <Trash2 size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

// ── Gallery ──
export const GalleryManagement: FC = () => {
  const coupleSlug = useCoupleSlug();
  const { data: photos, failed, reload } = useLoad<GalleryPhoto[]>(() => api.getGallery(coupleSlug).then((p) => p || []), [coupleSlug]);

  const handleDelete = async (photo: GalleryPhoto) => {
    if (!confirm('Delete this photo from the invitation?')) return;
    try { await api.adminDeleteGalleryPhoto(coupleSlug, photo.id); reload(); toast.success('Photo deleted'); } catch { toast.error('Failed to delete photo'); }
  };

  return (
    <div>
      <PageHead title="Gallery" note="Photos on your invitation, in this order" />
      <div className="mb-8">
        <BatchUpload coupleSlug={coupleSlug} onUploaded={reload} />
      </div>
      {failed && <LoadError what="the photos" onRetry={reload} />}
      {!photos && !failed && <Loading label="Loading photos" />}
      {photos?.length === 0 && <p className="text-text-muted">No photos yet. The gallery section stays off your page until you add one.</p>}
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {photos?.map((p, i) => (
          <li key={p.id} className="overflow-hidden rounded-lg border border-border bg-surface">
            <div className="flex aspect-square items-center justify-center bg-surface-alt text-text-muted">
              {p.url.startsWith('http') || p.url.startsWith('/') ? <img src={p.url} alt={p.caption || `Photo ${i + 1}`} loading="lazy" className="h-full w-full object-cover" /> : <Camera size={32} strokeWidth={1.5} aria-hidden="true" />}
            </div>
            <div className="flex items-center justify-between gap-2 py-1 pl-3 pr-1">
              <p className="min-w-0 text-sm text-text-muted">{p.caption || `Photo ${i + 1}`}</p>
              <button type="button" onClick={() => handleDelete(p)} aria-label={`Delete photo ${i + 1}`} className="btn-danger">
                <Trash2 size={20} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

// ── Music ──
const SOURCES: Record<string, string> = { spotify: 'Spotify', youtube: 'YouTube', soundcloud: 'SoundCloud', vimeo: 'Vimeo' };

export const MusicManagement: FC = () => {
  const id = useId();
  const coupleSlug = useCoupleSlug();
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [source, setSource] = useState('');

  const loadTracks = async () => {
    const active = await api.getMusic(coupleSlug).catch(() => null);
    setTracks(active ? [active] : []);
  };
  useEffect(() => { loadTracks(); }, [coupleSlug]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const newTrack = await api.adminAddMusicTrack(coupleSlug, { title, url, source: source || undefined });
      setTracks([...tracks, newTrack]);
      setTitle(''); setUrl(''); setSource('');
      toast.success('Song added. Set it active to play it on your page.');
    } catch (err) { toast.error(apiErrorMessage(err, 'Failed to add song')); }
  };

  const handleActivate = async (trackId: number) => {
    try {
      await api.adminActivateMusic(coupleSlug, trackId);
      setTracks(tracks.map((t) => ({ ...t, is_active: t.id === trackId })));
      toast.success('This song now plays on your page');
    } catch { toast.error('Failed to set the song active'); }
  };

  const handleDelete = async (track: MusicTrack) => {
    if (!confirm(`Delete ${track.title || 'this song'}?`)) return;
    try { await api.adminDeleteMusic(coupleSlug, track.id); setTracks(tracks.filter((t) => t.id !== track.id)); toast.success('Song deleted'); } catch { toast.error('Failed to delete song'); }
  };

  return (
    <div>
      <PageHead title="Music" note="One song plays on your invitation, after the guest presses play" />
      {tracks.length > 0 ? (
        <ul className="panel mb-10 divide-y divide-border">
          {tracks.map((t) => (
            <li key={t.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-5">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{t.title || 'Untitled'}</p>
                <p className="text-sm text-text-muted">{SOURCES[t.source] || 'Direct'}</p>
              </div>
              {t.is_active ? (
                <span className="rounded-sm bg-success-subtle px-2 py-0.5 text-sm text-success">Active</span>
              ) : (
                <button type="button" onClick={() => handleActivate(t.id)} className="btn-quiet">Set active</button>
              )}
              <button type="button" onClick={() => handleDelete(t)} aria-label={`Delete ${t.title || 'song'}`} className="btn-danger">
                <Trash2 size={20} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mb-10 text-text-muted">No active song. Your invitation is silent until you add one and set it active.</p>
      )}
      <form onSubmit={handleAdd} className="panel grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
        <h2 className="font-display text-2xl font-semibold sm:col-span-2">Add a song</h2>
        <div className="sm:col-span-2">
          <label htmlFor={`${id}-url`} className="label">Link *</label>
          <input id={`${id}-url`} type="url" required value={url} onChange={(e) => setUrl(e.target.value)} aria-describedby={`${id}-hint`} className="field" />
          <p id={`${id}-hint`} className="hint">Spotify track, YouTube, SoundCloud or a direct MP3 link</p>
        </div>
        <div>
          <label htmlFor={`${id}-title`} className="label">Title</label>
          <input id={`${id}-title`} type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="field" />
        </div>
        <div>
          <label htmlFor={`${id}-source`} className="label">Source</label>
          <select id={`${id}-source`} value={source} onChange={(e) => setSource(e.target.value)} className="field">
            <option value="">Auto-detect</option>
            <option value="spotify">Spotify</option>
            <option value="youtube">YouTube</option>
            <option value="soundcloud">SoundCloud</option>
            <option value="direct">Direct MP3</option>
          </select>
        </div>
        <button type="submit" className="btn-primary sm:col-span-2 sm:justify-self-start">Add song</button>
      </form>
    </div>
  );
};

// ── Lists with add and delete: schedule, love story, gift ──
interface CrudField { key: string; label: string; type?: string; hint?: string }

export function SimpleCrud({ title, note, noun, empty, fields, loadFn, createFn, deleteFn }: {
  title: string;
  note: string;
  noun: string;
  empty: string;
  /** The first field leads the row, the second is its title. */
  fields: CrudField[];
  loadFn: () => Promise<any[]>;
  createFn: (data: any) => Promise<any>;
  deleteFn: (id: number) => Promise<any>;
}) {
  const id = useId();
  const { data: items, failed, reload } = useLoad<any[]>(() => loadFn().then((r) => r || []), []);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});
  const Noun = noun[0].toUpperCase() + noun.slice(1);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try { await createFn(form); setForm({}); setShowAdd(false); reload(); toast.success(`${Noun} added`); } catch { toast.error(`Failed to add ${noun}`); }
  };

  const handleDelete = async (item: any) => {
    if (!confirm(`Delete ${item[fields[1].key] || `this ${noun}`}?`)) return;
    try { await deleteFn(item.id); reload(); toast.success(`${Noun} deleted`); } catch { toast.error(`Failed to delete ${noun}`); }
  };

  const [lead, main, ...rest] = fields;
  const show = (item: any, f: CrudField) => (f.type === 'time' ? item[f.key]?.substring(0, 5) : item[f.key]);

  return (
    <div>
      <PageHead title={title} note={note} action={<button type="button" onClick={() => setShowAdd(true)} className="btn-primary"><Plus size={20} strokeWidth={1.5} aria-hidden="true" />Add {noun}</button>} />
      {failed && <LoadError what="this list" onRetry={reload} />}
      {!items && !failed && <Loading label="Loading" />}
      {items?.length === 0 && <Empty title={`No ${noun} yet`}>{empty}</Empty>}
      {items && items.length > 0 && (
        <ul className="panel divide-y divide-border">
          {items.map((item, i) => (
            <li key={item.id || i} className="flex items-start gap-4 px-4 py-4 sm:px-5">
              <div className="min-w-0 flex-1 sm:flex sm:gap-6">
                <p className="shrink-0 font-display text-2xl tabular-nums text-primary sm:w-32">{show(item, lead)}</p>
                <div className="min-w-0">
                  <p className="font-semibold">{show(item, main)}</p>
                  {rest.map((f) => item[f.key] && <p key={f.key} className="text-sm text-text-muted">{show(item, f)}</p>)}
                </div>
              </div>
              <button type="button" onClick={() => handleDelete(item)} aria-label={`Delete ${item[main.key] || noun}`} className="btn-danger">
                <Trash2 size={20} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {showAdd && (
        <Dialog label={`Add ${noun}`} onClose={() => setShowAdd(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            {fields.map((f, i) => (
              <div key={f.key}>
                <label htmlFor={`${id}-${f.key}`} className="label">{f.label} *</label>
                <input id={`${id}-${f.key}`} data-autofocus={i === 0 ? '' : undefined} type={f.type || 'text'} required value={form[f.key] || ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} className="field" />
              </div>
            ))}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button type="button" onClick={() => setShowAdd(false)} className="btn-outline">Cancel</button>
              <button type="submit" className="btn-primary">Add {noun}</button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}

export const SchedulePage: FC = () => {
  const coupleSlug = useCoupleSlug();
  return (
    <SimpleCrud title="Schedule" note="The order of the day. Shown on Classic Elegance." noun="event" empty="Add the ceremony, the reception and anything guests should be on time for."
      fields={[{ key: 'event_time', label: 'Time', type: 'time' }, { key: 'title', label: 'Title' }, { key: 'description', label: 'Description' }]}
      loadFn={() => api.getSchedule(coupleSlug)}
      createFn={(data) => api.adminCreateScheduleEvent(coupleSlug, data)}
      deleteFn={(id) => api.adminDeleteScheduleEvent(coupleSlug, id)} />
  );
};

export const LoveStoryPage: FC = () => {
  const coupleSlug = useCoupleSlug();
  return (
    <SimpleCrud title="Love Story" note="Your story by year. Shown on Classic Elegance." noun="chapter" empty="Start with the year you met."
      fields={[{ key: 'year', label: 'Year' }, { key: 'title', label: 'Title' }, { key: 'description', label: 'Description' }, { key: 'icon', label: 'Icon (emoji)' }]}
      loadFn={() => api.getLoveStory(coupleSlug)}
      createFn={(data) => api.adminCreateLoveStoryEvent(coupleSlug, data)}
      deleteFn={(id) => api.adminDeleteLoveStoryEvent(coupleSlug, id)} />
  );
};

export const GiftPage: FC = () => {
  const coupleSlug = useCoupleSlug();
  return (
    <SimpleCrud title="Gift" note="Bank accounts guests can copy. Shown on Classic Elegance and Gen-Z Minimal." noun="account" empty="Without an account the gift section stays off your page."
      fields={[{ key: 'bank_name', label: 'Bank Name' }, { key: 'account_number', label: 'Account Number' }, { key: 'account_name', label: 'Account Name' }]}
      loadFn={() => api.getGift(coupleSlug)}
      createFn={(data) => api.adminCreateGiftInfo(coupleSlug, data)}
      deleteFn={(id) => api.adminDeleteGiftInfo(coupleSlug, id)} />
  );
};

// ── RSVPs ──
export const RSVPPage: FC = () => {
  const coupleSlug = useCoupleSlug();
  const { data, failed, reload } = useLoad<RSVPStats>(() => api.adminGetRSVPs(coupleSlug), [coupleSlug]);
  const replies = data?.data || [];
  const people = replies.filter((r) => r.status === 'attending').reduce((n, r) => n + r.attendee_count, 0);

  return (
    <div>
      <PageHead title="RSVPs" note="Replies sent from your invitation page" />
      {failed && <LoadError what="the replies" onRetry={reload} />}
      {!data && !failed && <Loading label="Loading replies" />}
      {data && replies.length === 0 && <Empty title="No replies yet">They appear here as soon as a guest answers on your page.</Empty>}
      {data && replies.length > 0 && (
        <>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 border-b border-border pb-8">
            <p className="text-lg">
              <span className="mr-3 font-display text-headline tabular-nums text-primary">{people}</span>
              {people === 1 ? 'person is coming' : 'people are coming'}
            </p>
            <dl className="flex flex-wrap gap-x-8 gap-y-3">
              {[['Total', data.total], ['Attending', data.attending], ['Not attending', data.not_attending], ['No reply yet', data.pending]].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-sm text-text-muted">{k}</dt>
                  <dd className="text-xl font-semibold tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <ul className="panel divide-y divide-border">
            {replies.map((r) => (
              <li key={r.id} className="px-4 py-4 sm:px-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">{r.name}</p>
                  <Status value={r.status} />
                </div>
                <p className="mt-1 text-sm text-text-muted">
                  {r.status === 'attending' && `${r.attendee_count} ${r.attendee_count === 1 ? 'person' : 'people'}, `}
                  {formatDate(r.created_at, { day: 'numeric', month: 'long' })}
                </p>
                {r.message && <p className="mt-2">{r.message}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

// ── Settings ──
type SettingField = { key: keyof Couple; label: string; type?: string; hint?: string; options?: [string, string][] };

const SETTINGS: { title: string; fields: SettingField[] }[] = [
  {
    title: 'The couple',
    fields: [
      { key: 'groom_name', label: 'Groom Name' },
      { key: 'bride_name', label: 'Bride Name' },
      { key: 'quote', label: 'Quote', hint: 'Shown on Classic Elegance, Pop-Up Book, Window Box, Songket Weave and Neon House' },
    ],
  },
  {
    title: 'The day',
    fields: [
      { key: 'wedding_date', label: 'Wedding Date', type: 'date' },
      { key: 'wedding_time', label: 'Wedding Time', type: 'time' },
      { key: 'venue_name', label: 'Venue Name' },
      { key: 'venue_address', label: 'Venue Address' },
      { key: 'dress_code', label: 'Dress Code' },
      { key: 'maps_url', label: 'Maps URL', hint: 'Opened by the Google Maps button' },
      { key: 'maps_embed_url', label: 'Maps Embed URL', hint: 'From Share, then Embed a map. Shows the map on the page.' },
    ],
  },
  {
    title: 'Video and music',
    fields: [
      { key: 'video_url', label: 'Video URL' },
      { key: 'video_type', label: 'Video Type', options: [['', 'Link only'], ['youtube', 'YouTube'], ['vimeo', 'Vimeo']] },
      { key: 'music_url', label: 'Music URL', hint: 'Not played on the invitation. Add your song on the Music page.' },
    ],
  },
];

export const SettingsPage: FC = () => {
  const id = useId();
  const coupleSlug = useCoupleSlug();
  const [settings, setSettings] = useState<Partial<Couple>>({});
  const [currentTemplate, setCurrentTemplate] = useState(1);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getCouple(coupleSlug).then((c) => {
      setSettings(c);
      setCurrentTemplate(c.template_id || 1);
    }).catch(() => toast.error('Failed to load settings'));
  }, [coupleSlug]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      // The backend stores an empty date or time as null; an empty string fails.
      const cleared = Object.fromEntries((['wedding_date', 'wedding_time'] as const).filter((k) => settings[k] === '').map((k) => [k, null]));
      await api.adminUpdateCouple(coupleSlug, { ...settings, ...cleared, template_id: currentTemplate });
      toast.success('Settings saved');
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Failed to save'));
    }
    setSaving(false);
  };

  const handleTemplateChange = (templateId: number) => {
    setCurrentTemplate(templateId);
    toast.success(`${getAllTemplates().find((t) => t.id === templateId)?.name} selected. Save to apply it.`);
  };

  return (
    <div>
      <PageHead title="Settings" note="What your guests see on the invitation" />
      <form onSubmit={handleSave} className="space-y-10">
        <section className="space-y-5">
          <TemplatePicker name="settings-template" value={currentTemplate} onChange={handleTemplateChange} />
          <div>
            <p className="label">Preview</p>
            <TemplatePreview id={currentTemplate} couple={settings} />
          </div>
        </section>

        {SETTINGS.map((group) => (
          <fieldset key={group.title} className="border-t border-border pt-6">
            <legend className="float-left mb-4 w-full font-display text-2xl font-semibold">{group.title}</legend>
            <div className="clear-both grid gap-5 sm:grid-cols-2">
              {group.fields.map((f) => {
                const value = String(settings[f.key] ?? '');
                const props = {
                  id: `${id}-${f.key}`,
                  value,
                  className: 'field',
                  'aria-describedby': f.hint ? `${id}-${f.key}-hint` : undefined,
                  onChange: (e: { target: { value: string } }) => setSettings({ ...settings, [f.key]: e.target.value }),
                };
                return (
                  <div key={f.key}>
                    <label htmlFor={props.id} className="label">{f.label}</label>
                    {f.options ? (
                      <select {...props}>
                        {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                        {!f.options.some(([v]) => v === value) && <option value={value}>{value}</option>}
                      </select>
                    ) : (
                      <input type={f.type || 'text'} {...props} />
                    )}
                    {f.hint && <p id={`${id}-${f.key}-hint`} className="hint">{f.hint}</p>}
                  </div>
                );
              })}
            </div>
          </fieldset>
        ))}
        <button type="submit" disabled={saving} className="btn-primary w-full sm:w-auto">{saving ? 'Saving...' : 'Save settings'}</button>
      </form>
    </div>
  );
};
