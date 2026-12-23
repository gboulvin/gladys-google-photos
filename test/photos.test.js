import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, isConfigured, DEFAULT_CONFIG } from '../src/config.js';
import { createPhotos, photoKey } from '../src/photos.js';
import { config, fakeFetch } from './helpers.js';

test('normalizeConfig applies defaults, trims and clamps', () => {
  const c = normalizeConfig({ client_id: ' a ', interval_minutes: '0', shuffle: false });
  assert.equal(c.client_id, 'a');
  assert.equal(c.interval_minutes, 1);
  assert.equal(c.shuffle, false);
  assert.equal(normalizeConfig().interval_minutes, DEFAULT_CONFIG.interval_minutes);
  assert.equal(isConfigured(normalizeConfig()), false);
  assert.equal(isConfigured(config), true);
});

test('the slideshow lists images only and loops over them', async () => {
  const fetchImpl = fakeFetch();
  const photos = createPhotos(config, { fetchImpl });
  assert.equal(await photos.check(), 3, 'the video is skipped');
  const names = [];
  for (let i = 0; i < 4; i += 1) names.push((await photos.advance()).filename);
  assert.deepEqual(names, ['IMG_0.jpg', 'IMG_1.jpg', 'IMG_2.jpg', 'IMG_0.jpg']);
  // The access token is fetched once and reused.
  assert.equal(fetchImpl.calls.filter((c) => c.url.includes('oauth2')).length, 1);
});

test('an album id switches to the album search endpoint', async () => {
  const fetchImpl = fakeFetch();
  const photos = createPhotos({ ...config, album_id: 'alb' }, { fetchImpl });
  await photos.check();
  const call = fetchImpl.calls.find((c) => c.url.includes('mediaItems:search'));
  assert.equal(JSON.parse(call.options.body).albumId, 'alb');
});

test('shuffle reorders the photos', async () => {
  const photos = createPhotos(
    { ...config, shuffle: true },
    { fetchImpl: fakeFetch(), random: () => 0 },
  );
  assert.equal((await photos.advance()).filename, 'IMG_1.jpg');
});

test('the camera image fits the 150 KB limit, downscaling when needed', async () => {
  const photos = createPhotos(config, { fetchImpl: fakeFetch({ imageBytes: 1000 }) });
  assert.match(await photos.cameraImage(), /^image\/jpg;base64,/);
  const heavy = createPhotos(config, { fetchImpl: fakeFetch({ imageBytes: 200 * 1024 }) });
  await assert.rejects(heavy.cameraImage(), /too heavy/);
});

test('widget image keys are valid and resolve the photo', async () => {
  const photos = createPhotos(config, { fetchImpl: fakeFetch() });
  const item = await photos.advance();
  const key = photoKey(item);
  assert.match(key, /^[a-z0-9][a-z0-9-]{0,63}$/);
  assert.ok((await photos.widgetImage(key)).length > 0);
  await assert.rejects(photos.widgetImage('photo-unknown'), /Unknown image/);
});

test('bad credentials and missing configuration are reported', async () => {
  await assert.rejects(
    createPhotos(config, { fetchImpl: fakeFetch({ tokenStatus: 401 }) }).check(),
    /refused the credentials/,
  );
  await assert.rejects(createPhotos(normalizeConfig()).check(), /not configured/);
  await assert.rejects(
    createPhotos(config, { fetchImpl: fakeFetch({ photos: 0 }) }).advance(),
    /No photo/,
  );
});

test('every Google request carries a deadline', async () => {
  const fetchImpl = fakeFetch();
  const photos = createPhotos(config, { fetchImpl });
  await photos.check();
  await photos.advance();
  await photos.cameraImage();
  assert.ok(
    fetchImpl.calls.some((c) => !c.url.includes('googleapis.com')),
    'a photo was downloaded',
  );
  for (const call of fetchImpl.calls) {
    assert.ok(call.options.signal instanceof AbortSignal, `${call.url} has no deadline`);
  }
});
