// -----------------------------------------------------------------------------
// Scene actions (manifest `scene_actions`). Never fire a scene event as a
// consequence of an action: a scene bound to it would loop.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { publishCurrentPhoto } from './devices/frame.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Show the next photo now.
  async next_photo(gladys, { photos }) {
    logger.info('Scene action next_photo');
    const item = await photos.advance();
    await publishCurrentPhoto(gladys, photos);
    return { filename: item.filename, creation_time: item.creationTime };
  },
};
