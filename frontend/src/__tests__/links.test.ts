// Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isSpotifyEmbed, mapEmbedUrl, safeLink } from '../utils/links.ts';

test('links that run code are refused', () => {
  for (const bad of ['javascript:alert(1)', ' JavaScript:alert(1)', 'java\nscript:alert(1)', '\u0001javascript:alert(1)', 'data:text/html,x', 'vbscript:x', 'file:///etc/passwd', '', undefined]) {
    assert.equal(safeLink(bad), '', String(bad));
  }
});

test('links of existing couples keep working', () => {
  for (const good of ['https://maps.google.com/?q=Grand+Ballroom+Hotel', 'https://maps.app.goo.gl/abc', 'https://youtu.be/dQw4w9WgXcQ', '/music/song.mp3', 'http://old.example/song.mp3']) {
    assert.equal(safeLink(good), good);
  }
});

test('only Google Maps is framed', () => {
  for (const good of ['https://www.google.com/maps/embed?pb=!1m18!1m12!1m3', 'https://maps.google.com/maps?q=Jakarta&output=embed']) {
    assert.equal(mapEmbedUrl(good), good);
  }
  for (const bad of [
    'javascript:alert(1)//www.google.com/maps/embed',
    'data:text/html,<script>alert(1)</script>/embed',
    'https://evil.example/www.google.com/maps/embed',
    'https://www.google.com@evil.example/maps/embed',
    'https://www.google.com/maps/../url?q=https://evil.example',
    'https://www.google.com/search?q=/embed',
    'http://www.google.com/maps/embed',
    '/maps/embed',
    undefined,
  ]) {
    assert.equal(mapEmbedUrl(bad), '', String(bad));
  }
});

test('only Spotify is framed as Spotify', () => {
  assert.equal(isSpotifyEmbed('https://open.spotify.com/embed/album/1'), true);
  assert.equal(isSpotifyEmbed('https://evil.example/embed/open.spotify.com'), false);
  assert.equal(isSpotifyEmbed('javascript:alert(1)//open.spotify.com/embed/'), false);
});
