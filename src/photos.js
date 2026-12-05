// -----------------------------------------------------------------------------
// Slideshow state: the photo list, the current photo and the image cache.
// One instance per configuration (index.js rebuilds it on a config update).
// -----------------------------------------------------------------------------

import { createHash } from 'node:crypto';
import { createGooglePhotosClient, GooglePhotosError } from './googlePhotos.js';
import { isConfigured } from './config.js';

// Sizes: the camera channel accepts 150 KB, a widget image 300 KB.
const CAMERA_SIZES = [
  [640, 360],
  [480, 270],
  [320, 180],
];
const CAMERA_MAX_BYTES = 150 * 1024;
const WIDGET_SIZE = [800, 450];
const WIDGET_MAX_BYTES = 300 * 1024;
// The list is reloaded now and then to follow the library.
const LIST_TTL_MS = 6 * 60 * 60 * 1000;
const CACHE_LIMIT = 4;

/** Image key of a photo (`^[a-z0-9][a-z0-9-]{0,63}$`): changes with the photo. */
export function photoKey(item) {
  return `photo-${createHash('sha1').update(item.id).digest('hex').slice(0, 16)}`;
}

export function createPhotos(config, { fetchImpl, random = Math.random } = {}) {
  const client = createGooglePhotosClient(config, fetchImpl);
  let items = [];
  let loadedAt = 0;
  let index = -1;
  const cache = new Map(); // `${key}:${size}` -> base64

  function shuffle(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  async function load(force = false) {
    if (!isConfigured(config)) {
      throw new GooglePhotosError('The Google credentials are not configured');
    }
    if (!force && items.length > 0 && Date.now() - loadedAt < LIST_TTL_MS) {
      return;
    }
    const list = await client.listPhotos();
    items = config.shuffle ? shuffle(list) : list;
    loadedAt = Date.now();
    index = -1;
  }

  async function encode(item, sizes, maxBytes) {
    const cacheKey = `${photoKey(item)}:${sizes[0][0]}`;
    if (cache.has(cacheKey)) return cache.get(cacheKey);
    for (const [w, h] of sizes) {
      const bytes = await client.downloadPhoto(item, w, h);
      if (bytes.length <= maxBytes) {
        const base64 = bytes.toString('base64');
        cache.set(cacheKey, base64);
        while (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value);
        return base64;
      }
    }
    throw new GooglePhotosError('The photo is too heavy to be sent');
  }

  return {
    /** Check the credentials: resolves the number of photos found. */
    async check() {
      await load(true);
      return items.length;
    },
    count: () => items.length,
    current: () => (index >= 0 ? items[index] : null),
    /** Move to the next photo (the first one after a reload). */
    async advance() {
      await load();
      if (items.length === 0) {
        throw new GooglePhotosError('No photo found');
      }
      index = (index + 1) % items.length;
      return items[index];
    },
    /** The current photo, loading the first one if needed. */
    async ensureCurrent() {
      return this.current() ?? this.advance();
    },
    /** `image/jpg;base64,...` of the current photo, ≤ 150 KB (camera channel). */
    async cameraImage() {
      const item = await this.ensureCurrent();
      return `image/jpg;base64,${await encode(item, CAMERA_SIZES, CAMERA_MAX_BYTES)}`;
    },
    /** Raw base64 of a widget image key (the current photo). */
    async widgetImage(key) {
      const item = items.find((candidate) => photoKey(candidate) === key);
      if (!item) throw new GooglePhotosError('Unknown image');
      return encode(item, [WIDGET_SIZE, ...CAMERA_SIZES], WIDGET_MAX_BYTES);
    },
  };
}
