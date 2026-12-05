import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent, validateWidgetImage } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SLIDESHOW_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { createPhotos } from '../src/photos.js';
import { normalizeConfig } from '../src/config.js';
import { config, fakeFetch } from './helpers.js';

const widget = WIDGETS[SLIDESHOW_WIDGET];
const request = { settings: {}, language: 'en', units: 'metric' };

test('the slideshow content is valid and its image resolves', async () => {
  const gladys = createFakeGladys();
  const photos = createPhotos(config, { fetchImpl: fakeFetch() });
  const content = await widget.get(gladys, { ...request, config, photos });
  assert.deepEqual(validateWidgetContent(content), []);
  const image = content.components.find((c) => c.type === 'image');
  assert.deepEqual(validateWidgetImage(await photos.widgetImage(image.key)), []);
});

test('the next button advances the photo and changes the image key', async () => {
  const gladys = createFakeGladys();
  const photos = createPhotos(config, { fetchImpl: fakeFetch() });
  const before = (await widget.get(gladys, { ...request, config, photos })).components[0].key;
  const toast = await widget.action(gladys, { actionKey: 'next_photo', config, photos });
  assert.ok(toast.en);
  const after = (await widget.get(gladys, { ...request, config, photos })).components[0].key;
  assert.notEqual(before, after);
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', config, photos }), /Unknown/);
});

test('an unconfigured or failing slideshow still renders valid content', async () => {
  const gladys = createFakeGladys();
  const bare = normalizeConfig();
  const unconfigured = await widget.get(gladys, {
    ...request,
    config: bare,
    photos: createPhotos(bare),
  });
  assert.deepEqual(validateWidgetContent(unconfigured), []);
  const failing = await widget.get(gladys, {
    ...request,
    config,
    photos: createPhotos(config, { fetchImpl: fakeFetch({ tokenStatus: 401 }) }),
  });
  assert.deepEqual(validateWidgetContent(failing), []);
});

test('refreshWidgets nudges the slideshow widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
  assert.equal(gladys.fake.widgetRefreshes.length, 1);
});
