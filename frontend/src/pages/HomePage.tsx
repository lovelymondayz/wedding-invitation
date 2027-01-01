import { FC, FormEvent, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, Minus } from 'lucide-react';
import * as api from '../api/services';
import { apiErrorMessage } from '../api/errors';
import type { CreateCoupleResponse } from '../api/types';
import { Envelope } from '../components/brand/Envelope';
import { Wordmark } from '../components/brand/Mark';
import { Dialog } from '../components/ui/Dialog';
import { Reveal } from '../components/ui/Reveal';
import { TemplatePicker, TemplatePreview, TemplateSwatch } from '../components/ui/TemplatePicker';
import { EXTRA_SECTIONS, SHARED_SECTIONS, getAllTemplates } from '../templates/registry';
import { formatDate, LONG_DATE } from '../utils/date';

const STEPS = [
  { title: 'Choose a design and fill in the day', desc: 'Names, date, time and venue. The page is online as soon as you create it.' },
  { title: 'Log in and add your guests', desc: 'Every guest you add gets a link of their own. You can also add photos and a song.' },
  { title: 'Send each guest their link', desc: 'Copy it from the guest list into any chat. It opens as an envelope with their name on the card.' },
  { title: 'Read the replies', desc: 'RSVPs and wishes from the page arrive in your dashboard.' },
];

const COUNT = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];

