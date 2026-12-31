import { FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import * as api from '../../api/services';
import { formatDate } from '../../utils/date';
import { Wordmark } from '../../components/brand/Mark';
import { Empty, PageHead } from '../../components/admin/parts';
import { Loading } from '../../components/ui/Loading';

export const SuperAdminDashboard: FC = () => {
  const [couples, setCouples] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const token = localStorage.getItem('access_token');
  const role = localStorage.getItem('admin_role');

  useEffect(() => {
    if (!token || role !== 'super') {
      navigate('/admin/login');
      return;
    }
    api.adminGetAllCouples()
      .then(setCouples)
      .catch(() => toast.error('Failed to load couples'))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('admin_role');
    localStorage.removeItem('csrf_token');
    navigate('/admin/login');
  };

  const handleDelete = async (couple: any) => {
    if (!confirm(`Delete ${couple.groom_name} & ${couple.bride_name}'s invitation?\n\nThis will permanently remove all guests, RSVPs, wishes, gallery, and settings.`)) return;
    try {
      await api.adminDeleteCouple(couple.slug);
      toast.success('Couple deleted');
      setCouples(couples.filter(c => c.id !== couple.id));
    } catch { toast.error('Failed to delete'); }
  };

  const total = (key: string) => couples.reduce((sum, c) => sum + c[key], 0);

  return (
    <div className="min-h-screen">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 md:px-8">
          <Wordmark />
          <button type="button" onClick={handleLogout} className="btn-quiet">Log out</button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
        <PageHead title="All couples" note={loading ? 'Super admin' : `Super admin. ${couples.length} invitations, ${couples.filter((c) => c.is_published).length} live, ${total('guest_count')} guests, ${total('attending_count')} attending.`} />

        {loading && <Loading label="Loading couples" />}
        {!loading && couples.length === 0 && (
          <Empty title="No couples yet" action={<a href="/" className="btn-primary">Go to the home page</a>}>
            Create the first invitation from the home page.
          </Empty>
        )}
        {couples.length > 0 && (
          <ul className="panel divide-y divide-border">
            {couples.map((couple) => (
              <li key={couple.id} className="grid gap-x-6 gap-y-3 px-4 py-4 sm:px-6 lg:grid-cols-5 lg:items-center">
                <div className="min-w-0 lg:col-span-2">
                  <p className="font-display text-2xl font-semibold">{couple.groom_name} & {couple.bride_name}</p>
                  <p className="text-sm text-text-muted">
                    {[couple.wedding_date && formatDate(couple.wedding_date, { month: 'short', day: 'numeric', year: 'numeric' }), couple.venue_name].filter(Boolean).join(', ')}
                  </p>
                </div>
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                  <span className={`rounded-sm px-2 py-0.5 ${couple.is_published ? 'bg-success-subtle text-success' : 'bg-surface-alt text-text-muted'}`}>{couple.is_published ? 'Live' : 'Not published'}</span>
                  <span className="tabular-nums">{couple.attending_count} of {couple.guest_count} attending</span>
                </p>
                <div className="-ml-3 flex flex-wrap items-center gap-1 lg:col-span-2 lg:ml-0 lg:justify-end">
                  <button type="button" onClick={() => navigate(`/admin/${couple.slug}`)} aria-label={`Manage ${couple.groom_name} & ${couple.bride_name}`} className="btn-quiet">Manage</button>
                  <a href={`/${couple.slug}`} target="_blank" rel="noopener" aria-label={`View ${couple.groom_name} & ${couple.bride_name}`} className="btn-quiet">View</a>
                  <button type="button" onClick={() => handleDelete(couple)} aria-label={`Delete ${couple.groom_name} & ${couple.bride_name}`} className="btn-danger">Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
};
