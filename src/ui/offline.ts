import { useSyncExternalStore } from 'react';

interface InstallPrompt extends Event { prompt: () => Promise<unknown> }
export interface Offline { status: 'off' | 'preparing' | 'ready' | 'failed'; canUpdate: boolean; canInstall: boolean }

let now: Offline = { status: 'off', canUpdate: false, canInstall: false };
const listeners = new Set<() => void>();
const set = (change: Partial<Offline>) => { now = { ...now, ...change }; listeners.forEach((tell) => tell()); };

let registration: ServiceWorkerRegistration | null = null;
let installPrompt: InstallPrompt | null = null;

function watch(worker: ServiceWorker | null) {
  worker?.addEventListener('statechange', () => {
    if (worker.state === 'installed' && registration?.active) set({ canUpdate: true });
    if (worker.state === 'activated') set({ status: 'ready', canUpdate: false });
    if (worker.state === 'redundant' && !registration?.active) set({ status: 'failed' });
  });
}

/** Stores the game for offline play. Only the built game does this, so that work in progress is never served from a cache. */
export async function prepareOffline(): Promise<void> {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event as InstallPrompt;
    set({ canInstall: true });
  });
  window.addEventListener('appinstalled', () => { installPrompt = null; set({ canInstall: false }); });
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;

  // The first visit gains a worker without needing a reload. After that, a new worker means a new version:
  // every open window reloads, so an old window never writes over a save made by a newer one.
  let controlled = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (controlled) location.reload();
    controlled = true;
  });
  set({ status: 'preparing' });
  try {
    registration = await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { updateViaCache: 'none' });
    if (registration.active) set({ status: 'ready', canUpdate: !!registration.waiting });
    watch(registration.installing);
    registration.addEventListener('updatefound', () => watch(registration!.installing));
  } catch {
    // Without a connection the check for a new version fails, but a stored game still works.
    set({ status: navigator.serviceWorker.controller ? 'ready' : 'failed' });
  }
}

export const applyUpdate = () => registration?.waiting?.postMessage('update');

export async function install(): Promise<void> {
  const prompt = installPrompt;
  installPrompt = null; // A browser lets each prompt be shown once.
  set({ canInstall: false });
  await prompt?.prompt();
}

export const useOffline = () => useSyncExternalStore((tell) => { listeners.add(tell); return () => listeners.delete(tell); }, () => now);