export const HomePage: FC = () => {
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [createdSlug, setCreatedSlug] = useState('');
  const [formError, setFormError] = useState('');
  const errorRef = useRef<HTMLParagraphElement>(null);
  const [form, setForm] = useState({
    groom_name: '',
    bride_name: '',
    wedding_date: '',
    wedding_time: '',
    venue_name: '',
    venue_address: '',
    username: '',
    password: '',
    template_id: 1,
  });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  const templates = getAllTemplates();
  const groom = form.groom_name || 'Groom';
  const bride = form.bride_name || 'Bride';

  const openForm = (template_id = form.template_id) => {
    setForm({ ...form, template_id });
    setFormError('');
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFormError('');
    try {
      const res: CreateCoupleResponse = await api.createCouple(form);
      setCreatedSlug(res.slug);
      setShowForm(false);
      setShowSuccess(true);
    } catch (err: any) {
      setFormError(apiErrorMessage(err, 'Failed to create invitation'));
      toast.error('Failed to create invitation');
      requestAnimationFrame(() => errorRef.current?.scrollIntoView({ block: 'nearest' }));
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-3">
        Skip to content
      </a>
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 md:px-8">
          <Wordmark />
          <div className="flex items-center gap-2">
            <a href="/admin/login" className="btn-quiet">Log in</a>
            <button type="button" onClick={() => openForm()} className="btn-primary hidden sm:inline-flex">Create invitation</button>
          </div>
        </div>
      </header>

      <main id="main">
        {/* The card is printed with the names as they are typed. */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-12 md:px-8 lg:grid-cols-2 lg:gap-16 lg:py-20">
          <div>
            <h1 className="font-display text-headline">A wedding invitation with every guest's name on it</h1>
            <p className="mt-5 max-w-xl text-lg text-text-muted">
              Make one page for the day and send each guest their own link. Their replies and wishes come back to your dashboard.
            </p>
            <form
              className="mt-8 max-w-xl"
              onSubmit={(e) => {
                e.preventDefault();
                openForm();
              }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="start-groom" className="label">Groom's name</label>
                  <input id="start-groom" type="text" autoComplete="off" value={form.groom_name} onChange={set('groom_name')} className="field" />
                </div>
                <div>
                  <label htmlFor="start-bride" className="label">Bride's name</label>
                  <input id="start-bride" type="text" autoComplete="off" value={form.bride_name} onChange={set('bride_name')} className="field" />
                </div>
              </div>
              <button type="submit" className="btn-primary mt-5 w-full sm:w-auto">Create your invitation</button>
              <p className="hint">Free, and no email address needed.</p>
            </form>
          </div>

          <Envelope
            className="mx-auto w-full max-w-lg"
            card={
              <>
                <p className="text-text-muted">We're getting married</p>
                <p className="pressed mt-6 font-display text-headline text-primary">
                  {groom}
                  <span className="block italic">&</span>
                  {bride}
                </p>
                <p className="mt-6 text-text-muted">{form.wedding_date ? formatDate(form.wedding_date, LONG_DATE) : 'Your date, your venue'}</p>
              </>
            }
            pocket={
              <>
                <p>Dear,</p>
                <p className="font-display text-3xl italic">your guest's name</p>
              </>
            }
          />
        </section>

        <section className="border-y border-border bg-surface px-4 py-16 md:px-8 md:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-display text-title">{COUNT[templates.length] || templates.length} designs</h2>
            <p className="mt-2 max-w-xl text-text-muted">You can switch later in the settings. Everything you filled in stays.</p>
            <ul className="mt-10 grid gap-10 sm:grid-cols-2 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-8">
              {templates.map((t) => (
                <li key={t.id} className="flex flex-col">
                  <TemplateSwatch theme={t.theme} groom={groom} bride={bride} large />
                  <h3 className="mt-4 text-lg font-semibold">{t.name}</h3>
                  <p className="mb-4 mt-1 text-text-muted">{t.description}</p>
                  <button type="button" onClick={() => openForm(t.id)} className="btn-outline mt-auto">
                    Use {t.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="px-4 py-16 md:px-8 md:py-24">
          <Reveal className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-3">
            <h2 className="font-display text-title">How it works</h2>
            <ol className="divide-y divide-border border-y border-border lg:col-span-2">
              {STEPS.map((step, i) => (
                <li key={step.title} className="flex gap-5 py-6 sm:gap-8">
                  <span className="w-8 shrink-0 font-display text-4xl text-primary" aria-hidden="true">{i + 1}</span>
                  <div>
                    <h3 className="text-lg font-semibold">{step.title}</h3>
                    <p className="mt-1 text-text-muted">{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </section>

        <section id="features" className="border-t border-border bg-surface px-4 py-16 md:px-8 md:py-20">
          <div className="mx-auto max-w-4xl">
            <h2 className="font-display text-title">What each design shows</h2>
            <p className="mt-2 text-text-muted">Sections you leave empty stay off the page.</p>
            {/* The table is wider than a phone, so it scrolls in its own box and keeps the section names in view. */}
            <div className="relative mt-8 overflow-x-auto" role="region" aria-label="Sections per design" tabIndex={0}>
            <table className="w-full min-w-max border-separate border-spacing-0 text-left">
              <thead>
                <tr className="align-bottom text-sm">
                  <th scope="col" className="sticky left-0 w-36 border-b border-border-strong bg-surface py-3 pr-3 font-semibold sm:w-48">Section</th>
                  {templates.map((t) => (
                    <th key={t.id} scope="col" className="w-24 border-b border-border-strong px-2 py-3 text-center font-semibold">{t.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...SHARED_SECTIONS, ...EXTRA_SECTIONS].map((row) => (
                  <tr key={row}>
                    <th scope="row" className="sticky left-0 w-36 border-b border-border bg-surface py-3 pr-3 font-normal sm:w-48">{row}</th>
                    {templates.map((t) => {
                      const has = (SHARED_SECTIONS as readonly string[]).includes(row) || (t.extras as string[]).includes(row);
                      return (
                        <td key={t.id} className="border-b border-border px-2 py-3 text-center">
                          {has ? (
                            <Check size={20} strokeWidth={2} className="mx-auto text-primary" aria-hidden="true" />
                          ) : (
                            <Minus size={20} strokeWidth={1.5} className="mx-auto text-text-subtle" aria-hidden="true" />
                          )}
                          <span className="sr-only">{has ? 'Yes' : 'No'}</span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        </section>

        <section className="on-primary-surface bg-primary px-4 py-16 text-on-primary md:px-8 md:py-20">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="font-display text-title">Online until 60 days after the wedding</h2>
              <p className="mt-3">
                After that we delete the page with its guest list, replies and wishes. Save what you want to keep before then.
              </p>
            </div>
            <button type="button" onClick={() => openForm()} className="inline-flex min-h-touch shrink-0 items-center justify-center rounded-full bg-surface px-8 py-3 font-semibold text-primary transition-colors duration-fast hover:bg-primary-subtle">
              Create your invitation
            </button>
          </div>
        </section>
      </main>

      <footer className="px-4 py-8 md:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <Wordmark />
          <p className="text-sm text-text-muted">© {new Date().getFullYear()} WeddingInv. All rights reserved.</p>
        </div>
      </footer>

      {showForm && (
        <Dialog label="Create your invitation" onClose={() => setShowForm(false)} size="max-w-5xl">
          <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-2">
            <div className="space-y-6">
              <TemplatePicker name="create-template" value={form.template_id} onChange={(template_id) => setForm({ ...form, template_id })} />
              <div>
                <p className="label">Preview</p>
                <TemplatePreview id={form.template_id} couple={{ groom_name: form.groom_name, bride_name: form.bride_name, wedding_date: form.wedding_date, wedding_time: form.wedding_time, venue_name: form.venue_name, venue_address: form.venue_address }} />
              </div>
            </div>

            <div className="space-y-8">
              <fieldset>
                <legend className="mb-3 font-display text-2xl font-semibold">The day</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="c-groom" className="label">Groom Name *</label>
                    <input id="c-groom" type="text" required value={form.groom_name} onChange={set('groom_name')} className="field" />
                  </div>
                  <div>
                    <label htmlFor="c-bride" className="label">Bride Name *</label>
                    <input id="c-bride" type="text" required value={form.bride_name} onChange={set('bride_name')} className="field" />
                  </div>
                  <div>
                    <label htmlFor="c-date" className="label">Wedding Date *</label>
                    <input id="c-date" type="date" required value={form.wedding_date} onChange={set('wedding_date')} className="field" />
                  </div>
                  <div>
                    <label htmlFor="c-time" className="label">Wedding Time</label>
                    <input id="c-time" type="time" value={form.wedding_time} onChange={set('wedding_time')} className="field" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="c-venue" className="label">Venue Name</label>
                    <input id="c-venue" type="text" value={form.venue_name} onChange={set('venue_name')} className="field" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="c-address" className="label">Venue Address</label>
                    <textarea id="c-address" rows={2} value={form.venue_address} onChange={set('venue_address')} className="field resize-y" />
                  </div>
                </div>
              </fieldset>

              <fieldset>
                <legend className="mb-1 font-display text-2xl font-semibold">Your login</legend>
                <p className="mb-3 text-sm text-text-muted">You use this to add guests and read replies. There is no reset by email, so write it down.</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="c-user" className="label">Username *</label>
                    <input id="c-user" type="text" required autoComplete="username" autoCapitalize="none" value={form.username} onChange={set('username')} className="field" />
                  </div>
                  <div>
                    <label htmlFor="c-pass" className="label">Password *</label>
                    <input id="c-pass" type="password" required minLength={6} autoComplete="new-password" aria-describedby="c-pass-hint" value={form.password} onChange={set('password')} className="field" />
                    <p id="c-pass-hint" className="hint">At least 6 characters</p>
                  </div>
                </div>
              </fieldset>

              {formError && (
                <p ref={errorRef} role="alert" className="rounded-md bg-danger-subtle px-4 py-3 text-danger">{formError}</p>
              )}
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Creating...' : 'Create invitation'}
              </button>
            </div>
          </form>
        </Dialog>
      )}

      {showSuccess && (
        <Dialog label="Your invitation is online" onClose={() => setShowSuccess(false)}>
          <p className="text-text-muted">Log in with the username and password you just chose to add your guests.</p>
          <dl className="my-6 divide-y divide-border border-y border-border">
            {[
              ['Your page', `${window.location.origin}/${createdSlug}`],
              ['Log in at', `${window.location.origin}/admin/login`],
              ['Username', form.username],
            ].map(([k, v]) => (
              <div key={k} className="py-3">
                <dt className="text-sm text-text-muted">{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="grid gap-3 sm:grid-cols-2">
            <a href={`/${createdSlug}`} target="_blank" rel="noopener" className="btn-outline">View page</a>
            <a href="/admin/login" className="btn-primary">Log in</a>
          </div>
        </Dialog>
      )}
    </div>
  );
};
