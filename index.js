// Entry point: wires the SDK to the slideshow (src/). Handlers are registered
// BEFORE connect(). Environment variables are read by the SDK itself.

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig, isConfigured } from './src/config.js';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  findBlueprintByDevice,
} from './src/devices/index.js';
import { createPhotos } from './src/photos.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';
import { t } from './src/i18n.js';

const gladys = new GladysIntegration();

// Current configuration and slideshow (rebuilt by onConfigUpdated).
let config = normalizeConfig();
let photos = createPhotos(config);
let pushCleanups = [];

const context = (extra = {}) => ({ ...extra, config, photos });

gladys.onScanRequest(async () => {
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
});

// Gladys needs a FRESH photo (dashboard camera widget).
gladys.onGetImage(async (device) => {
  const blueprint = findBlueprintByDevice(gladys, device);
  if (!blueprint || typeof blueprint.onGetImage !== 'function') {
    throw new Error(`No camera handler for ${device.external_id}`);
  }
  return blueprint.onGetImage(gladys, context({ device }));
});

// Configuration button: check the credentials against Google.
gladys.onAction('test_connection', async () => {
  if (!isConfigured(config)) {
    return t(
      'Fill in the Google credentials first.',
      "Renseignez d'abord les identifiants Google.",
      'Tragen Sie zuerst die Google-Zugangsdaten ein.',
      'Primero introduzca las credenciales de Google.',
    );
  }
  try {
    const count = await createPhotos(config).check();
    return t(
      `Connected: ${count} photo(s) found.`,
      `Connecté : ${count} photo(s) trouvée(s).`,
      `Verbunden: ${count} Foto(s) gefunden.`,
      `Conectado: ${count} foto(s) encontrada(s).`,
    );
  } catch (err) {
    logger.error('test_connection failed', err.message);
    return t(
      `Connection failed: ${err.message}`,
      `Échec de la connexion : ${err.message}`,
      `Verbindung fehlgeschlagen: ${err.message}`,
      `Error de conexión: ${err.message}`,
    );
  }
});

for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, context({ fields })));
}

for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, context(request)));
  if (typeof widget.action === 'function') {
    gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
      widget.action(gladys, context({ actionKey, params, settings })),
    );
  }
}
// One handler for all the image keys of the widgets.
gladys.onWidgetGetImage((imageKey) => photos.widgetImage(imageKey));

function startSlideshow() {
  stopPushSubscriptions();
  pushCleanups = DEVICE_BLUEPRINTS.filter((bp) => typeof bp.startPush === 'function').map((bp) =>
    bp.startPush(gladys, config, photos),
  );
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  photos = createPhotos(config);
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  startSlideshow();
  refreshWidgets(gladys);
  await gladys.setConnectionStatus(isConfigured(config), notConfiguredMessage());
});

function notConfiguredMessage() {
  return isConfigured(config)
    ? undefined
    : t(
        'Google credentials missing.',
        'Identifiants Google manquants.',
        'Google-Zugangsdaten fehlen.',
        'Faltan las credenciales de Google.',
      );
}

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    photos = createPhotos(config);
    await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
    refreshWidgets(gladys);
    startSlideshow();
    await gladys.setConnectionStatus(isConfigured(config), notConfiguredMessage());
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
    await gladys
      .setConnectionStatus(
        false,
        t(
          'Initialization failed, check the integration logs.',
          "L'initialisation a échoué, consultez les logs de l'intégration.",
          'Die Initialisierung ist fehlgeschlagen, siehe Integrationsprotokoll.',
          'La inicialización falló, consulte los registros de la integración.',
        ),
      )
      .catch(() => {});
  }
});

gladys.on('disconnected', () => {
  stopPushSubscriptions();
});

function stopPushSubscriptions() {
  for (const cleanup of pushCleanups) {
    try {
      cleanup?.();
    } catch (err) {
      logger.error('Push subscription cleanup failed', err);
    }
  }
  pushCleanups = [];
}

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
  stopPushSubscriptions();
});

logger.info('Starting the Google Photos integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
