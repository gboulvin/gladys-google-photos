// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. `DEFAULT_CONFIG` mirrors the manifest defaults (checked by
// test/manifest.test.js); `normalizeConfig` forces the types, since values
// may arrive as strings from a form.
// -----------------------------------------------------------------------------

export const DEFAULT_CONFIG = {
  client_id: '',
  client_secret: '',
  refresh_token: '',
  // Empty = the whole library; otherwise the id of one album.
  album_id: '',
  // Minutes between two photos of the slideshow.
  interval_minutes: 5,
  shuffle: true,
};

export const MIN_INTERVAL_MINUTES = 1;
export const MAX_INTERVAL_MINUTES = 1440;

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const interval = Number(raw.interval_minutes ?? DEFAULT_CONFIG.interval_minutes);
  return {
    client_id: String(raw.client_id ?? '').trim(),
    client_secret: String(raw.client_secret ?? '').trim(),
    refresh_token: String(raw.refresh_token ?? '').trim(),
    album_id: String(raw.album_id ?? '').trim(),
    interval_minutes: Number.isFinite(interval)
      ? Math.min(MAX_INTERVAL_MINUTES, Math.max(MIN_INTERVAL_MINUTES, interval))
      : DEFAULT_CONFIG.interval_minutes,
    // Anything but an explicit false means true.
    shuffle: raw.shuffle !== false && raw.shuffle !== 'false',
  };
}

export function isConfigured(config) {
  return Boolean(config.client_id && config.client_secret && config.refresh_token);
}
