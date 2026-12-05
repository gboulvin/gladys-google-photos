// -----------------------------------------------------------------------------
// Device: the Google Photos frame, a camera-type device whose image is the
// current photo of the slideshow. Images travel on the SDK's dedicated camera
// channel (`image/jpg;base64,...`, ≤ 150 KB), never through publishState.
//
// Every `interval_minutes` the slideshow moves on: the new photo is pushed to
// the dashboard, the `photo_changed` scene trigger fires and the widget is
// nudged. Gladys can also pull a fresh image (`onGetImage`).
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
} from '@gladysassistant/integration-sdk';
import { isConfigured } from '../config.js';

const DEVICE_TYPE = 'frame';
// One slideshow per integration: a fixed platform id (never a label).
const PLATFORM_DEVICE_ID = 'slideshow';
const FEATURE = { IMAGE: 'image' };

export const PHOTO_CHANGED_TRIGGER = 'photo_changed';

const logger = createLogger({ name: DEVICE_TYPE });

/**
 * Publish the current photo to the camera channel and the dashboard widget.
 * @returns the photo item
 */
export async function publishCurrentPhoto(gladys, photos) {
  const item = await photos.ensureCurrent();
  const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
  await gladys.publishCameraImage(ids.device, await photos.cameraImage());
  gladys.requestWidgetRefresh('slideshow');
  return item;
}

export const frame = {
  key: DEVICE_TYPE,
  sceneTriggers: [PHOTO_CHANGED_TRIGGER],

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  buildDevice(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return {
      name: 'Google Photos',
      external_id: ids.device,
      features: [
        {
          name: 'Photo',
          external_id: ids.feature(FEATURE.IMAGE),
          category: DEVICE_FEATURE_CATEGORIES.CAMERA,
          type: DEVICE_FEATURE_TYPES.CAMERA.IMAGE,
          min: 0,
          max: 0,
          read_only: true,
          has_feedback: false,
          keep_history: false,
        },
      ],
    };
  },

  // PULL: Gladys wants the photo now (dashboard camera widget).
  async onGetImage(gladys, { photos }) {
    return photos.cameraImage();
  },

  // Rotation: advance the slideshow every `interval_minutes`.
  startPush(gladys, config, photos) {
    if (!isConfigured(config)) {
      logger.info('Credentials missing: the slideshow does not start');
      return () => {};
    }
    const rotate = async () => {
      try {
        const item = await photos.advance();
        await publishCurrentPhoto(gladys, photos);
        await gladys.publishSceneEvent(PHOTO_CHANGED_TRIGGER, {
          filename: item.filename,
          creation_time: item.creationTime,
        });
      } catch (e) {
        logger.error('Slideshow rotation failed', e.message);
      }
    };
    rotate();
    const interval = setInterval(rotate, config.interval_minutes * 60_000);
    return () => clearInterval(interval);
  },
};
