// Fake Google endpoints for the tests: nothing touches the network.
import { normalizeConfig } from '../src/config.js';

export const config = normalizeConfig({
  client_id: 'id',
  client_secret: 'secret',
  refresh_token: 'refresh',
  shuffle: false,
});

// A valid 1×1 JPEG, padded after its end marker up to the wanted size.
const JPEG = Buffer.from(
  '/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/9oADAMBAAIRAxEAPwCwooor8/P3E//Z',
  'base64',
);

export function fakeFetch({ photos = 3, imageBytes = 1000, tokenStatus = 200 } = {}) {
  const calls = [];
  const impl = async (url, options = {}) => {
    calls.push({ url: String(url), options });
    const json = (body, status = 200) => ({
      ok: status < 400,
      status,
      json: async () => body,
    });
    if (String(url).includes('oauth2.googleapis.com')) {
      return json({ access_token: 'tok', expires_in: 3600 }, tokenStatus);
    }
    if (String(url).includes('photoslibrary.googleapis.com')) {
      return json({
        mediaItems: [
          ...Array.from({ length: photos }, (_, i) => ({
            id: `id-${i}`,
            filename: `IMG_${i}.jpg`,
            mimeType: 'image/jpeg',
            baseUrl: `https://lh3.example/p${i}`,
            mediaMetadata: { creationTime: '2026-01-01T10:00:00Z' },
          })),
          { id: 'vid', filename: 'v.mp4', mimeType: 'video/mp4', baseUrl: 'https://lh3.example/v' },
        ],
      });
    }
    return {
      ok: true,
      status: 200,
      arrayBuffer: async () => {
        const bytes = Buffer.concat([JPEG, Buffer.alloc(Math.max(0, imageBytes - JPEG.length))]);
        return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length);
      },
    };
  };
  impl.calls = calls;
  return impl;
}
