import type { BuiltDevice, DeviceId } from '../types/teardown';

async function resolveDevice(
  id: DeviceId,
  isSoftwareGl: boolean,
  maxAnisotropy: number
): Promise<BuiltDevice> {
  switch (id) {
    case 'smartphone': {
      const { buildSmartphone } = await import('./devices/buildSmartphone');
      return buildSmartphone(isSoftwareGl, maxAnisotropy);
    }
    case 'laptop': {
      const { buildLaptop } = await import('./devices/buildLaptop');
      return buildLaptop(isSoftwareGl, maxAnisotropy);
    }
    case 'tablet': {
      const { buildTablet } = await import('./devices/buildTablet');
      return buildTablet(isSoftwareGl, maxAnisotropy);
    }
    case 'desktop': {
      const { buildDesktopPc } = await import('./devices/buildDesktopPc');
      return buildDesktopPc(isSoftwareGl, maxAnisotropy);
    }
    case 'smartwatch': {
      const { buildSmartwatch } = await import('./devices/buildSmartwatch');
      return buildSmartwatch(isSoftwareGl, maxAnisotropy);
    }
    case 'camera': {
      const { buildCamera } = await import('./devices/buildCamera');
      return buildCamera(isSoftwareGl, maxAnisotropy);
    }
    case 'earbuds': {
      const { buildEarbuds } = await import('./devices/buildEarbuds');
      return buildEarbuds(isSoftwareGl, maxAnisotropy);
    }
    case 'controller': {
      const { buildController } = await import('./devices/buildController');
      return buildController(isSoftwareGl, maxAnisotropy);
    }
    case 'router': {
      const { buildRouter } = await import('./devices/buildRouter');
      return buildRouter(isSoftwareGl, maxAnisotropy);
    }
    case 'printer3d': {
      const { buildPrinter3d } = await import('./devices/buildPrinter3d');
      return buildPrinter3d(isSoftwareGl, maxAnisotropy);
    }
    case 'keyboard': {
      const { buildKeyboard } = await import('./devices/buildKeyboard');
      return buildKeyboard(isSoftwareGl, maxAnisotropy);
    }
    case 'speaker': {
      const { buildSpeaker } = await import('./devices/buildSpeaker');
      return buildSpeaker(isSoftwareGl, maxAnisotropy);
    }
    case 'watch': {
      const { buildWatch } = await import('./devices/buildWatch');
      return buildWatch(isSoftwareGl, maxAnisotropy);
    }
    case 'drone': {
      const { buildDrone } = await import('./devices/buildDrone');
      return buildDrone(isSoftwareGl, maxAnisotropy);
    }
    case 'gpu': {
      const { buildGpu } = await import('./devices/buildGpu');
      return buildGpu(isSoftwareGl, maxAnisotropy);
    }
  }
}

/**
 * Dynamically imports and constructs a single 3D device assembly on demand.
 * Guarantees every BuiltPart group is attached under `device.root`.
 */
export async function loadBuiltDevice(
  id: DeviceId,
  isSoftwareGl: boolean,
  maxAnisotropy: number
): Promise<BuiltDevice> {
  const device = await resolveDevice(id, isSoftwareGl, maxAnisotropy);
  for (const part of device.parts) {
    if (part.group.parent !== device.root) {
      device.root.add(part.group);
    }
  }
  return device;
}
