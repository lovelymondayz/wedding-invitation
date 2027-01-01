import type { FC } from 'react';
import type { Couple, CountdownInfo, LoveStoryEvent, ScheduleEvent, GalleryPhoto, Wish, GiftInfo, MusicTrack } from '../api/types';

/**
 * Every template receives the same data.
 * Use what you need, ignore what you don't.
 */
export interface TemplateProps {
  data: {
    couple: Couple | null;
    countdown: CountdownInfo | null;
    loveStory: LoveStoryEvent[];
    schedule: ScheduleEvent[];
    gallery: GalleryPhoto[];
    wishes: Wish[];
    gifts: GiftInfo[];
    music: MusicTrack | null;
    /** Set when the page was opened through a guest's personal link. */
    guestId?: number;
    /** Set by the live preview: nothing may be sent, and the page fills its box instead of the screen. */
    preview?: boolean;
  };
}

export type TemplateComponent = FC<TemplateProps>;
