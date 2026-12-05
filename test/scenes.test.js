import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { createPhotos } from '../src/photos.js';
import { config, fakeFetch } from './helpers.js';

test('next_photo moves the slideshow, returns the outputs and fires no event', async () => {
  const gladys = createFakeGladys();
  const photos = createPhotos(config, { fetchImpl: fakeFetch() });
  const out = await SCENE_ACTIONS.next_photo(gladys, { fields: {}, config, photos });
  assert.equal(out.filename, 'IMG_0.jpg');
  assert.equal(out.creation_time, '2026-01-01T10:00:00Z');
  assert.equal(gladys.fake.cameraImages.length, 1);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'an action never fires a trigger');
});
