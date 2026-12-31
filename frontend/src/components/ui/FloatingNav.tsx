import { FC, useEffect, useState } from 'react';
import { Gift, Heart, Home, Image, Mail, MapPin, MessageCircle } from 'lucide-react';

const navItems = [
  { id: 'hero', icon: Home, label: 'Home' },
  { id: 'love-story', icon: Heart, label: 'Story' },
  { id: 'gallery', icon: Image, label: 'Gallery' },
  { id: 'map', icon: MapPin, label: 'Location' },
  { id: 'rsvp', icon: Mail, label: 'RSVP' },
  { id: 'wishes', icon: MessageCircle, label: 'Wishes' },
  { id: 'gift', icon: Gift, label: 'Gift' },
];

/** Jumps between the sections this invitation has. Empty sections are left out. */
export const FloatingNav: FC = () => {
  const [items, setItems] = useState<typeof navItems>([]);
  const [active, setActive] = useState('hero');

  useEffect(() => {
    const present = navItems.filter(({ id }) => document.getElementById(id));
    setItems(present);
    const onScroll = () => {
      const line = window.innerHeight / 3;
      const current = present.filter(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= line).pop();
      if (current) setActive(current.id);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (items.length === 0) return null;

  return (
    <nav aria-label="Sections" className="fixed inset-x-0 bottom-3 z-30 mx-auto flex w-fit max-w-full rounded-full border border-border bg-surface p-1 shadow-md">
      {items.map(({ id, icon: Icon, label }) => (
        <button
          key={id}
          type="button"
          onClick={() => document.getElementById(id)?.scrollIntoView()}
          aria-label={label}
          aria-current={active === id ? 'true' : undefined}
          className={`flex h-touch min-w-touch items-center justify-center gap-2 rounded-full text-sm transition-colors duration-fast md:px-3 ${
            active === id ? 'bg-primary text-on-primary' : 'text-text-muted hover:bg-surface-alt hover:text-text'
          }`}
        >
          <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
          <span className="hidden md:inline">{label}</span>
        </button>
      ))}
    </nav>
  );
};
