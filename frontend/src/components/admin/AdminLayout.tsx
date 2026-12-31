import { FC, ReactNode, useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import * as api from '../../api/services';
import type { Couple } from '../../api/types';
import { ArrowLeft, CalendarDays, Camera, ExternalLink, Gift, Heart, LayoutList, LogOut, Mail, Menu, MessageSquare, Music, Settings, Users, X } from 'lucide-react';
import { Wordmark } from '../brand/Mark';

const icon = { size: 20, strokeWidth: 1.5, className: 'shrink-0', 'aria-hidden': true } as const;

const groups = [
  {
    label: 'Guests',
    items: [
      { id: '', label: 'Overview', icon: LayoutList },
      { id: 'guests', label: 'Guests', icon: Users },
      { id: 'rsvps', label: 'RSVPs', icon: Mail },
      { id: 'wishes', label: 'Wishes', icon: MessageSquare },
    ],
  },
  {
    label: 'Invitation page',
    items: [
      { id: 'gallery', label: 'Gallery', icon: Camera },
      { id: 'music', label: 'Music', icon: Music },
      { id: 'schedule', label: 'Schedule', icon: CalendarDays },
      { id: 'love-story', label: 'Love Story', icon: Heart },
      { id: 'gift', label: 'Gift', icon: Gift },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

export const AdminLayout: FC<{ children: ReactNode }> = ({ children }) => {
  const token = localStorage.getItem('access_token');
  const { coupleSlug } = useParams<{ coupleSlug: string }>();
  const location = useLocation();
  const currentSection = location.pathname.split('/').pop() || '';
  const [couple, setCouple] = useState<Couple | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (coupleSlug) {
      api.getCouple(coupleSlug).then(setCouple).catch(() => {});
    }
  }, [coupleSlug]);

  useEffect(() => {
    setMobileMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  if (!token) return <Navigate to="/admin/login" replace />;

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('admin_role');
    localStorage.removeItem('couple_slug');
    localStorage.removeItem('csrf_token');
    window.location.href = '/admin/login';
  };

  const isSuper = localStorage.getItem('admin_role') === 'super';
  const names = couple ? `${couple.groom_name} & ${couple.bride_name}` : 'Wedding';
  const isActive = (id: string) => currentSection === id || (id === '' && currentSection === coupleSlug);
  const row = 'flex min-h-touch w-full items-center gap-3 rounded-md px-3 text-sm transition-colors duration-fast';

  const menu = (
    <>
      {isSuper && (
        <Link to="/admin/dashboard" className={`${row} mb-4 font-semibold text-primary hover:bg-primary-subtle`}>
          <ArrowLeft {...icon} />
          All couples
        </Link>
      )}
      {groups.map((group) => (
        <div key={group.label} className="mb-6">
          <p className="mb-1 px-3 text-sm text-text-muted">{group.label}</p>
          <ul>
            {group.items.map((item) => (
              <li key={item.id}>
                <Link
                  to={`/admin/${coupleSlug}/${item.id}`}
                  aria-current={isActive(item.id) ? 'page' : undefined}
                  className={`${row} ${isActive(item.id) ? 'bg-primary font-semibold text-on-primary' : 'hover:bg-surface-alt'}`}
                >
                  <item.icon {...icon} />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="border-t border-border pt-4">
        <a href={`/${coupleSlug}`} target="_blank" rel="noopener" className={`${row} hover:bg-surface-alt`}>
          <ExternalLink {...icon} />
          View invitation
        </a>
        <button type="button" onClick={handleLogout} className={`${row} text-left hover:bg-surface-alt`}>
          <LogOut {...icon} />
          Log out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen md:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-surface md:flex">
        <div className="border-b border-border px-5 py-3">
          <Wordmark />
          <p className="truncate pb-1 text-sm text-text-muted" title={names}>{names}</p>
        </div>
        <nav aria-label="Admin" className="flex-1 overflow-y-auto p-3">{menu}</nav>
      </aside>

      <header className="sticky top-0 z-40 border-b border-border bg-surface md:hidden">
        <div className="flex items-center justify-between gap-2 px-4 py-1.5">
          <Wordmark />
          <button type="button" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-expanded={mobileMenuOpen} className="btn-quiet">
            {mobileMenuOpen ? <X {...icon} /> : <Menu {...icon} />}
            Menu
          </button>
        </div>
        {mobileMenuOpen && (
          <nav aria-label="Admin" className="max-h-[75vh] overflow-y-auto border-t border-border p-3">
            <p className="mb-3 px-3 font-semibold">{names}</p>
            {menu}
          </nav>
        )}
      </header>

      <main className="min-w-0 flex-1 pb-24 md:pb-0">
        <div className="mx-auto max-w-4xl px-4 py-6 md:px-8 md:py-10">{children}</div>
      </main>

      <nav aria-label="Guests" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-border bg-surface md:hidden">
        {groups[0].items.map((item) => (
          <Link
            key={item.id}
            to={`/admin/${coupleSlug}/${item.id}`}
            aria-current={isActive(item.id) ? 'page' : undefined}
            className={`flex flex-col items-center gap-1 py-2.5 text-xs ${isActive(item.id) ? 'font-semibold text-primary' : 'text-text-muted'}`}
          >
            <item.icon {...icon} />
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
};
