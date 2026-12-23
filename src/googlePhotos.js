// -----------------------------------------------------------------------------
// Minimal Google Photos client (cloud): OAuth2 refresh-token flow, media item
// listing, image download. `fetchImpl` is injected so tests never touch the
// network. Tokens and secrets are never logged.
// -----------------------------------------------------------------------------

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const API_URL = 'https://photoslibrary.googleapis.com/v1';
const PAGE_SIZE = 100;
// Two pages are plenty for a slideshow, and bound the memory used.
const MAX_PAGES = 2;
// Renew the access token a bit before it expires.
const EXPIRY_MARGIN_MS = 60_000;
// `fetch` alone waits up to 5 minutes for a silent server: give every request
// a deadline.
const REQUEST_TIMEOUT_MS = 15_000;
// A photo is a larger body than an API answer: leave its download more time.
const DOWNLOAD_TIMEOUT_MS = 30_000;

export class GooglePhotosError extends Error {}

export function createGooglePhotosClient(config, fetchImpl = globalThis.fetch) {
  let accessToken = null;
  let expiresAt = 0;

  async function getAccessToken() {
    if (accessToken && Date.now() < expiresAt - EXPIRY_MARGIN_MS) {
      return accessToken;
    }
    const response = await fetchImpl(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: config.client_id,
        client_secret: config.client_secret,
        refresh_token: config.refresh_token,
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new GooglePhotosError(`Google refused the credentials (HTTP ${response.status})`);
    }
    const body = await response.json();
    accessToken = body.access_token;
    expiresAt = Date.now() + Number(body.expires_in ?? 3600) * 1000;
    return accessToken;
  }

  async function api(path, options = {}) {
    const token = await getAccessToken();
    const response = await fetchImpl(`${API_URL}${path}`, {
      ...options,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new GooglePhotosError(`Google Photos API error (HTTP ${response.status})`);
    }
    return response.json();
  }

  return {
    /** List the photos (images only) of the album, or of the whole library. */
    async listPhotos() {
      const items = [];
      let pageToken;
      for (let page = 0; page < MAX_PAGES; page += 1) {
        let body;
        if (config.album_id) {
          body = await api('/mediaItems:search', {
            method: 'POST',
            body: JSON.stringify({
              albumId: config.album_id,
              pageSize: PAGE_SIZE,
              ...(pageToken ? { pageToken } : {}),
            }),
          });
        } else {
          const query = new URLSearchParams({ pageSize: String(PAGE_SIZE) });
          if (pageToken) query.set('pageToken', pageToken);
          body = await api(`/mediaItems?${query}`);
        }
        for (const item of body.mediaItems ?? []) {
          if (String(item.mimeType ?? '').startsWith('image/') && item.baseUrl) {
            items.push({
              id: item.id,
              filename: item.filename ?? '',
              baseUrl: item.baseUrl,
              creationTime: item.mediaMetadata?.creationTime ?? '',
            });
          }
        }
        pageToken = body.nextPageToken;
        if (!pageToken) break;
      }
      return items;
    },

    /** Download a photo resized to fit width × height; resolves a Buffer. */
    async downloadPhoto(item, width, height) {
      // baseUrl links are short-lived and need no Authorization header.
      const response = await fetchImpl(`${item.baseUrl}=w${width}-h${height}`, {
        signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
      });
      if (!response.ok) {
        throw new GooglePhotosError(`Photo download failed (HTTP ${response.status})`);
      }
      return Buffer.from(await response.arrayBuffer());
    },
  };
}
