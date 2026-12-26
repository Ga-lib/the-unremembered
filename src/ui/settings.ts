import { useEffect, useState } from 'react';

export interface Settings {
  textSize: 'small' | 'medium' | 'large';
  motion: 'full' | 'reduced';
  contrast: 'normal' | 'high';
  sound: boolean;
}
const KEY = 'the-unremembered:settings';

function initial(): Settings {
  const defaults: Settings = {
    textSize: 'medium',
    motion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'reduced' : 'full',
    contrast: window.matchMedia?.('(prefers-contrast: more)').matches ? 'high' : 'normal',
    sound: true,
  };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Settings>;
    return {
      textSize: ['small', 'medium', 'large'].includes(saved.textSize ?? '') ? saved.textSize! : defaults.textSize,
      motion: ['full', 'reduced'].includes(saved.motion ?? '') ? saved.motion! : defaults.motion,
      contrast: ['normal', 'high'].includes(saved.contrast ?? '') ? saved.contrast! : defaults.contrast,
      sound: typeof saved.sound === 'boolean' ? saved.sound : defaults.sound,
    };
  } catch {
    return defaults;
  }
}

export function useSettings(): [Settings, (change: Partial<Settings>) => void] {
  const [settings, setSettings] = useState(initial);
  useEffect(() => {
    Object.assign(document.documentElement.dataset, { textSize: settings.textSize, motion: settings.motion, contrast: settings.contrast });
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* Settings then last for this visit only. */ }
  }, [settings]);
  return [settings, (change) => setSettings((now) => ({ ...now, ...change }))];
}
