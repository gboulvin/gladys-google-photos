// -----------------------------------------------------------------------------
// Device registry. Each blueprint exposes: key, deviceExternalId(gladys),
// buildDevice(gladys, config) (every feature carries name, min, max,
// read_only and has_feedback), and optionally onGetImage, startPush and
// sceneTriggers (keys of the manifest `scene_triggers` it fires).
// -----------------------------------------------------------------------------

import { frame } from './frame.js';

export const DEVICE_BLUEPRINTS = [frame];

// Every scene trigger key the devices fire: each must be declared in the
// manifest `scene_triggers`, or the core answers 404 (see the tests).
export const SCENE_TRIGGER_KEYS = DEVICE_BLUEPRINTS.flatMap((bp) => bp.sceneTriggers ?? []);

export function buildDiscoveredDevices(gladys, config) {
  return DEVICE_BLUEPRINTS.map((bp) => bp.buildDevice(gladys, config));
}

/** Find the blueprint that owns a device, from its external_id. */
export function findBlueprintByDevice(gladys, device) {
  return DEVICE_BLUEPRINTS.find((bp) => bp.deviceExternalId(gladys) === device.external_id);
}
