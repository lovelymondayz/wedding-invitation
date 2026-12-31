import { FC, FormEvent, useEffect, useId, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { submitRSVP, submitWish } from '../../api/services';
import { formatDate } from '../../utils/date';
import { PageSection, SectionCopy, useLook } from '../ui/PageSection';

const useCardClass = () => (useLook() === 'classic' ? 'press-card px-6 py-9 sm:px-10 sm:py-11' : 'panel p-5 sm:p-8');

/** The reply card. */
export const RSVPSection: FC<{ coupleSlug?: string; guestId?: number } & SectionCopy> = ({ coupleSlug = '', guestId, ...copy }) => {
  const id = useId();
  const card = useCardClass();
  const thanks = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState<{ name: string; status: 'attending' | 'not_attending'; message: string }>({ name: '', status: 'attending', message: '' });
  const [count, setCount] = useState('1');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (submitted) thanks.current?.focus();
  }, [submitted]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await submitRSVP(coupleSlug, { name: form.name, status: form.status, attendee_count: parseInt(count) || 1, message: form.message, ...(guestId ? { guest_id: guestId } : {}) });
      setSubmitted(true);
    } catch {
      toast.error('Failed to submit RSVP. Please try again.');
    }
    setLoading(false);
  };

  return (
    <PageSection id="rsvp" title="RSVP" subtitle="Please let us know if you can join us" alternate {...copy}>
      {submitted ? (
        <div ref={thanks} tabIndex={-1} role="status" className={`${card} text-center outline-none`}>
          <p className="font-display text-title">Thank You!</p>
          <p className="mt-3 text-text-muted">Your RSVP has been received. We can't wait to celebrate with you!</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className={`${card} text-left`}>
          <div className="relative space-y-6">
            <div>
              <label htmlFor={`${id}-name`} className="label">Your Name *</label>
              <input id={`${id}-name`} type="text" required autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Enter your name" className="field" />
            </div>
            <fieldset>
              <legend className="label">Will you attend? *</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {(['attending', 'not_attending'] as const).map((s) => (
                  <label
                    key={s}
                    className={`flex min-h-touch cursor-pointer items-center gap-3 rounded-md border px-4 py-2.5 transition-colors duration-fast focus-within:ring-2 focus-within:ring-primary ${
                      form.status === s ? 'border-primary bg-primary-subtle font-semibold' : 'border-border-strong bg-surface hover:border-text-muted'
                    }`}
                  >
                    <input type="radio" name={`${id}-status`} value={s} checked={form.status === s} onChange={() => setForm({ ...form, status: s })} className="h-5 w-5 shrink-0 accent-primary" />
                    {s === 'attending' ? 'Will Attend' : 'Cannot Attend'}
                  </label>
                ))}
              </div>
            </fieldset>
            {form.status === 'attending' && (
              <div>
                <label htmlFor={`${id}-count`} className="label">Number of Guests</label>
                <input id={`${id}-count`} type="number" inputMode="numeric" min="1" max="10" value={count} onChange={(e) => setCount(e.target.value)} className="field" />
              </div>
            )}
            <div>
              <label htmlFor={`${id}-message`} className="label">Message (optional)</label>
              <textarea id={`${id}-message`} rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Leave a message for the couple..." className="field resize-y" />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Submitting...' : 'Submit RSVP'}
            </button>
          </div>
        </form>
      )}
    </PageSection>
  );
};

export const WishesSection: FC<{ wishes?: Array<{ guest_name: string; message: string; created_at: string }>; coupleSlug?: string } & SectionCopy> = ({ wishes = [], coupleSlug = '', ...copy }) => {
  const id = useId();
  const look = useLook();
  const card = useCardClass();
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await submitWish(coupleSlug, { guest_name: name, message });
      setSubmitted(true);
      setName('');
      setMessage('');
    } catch {
      toast.error('Failed to submit wish.');
    }
    setLoading(false);
  };

  return (
    <PageSection id="wishes" title="Wedding Wishes" subtitle="Leave your wishes for the couple" {...copy}>
      {wishes.length > 0 && (
        <ul className="mb-10 divide-y divide-border border-y border-border">
          {wishes.slice(0, 10).map((wish, i) => (
            <li key={i} className="py-5">
              <p className={look === 'bold' ? 'text-lg' : 'font-display text-2xl'}>{wish.message}</p>
              <p className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 text-sm text-text-muted">
                <span className="font-semibold text-text">{wish.guest_name}</span>
                <time dateTime={wish.created_at}>{formatDate(wish.created_at, {})}</time>
              </p>
            </li>
          ))}
        </ul>
      )}
      <p role="status" className={submitted ? 'mb-6 rounded-md bg-success-subtle px-4 py-3 text-success' : ''}>
        {submitted && 'Thank you for your beautiful wishes!'}
      </p>
      <form onSubmit={handleSubmit} className={`${card} text-left`}>
        <div className="relative space-y-5">
          <div>
            <label htmlFor={`${id}-name`} className="label">Your Name</label>
            <input id={`${id}-name`} type="text" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="field" />
          </div>
          <div>
            <label htmlFor={`${id}-wish`} className="label">Your wishes & prayers...</label>
            <textarea id={`${id}-wish`} required rows={3} value={message} onChange={(e) => setMessage(e.target.value)} className="field resize-y" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">Send Wishes</button>
        </div>
      </form>
    </PageSection>
  );
};
