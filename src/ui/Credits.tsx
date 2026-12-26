import { version } from '../../package.json';
import { Sheet } from './Sheet';

export function Credits({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="Credits" onClose={onClose}>
      <div className="credits">
        <p>The Unremembered is a game by Ga-lib.</p>
        <h3>Pictures and sound</h3>
        <p>The pictures were made for this game. The rain, the phone and the pencil are made by your browser as you play, so there are no recordings.</p>
        <h3>Lettering</h3>
        <ul>
          <li>Averia Serif Libre, by Dan Sayers</li>
          <li>Waiting for the Sunrise, by Kimberly Geswein</li>
          <li>VT323, by Peter Hull</li>
        </ul>
        <p>All three are used under the SIL Open Font License 1.1.</p>
        <h3>Software</h3>
        <p>Built with React, by Meta and contributors, under the MIT License.</p>
        <p><a href={`${import.meta.env.BASE_URL}licences.txt`} target="_blank" rel="noreferrer">Read the full licences</a></p>
        <h3>Your privacy</h3>
        <p>There are no accounts, ads or tracking. What you type and what you save stay on this device, unless you share a backup file yourself.</p>
        <p className="small">Version {version}</p>
      </div>
    </Sheet>
  );
}
