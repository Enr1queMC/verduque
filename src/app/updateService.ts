import { Capacitor, registerPlugin } from '@capacitor/core';
import { HOSTING_URL } from '../shared/firebase';
import { VersionInfo } from '../shared/types';
import { APP_VERSION_CODE } from '../shared/version';

export interface AppUpdaterPlugin {
  canInstallPackages(): Promise<{ allowed: boolean }>;
  openInstallPermissionSettings(): Promise<void>;
  downloadAndInstall(options: { url: string; fileName?: string }): Promise<void>;
  addListener(
    eventName: 'downloadProgress',
    listenerFunc: (data: { progress: number; downloadedBytes: number; totalBytes: number }) => void
  ): Promise<{ remove: () => Promise<void> }>;
}

export const AppUpdater = registerPlugin<AppUpdaterPlugin>('AppUpdater');

const POSTPONE_KEY = 'verduque_update_postpone_until';

export function isUpdatePostponed(): boolean {
  try {
    const raw = localStorage.getItem(POSTPONE_KEY);
    if (!raw) return false;
    const until = Number(raw);
    return Number.isFinite(until) && Date.now() < until;
  } catch {
    return false;
  }
}

export function postponeUpdateUntilTomorrow(): void {
  try {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(8, 0, 0, 0);
    localStorage.setItem(POSTPONE_KEY, String(tomorrow.getTime()));
  } catch {
    // Ignorar error de almacenamiento
  }
}

export async function checkForAppUpdate(
  ignorePostpone = false
): Promise<VersionInfo | null> {
  if (!HOSTING_URL) return null;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const res = await fetch(`${HOSTING_URL}/version.json?t=${Date.now()}`, {
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) return null;
    const data = (await res.json()) as VersionInfo;

    if (!data || typeof data.versionCode !== 'number') return null;
    if (data.versionCode <= APP_VERSION_CODE) return null;

    if (!data.obligatoria && !ignorePostpone && isUpdatePostponed()) {
      return null;
    }

    return data;
  } catch {
    // Sin internet o error de red: no mostrar error ni trabar la app
    return null;
  }
}

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}
