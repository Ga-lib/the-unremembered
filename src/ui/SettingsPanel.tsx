import { version } from '../../package.json';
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

interface Props { settings: Settings; onChange: (change: Partial<Settings>) => void; onClose: () => void; onQuit?: () => void }

export function SettingsPanel({ settings, onChange, onClose, onQuit }: Props) {
  return (
    <Sheet title="Settings" onClose={onClose}>
      <Choice legend="Text size" name="textSize" value={settings.textSize} options={[['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']]} onChange={(textSize) => onChange({ textSize })} />
      <Choice legend="Movement" name="motion" value={settings.motion} options={[['full', 'Rain, flicker and drifting pencil'], ['reduced', 'Keep the drawing still']]} onChange={(motion) => onChange({ motion })} />
      <Choice legend="Contrast" name="contrast" value={settings.contrast} options={[['normal', 'Pencil on paper'], ['high', 'Black on white']]} onChange={(contrast) => onChange({ contrast })} />
      <Choice legend="Sound" name="sound" value={settings.sound ? 'on' : 'off'} options={[['on', 'On'], ['off', 'Off']]} onChange={(sound) => onChange({ sound: sound === 'on' })} />
      {onQuit && <p><button type="button" onClick={onQuit}>Save and go to the title</button></p>}
      <p className="small">Version {version}</p>
    </Sheet>
  );
}
