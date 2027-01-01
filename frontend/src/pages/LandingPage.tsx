import { FC, useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { InvitePopup } from '../components/ui/InvitePopup';
import * as api from '../api/services';
import type { Couple, CountdownInfo, LoveStoryEvent, ScheduleEvent, GalleryPhoto, Wish, GiftInfo, MusicTrack, PublicGuest } from '../api/types';
import { getTemplate } from '../templates/registry';
import type { TemplateProps } from '../templates/types';
import { Loading } from '../components/ui/Loading';
import { Notice } from '../components/ui/Notice';

interface LandingPageData {
  couple: Couple | null;
  countdown: CountdownInfo | null;
  loveStory: LoveStoryEvent[];
  schedule: ScheduleEvent[];
  gallery: GalleryPhoto[];
  wishes: Wish[];
  gifts: GiftInfo[];
  music: MusicTrack | null;
}

export const LandingPage: FC<{ guestId?: number }> = ({ guestId }) => {
  const { coupleSlug } = useParams<{ coupleSlug: string }>();
  const [data, setData] = useState<LandingPageData>({
    couple: null,
    countdown: null,
    loveStory: [],
    schedule: [],
    gallery: [],
    wishes: [],
    gifts: [],
    music: null,
  });
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const slug = coupleSlug || '';
    if (!slug) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    const fetchAll = async () => {
      try {
        const [c, cd, ls, sc, g, w, gi, m] = await Promise.all([
          api.getCouple(slug).catch(() => null),
          api.getCountdown(slug).catch(() => null),
          api.getLoveStory(slug).catch(() => []),
          api.getSchedule(slug).catch(() => []),
          api.getGallery(slug).catch(() => []),
          api.getWishes(slug).catch(() => []),
          api.getGift(slug).catch(() => []),
          api.getMusic(slug).catch(() => null),
        ]);
        if (!c) {
          setNotFound(true);
        } else {
          setData({ couple: c, countdown: cd, loveStory: ls, schedule: sc, gallery: g, wishes: w, gifts: gi, music: m });
        }
      } catch (e) {
        console.error('Failed to load data', e);
        setNotFound(true);
      }
      setLoading(false);
    };
    fetchAll();
  }, [coupleSlug]);

  if (loading) {
    return <Loading label="Opening the invitation" full />;
  }

  if (notFound) {
    return (
      <Notice title="Page Not Found">
        The wedding page you're looking for doesn't exist. The link may be incorrect or the invitation may have been removed.
      </Notice>
    );
  }

  // Dynamic template dispatch
  const templateId = data.couple?.template_id || 1;
  const Template = getTemplate(templateId).component;

  return <Template data={{ ...data, guestId }} />;
};

export const InvitePage: FC = () => {
  const { coupleSlug, guestSlug } = useParams<{ coupleSlug: string; guestSlug: string }>();
  const [searchParams] = useSearchParams();
  const queryName = searchParams.get('to');
  const [guest, setGuest] = useState<PublicGuest | null>(null);
  const [showPopup, setShowPopup] = useState(true);

  useEffect(() => {
    if (coupleSlug && guestSlug) {
      api.getGuest(coupleSlug, guestSlug).then(setGuest).catch(() => {});
    }
  }, [coupleSlug, guestSlug]);

  const guestName = guest?.full_name || queryName || 'Beloved Guest';

  const handleOpen = async () => {
    if (coupleSlug && guestSlug) {
      try { await api.markOpened(coupleSlug, guestSlug); } catch {}
    }
    setShowPopup(false);
  };

  if (showPopup && (guestSlug || queryName)) {
    return <InvitePopup guestName={guestName} onOpen={handleOpen} />;
  }

  return <LandingPage guestId={guest?.id} />;
};
