import { version } from '../../package.json';
import { applyUpdate, install, type Offline } from './offline';
import type { Settings } from './settings';
import { Sheet } from './Sheet';

function Choice<K extends string>({ legend, name, value, options, onChange }: { legend: string; name: string; value: K; options: [K, string][]; onChange: (value: K) => void }) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      {options.map(([id, text]) => (
        <label key={id}><input type="radio" name={name} checked={value === id} onChange={() => onChange(id)} /> {text}</label>
      ))}
    </fieldset>
  );
}

const OFFLINE: Record<Offline['status'], string> = {
  off: import.meta.env.DEV ? 'This is the working copy, so it needs its server. The published game works offline.' : 'This browser can’t keep the game for offline play.',
  preparing: 'Storing the game for offline play. Keep this page open for a moment.',
  ready: 'The whole game is stored on this device. It works without a connection.',
  failed: 'The game couldn’t be stored for offline play. Check your connection and free space, then reload.',
};

interface Props { offline: Offline; settings: Settings; onChange: (change: Partial<Settings>) => void; onClose: () => void; onQuit?: () => void }

export function SettingsPanel({ offline, settings, onChange, onClose, onQuit }: Props) {
  return (
    <Sheet title="Settings" onClose={onClose}>
      <Choice legend="Text size" name="textSize" value={settings.textSize} options={[['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']]} onChange={(textSize) => onChange({ textSize })} />
      <Choice legend="Movement" name="motion" value={settings.motion} options={[['full', 'Rain, flicker and drifting pencil'], ['reduced', 'Keep the drawing still']]} onChange={(motion) => onChange({ motion })} />
      <Choice legend="Contrast" name="contrast" value={settings.contrast} options={[['normal', 'Pencil on paper'], ['high', 'Black on white']]} onChange={(contrast) => onChange({ contrast })} />
      <Choice legend="Sound" name="sound" value={settings.sound ? 'on' : 'off'} options={[['on', 'On'], ['off', 'Off']]} onChange={(sound) => onChange({ sound: sound === 'on' })} />
      <section aria-labelledby="device">
        <h3 id="device">On this device</h3>
        <p>{OFFLINE[offline.status]}</p>
        {offline.canInstall && <p><button type="button" onClick={() => void install()}>Install the game</button></p>}
        {offline.canUpdate && <p>A new version is ready. Your saves stay. <button type="button" onClick={applyUpdate}>Update now</button></p>}
      </section>
      {onQuit && <p><button type="button" onClick={onQuit}>Save and go to the title</button></p>}
      <p className="small">Version {version}</p>
    </Sheet>
  );
}
