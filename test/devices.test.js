import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import { frame, PHOTO_CHANGED_TRIGGER } from '../src/devices/frame.js';
import { createPhotos } from '../src/photos.js';
import { normalizeConfig } from '../src/config.js';
import { config, fakeFetch } from './helpers.js';

const flush = () => new Promise((resolve) => setImmediate(resolve));

test('every feature carries name, min, max, read_only and has_feedback', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys, config)) {
    assert.ok(device.external_id);
    for (const f of device.features) {
      assert.ok(f.name);
      assert.ok(Number.isFinite(f.min) && Number.isFinite(f.max) && f.min <= f.max);
      assert.equal(typeof f.read_only, 'boolean');
      assert.equal(typeof f.has_feedback, 'boolean');
    }
  }
});

test('the device is found back from its external id', () => {
  const gladys = createFakeGladys();
  const [device] = buildDiscoveredDevices(gladys, config);
  assert.equal(findBlueprintByDevice(gladys, device), DEVICE_BLUEPRINTS[0]);
});

test('the rotation pushes the photo, fires photo_changed and nudges the widget', async (t) => {
  t.mock.timers.enable({ apis: ['setInterval'] });
  const gladys = createFakeGladys();
  const photos = createPhotos(config, { fetchImpl: fakeFetch() });
  const stop = frame.startPush(gladys, config, photos);
  try {
    await flush();
    await flush();
    t.mock.timers.tick(config.interval_minutes * 60_000);
    await flush();
    await flush();
    assert.ok(gladys.fake.sceneEvents.length >= 1);
    assert.equal(gladys.fake.sceneEvents[0].key, PHOTO_CHANGED_TRIGGER);
    assert.ok(gladys.fake.cameraImages.length >= 1);
    assert.ok(gladys.fake.widgetRefreshes.length >= 1);
  } finally {
    stop();
  }
});

test('without credentials the rotation does not start', () => {
  const gladys = createFakeGladys();
  const stop = frame.startPush(gladys, normalizeConfig(), createPhotos(normalizeConfig()));
  stop();
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('onGetImage resolves the current photo', async () => {
  const gladys = createFakeGladys();
  const photos = createPhotos(config, { fetchImpl: fakeFetch() });
  assert.match(await frame.onGetImage(gladys, { photos }), /^image\/jpg;base64,/);
});
