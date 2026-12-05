// -----------------------------------------------------------------------------
// Dashboard widget: the Google Photos slideshow (SDK declarative content).
// The image is served by the integration (`onWidgetGetImage`): the browser
// never loads a Google URL. The image key changes with the photo, because the
// core caches an image one hour by key.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { isConfigured } from './config.js';
import { publishCurrentPhoto } from './devices/frame.js';
import { photoKey } from './photos.js';
import { t } from './i18n.js';

const logger = createLogger({ name: 'widgets' });

export const SLIDESHOW_WIDGET = 'slideshow';
const ACTIONS = { NEXT: 'next_photo' };

const NEXT_BUTTON = {
  type: 'button',
  label: t('Next photo', 'Photo suivante', 'Nächstes Foto', 'Foto siguiente'),
  icon: 'skip-forward',
  style: 'secondary',
  action: { key: ACTIONS.NEXT },
};

export const WIDGETS = {
  [SLIDESHOW_WIDGET]: {
    async get(gladys, { config, photos }) {
      logger.debug('onWidgetGet <- slideshow');
      if (!isConfigured(config)) {
        return {
          ttl_seconds: 300,
          components: [
            {
              type: 'status',
              items: [
                {
                  label: t('Google Photos', 'Google Photos', 'Google Photos', 'Google Photos'),
                  value: t(
                    'Not configured',
                    'Non configuré',
                    'Nicht konfiguriert',
                    'Sin configurar',
                  ),
                  icon: 'alert-circle',
                  color: WIDGET_COLORS.WARNING,
                },
              ],
            },
          ],
        };
      }
      try {
        const item = await photos.ensureCurrent();
        return {
          // The slideshow moves on its own: re-pull at the rotation pace, and
          // the rotation nudges the widget anyway.
          ttl_seconds: Math.max(60, config.interval_minutes * 60),
          components: [
            {
              type: 'image',
              key: photoKey(item),
              alt: item.filename || 'Google Photos',
              fit: 'contain',
            },
            ...(item.filename
              ? [{ type: 'text', variant: 'caption', text: item.filename.slice(0, 80) }]
              : []),
            NEXT_BUTTON,
          ],
        };
      } catch (e) {
        logger.error('Widget content failed', e.message);
        return {
          ttl_seconds: 60,
          components: [
            {
              type: 'status',
              items: [
                {
                  label: t('Google Photos', 'Google Photos', 'Google Photos', 'Google Photos'),
                  value: t('Unavailable', 'Indisponible', 'Nicht verfügbar', 'No disponible'),
                  icon: 'cloud-off',
                  color: WIDGET_COLORS.DANGER,
                },
              ],
            },
            NEXT_BUTTON,
          ],
        };
      }
    },

    async action(gladys, { actionKey, photos }) {
      logger.info(`onWidgetAction <- slideshow.${actionKey}`);
      if (actionKey === ACTIONS.NEXT) {
        await photos.advance();
        await publishCurrentPhoto(gladys, photos);
        return t('Next photo', 'Photo suivante', 'Nächstes Foto', 'Foto siguiente');
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
