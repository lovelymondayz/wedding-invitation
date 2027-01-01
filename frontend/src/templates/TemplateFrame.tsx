import { FC, useCallback, useEffect, useRef } from 'react';
import { submitRSVP, submitWish } from '../api/services';
import { InvitationMusic } from '../components/ui/InvitationMusic';
import { themeView } from './themeView.ts';
import type { TemplateComponent, TemplateProps } from './types';

interface FrameProps extends TemplateProps {
  /** Folder in public/themes. */
  folder: string;
  /** Class with the colours of everything drawn around the frame (src/themes.css). */
  theme: string;
}

/**
 * Shows a static theme in a frame, so its page-wide CSS and scripts stay away from the app.
 * The theme only draws: it gets the couple's data by message and hands replies back, and they are sent from here.
 */
const TemplateFrame: FC<FrameProps> = ({ data, folder, theme }) => {
  const frame = useRef<HTMLIFrameElement>(null);
  const latest = useRef(data);
  latest.current = data;

  const send = useCallback((message: object) => frame.current?.contentWindow?.postMessage(message, window.location.origin), []);
  const sendData = useCallback(() => send({ type: 'invitation', view: themeView(latest.current, window.location.origin) }), [send]);

  // The theme also asks for the data once it is ready, so it does not matter which of the two is first.
  useEffect(() => {
    sendData();
  }, [data, sendData]);

  useEffect(() => {
    const onMessage = async ({ origin, source, data: message }: MessageEvent) => {
      if (origin !== window.location.origin || source !== frame.current?.contentWindow) return;
      if (message?.type === 'ready') sendData();
      if (message?.type !== 'rsvp' && message?.type !== 'wish') return;

      const { couple, guestId, preview } = latest.current;
      const { name, message: text, status, count } = message;
      let ok = false;
      try {
        if (couple?.slug && !preview) {
          if (message.type === 'wish') {
            await submitWish(couple.slug, { guest_name: String(name), message: String(text) });
          } else {
            await submitRSVP(couple.slug, {
              name: String(name),
              status: status === 'not_attending' ? 'not_attending' : 'attending',
              attendee_count: parseInt(count) || 1,
              message: String(text),
              ...(guestId ? { guest_id: guestId } : {}),
            });
          }
          ok = true;
        }
      } catch {
        // The theme shows the error next to the form.
      }
      send({ type: 'result', id: message.id, ok });
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [send, sendData]);

  const onLoad = () => {
    sendData();
    // Arrow keys and space scroll the invitation right away, without a click into the frame first.
    if (!data.preview && document.activeElement === document.body) frame.current?.contentWindow?.focus();
  };

  return (
    <div className={`${theme} ${data.preview ? 'h-full' : 'fixed inset-0'}`}>
      <InvitationMusic track={data.music} />
      <iframe
        ref={frame}
        src={`/themes/${folder}/index.html`}
        title={`Wedding invitation of ${data.couple?.groom_name || 'Groom'} and ${data.couple?.bride_name || 'Bride'}`}
        allow="clipboard-write"
        onLoad={onLoad}
        className="block h-full w-full border-0 outline-none"
      />
    </div>
  );
};

/** Makes a template out of a folder in public/themes. */
export const staticTheme = (folder: string, theme: string): TemplateComponent => {
  const StaticTheme: TemplateComponent = ({ data }) => <TemplateFrame data={data} folder={folder} theme={theme} />;
  return StaticTheme;
};
