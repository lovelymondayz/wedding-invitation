import { FC, useEffect, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Dialog } from '../ui/Dialog';
import { PageSection, SectionCopy, useLook } from '../ui/PageSection';

type Photo = { url: string; caption: string };
const isImage = (url: string) => url.startsWith('http') || url.startsWith('/');

const Lightbox: FC<{ photos: Photo[]; index: number; onIndex: (i: number) => void; onClose: () => void }> = ({ photos, index, onIndex, onClose }) => {
  const step = (d: number) => onIndex((index + d + photos.length) % photos.length);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  const photo = photos[index];
  return (
    <Dialog label="Gallery" onClose={onClose} bare>
      <div className="flex items-center justify-between px-4 py-2">
        <p className="text-sm text-text-muted" aria-live="polite">
          Photo {index + 1} of {photos.length}
        </p>
        <button type="button" data-autofocus onClick={onClose} aria-label="Close" className="btn-quiet">
          <X size={24} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
      <button type="button" onClick={onClose} aria-label="Close photo" tabIndex={-1} className="min-h-0 flex-1 cursor-default px-4">
        <img src={photo.url} alt={photo.caption || `Photo ${index + 1}`} className="mx-auto h-full w-full object-contain" />
      </button>
      <div className="flex items-center justify-between gap-4 px-4 py-3">
        <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="btn-quiet">
          <ChevronLeft size={28} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <p className="text-center text-sm">{photo.caption}</p>
        <button type="button" onClick={() => step(1)} aria-label="Next photo" className="btn-quiet">
          <ChevronRight size={28} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </Dialog>
  );
};

export const GallerySection: FC<{ photos?: Photo[] } & SectionCopy> = ({ photos = [], ...copy }) => {
  const look = useLook();
  const [open, setOpen] = useState<number | null>(null);
  if (photos.length === 0) return null;

  // Classic: prints in an album. Bold: an edge-to-edge square feed. Luxe: one wide frame, then pairs.
  const list = {
    classic: 'grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 md:gap-x-6',
    bold: 'grid grid-cols-3 gap-1',
    luxe: 'grid grid-cols-2 gap-3 md:gap-4',
  }[look];
  const frame = (i: number) =>
    ({
      classic: 'aspect-[4/3] rounded-sm border border-border bg-surface p-2 shadow-sm',
      bold: 'aspect-square',
      luxe: i === 0 ? 'aspect-video' : 'aspect-[4/3]',
    })[look];

  return (
    <PageSection id="gallery" title="Gallery" subtitle="Moments captured together" wide {...copy}>
      <ul className={list}>
        {photos.map((photo, i) => (
          <li key={i} className={look === 'luxe' && i === 0 ? 'col-span-2' : ''}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`Open photo ${i + 1} of ${photos.length}${photo.caption ? `: ${photo.caption}` : ''}`}
              className={`group block w-full overflow-hidden ${frame(i)}`}
            >
              {isImage(photo.url) ? (
                <img src={photo.url} alt="" loading="lazy" className="h-full w-full object-cover transition-opacity duration-base group-hover:opacity-90" />
              ) : (
                <span className="flex h-full items-center justify-center bg-surface-alt text-text-muted">
                  <Camera size={32} strokeWidth={1.5} aria-hidden="true" />
                </span>
              )}
            </button>
            {photo.caption && <p className="mt-2 text-center text-sm text-text-muted">{photo.caption}</p>}
          </li>
        ))}
      </ul>
      {open !== null && <Lightbox photos={photos} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </PageSection>
  );
};
