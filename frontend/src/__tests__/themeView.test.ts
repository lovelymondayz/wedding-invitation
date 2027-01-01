// Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { themeView } from '../templates/themeView.ts';
import type { TemplateProps } from '../templates/types.ts';

const ORIGIN = 'https://wedding.example';
const view = (couple: object, rest: object = {}) =>
  themeView({ couple, countdown: null, loveStory: [], schedule: [], gallery: [], wishes: [], gifts: [], music: null, ...rest } as unknown as TemplateProps['data'], ORIGIN);

test('a couple with only names gets no empty sections', () => {
  const v = view({ groom_name: 'Budi', bride_name: 'Ani' });
  assert.equal(v.names, 'Budi & Ani');
  assert.deepEqual([v.hasDetails, v.hasPlace, v.hasMusic, v.countdownTo, v.dateLong, v.mapUrl], [false, false, false, null, '', '']);
  assert.deepEqual([v.times, v.story, v.gifts, v.gallery, v.wishes], [[], [], [], [], []]);
});

test('links that run code never reach a theme', () => {
  const bad = 'javascript:alert(1)';
  const v = view(
    { groom_name: 'A', bride_name: 'B', maps_url: bad, maps_embed_url: bad },
    { gallery: [{ url: bad }, { url: 'data:text/html,x' }, { url: '/uploads/a.jpg', caption: '' }], gifts: [{ qris_image_url: bad }], music: { url: bad } }
  );
  assert.deepEqual([v.mapUrl, v.mapEmbed, v.hasMusic, v.gifts], ['', '', false, []]);
  assert.deepEqual(v.gallery, [{ url: `${ORIGIN}/uploads/a.jpg`, caption: '', alt: 'Photo 1' }]);
});

test('the schedule wins over a fixed time at the same hour', () => {
  const v = view({ groom_name: 'A', bride_name: 'B', wedding_time: '10:00:00', ceremony_time: '10:00:00', reception_time: '13:00:00' }, { schedule: [{ title: 'Ceremony at the lake', event_time: '10:00:00', description: '' }] });
  assert.deepEqual(v.times.map((t) => `${t.time} ${t.label}`), ['10:00 Ceremony at the lake', '13:00 Reception']);
});

test('the countdown stops after the day', () => {
  assert.equal(view({ groom_name: 'A', bride_name: 'B', wedding_date: '2001-02-03' }).countdownTo, null);
  assert.equal(view({ groom_name: 'A', bride_name: 'B', wedding_date: '2999-02-03', wedding_time: '09:30:00' }).countdownTo, new Date('2999-02-03T09:30').getTime());
});

test('one gift can hold a bank account and a wallet', () => {
  const v = view({ groom_name: 'A', bride_name: 'B' }, { gifts: [{ bank_name: 'Bank', account_number: '1', account_name: 'A', ewallet_provider: 'Wallet', ewallet_number: '2' }] });
  assert.deepEqual(v.gifts.map((g) => [g.bank, g.number, g.copyLabel]), [['Bank', '1', 'Copy number, Bank'], ['Wallet', '2', 'Copy number, Wallet']]);
});
