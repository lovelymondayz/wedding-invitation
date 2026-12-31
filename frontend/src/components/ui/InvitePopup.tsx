import { FC, useState } from 'react';
import { Envelope } from '../brand/Envelope';

/** What a guest sees first: the envelope with their name on the card. */
export const InvitePopup: FC<{
  guestName: string;
  onOpen: () => void | Promise<void>;
}> = ({ guestName, onOpen }) => {
  const [opening, setOpening] = useState(false);

  const handleOpen = async () => {
    setOpening(true);
    await onOpen();
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-alt px-4 py-10">
      <Envelope
        className="w-full max-w-lg animate-enter"
        card={
          <>
            <p className="text-text-muted">Wedding Invitation</p>
            <p className="mt-8 text-lg">Dear,</p>
            <h1 className="pressed mt-2 font-display text-headline text-primary">{guestName}</h1>
            <p className="mt-8 text-lg">You are invited to celebrate</p>
            <p className="text-lg">our wedding.</p>
          </>
        }
        pocket={
          <button
            type="button"
            onClick={handleOpen}
            disabled={opening}
            className="inline-flex min-h-touch items-center justify-center rounded-full bg-surface px-8 py-3 text-lg font-semibold text-primary shadow-sm transition-colors duration-fast hover:bg-primary-subtle disabled:opacity-80"
          >
            Open Invitation
          </button>
        }
      />
    </main>
  );
};
