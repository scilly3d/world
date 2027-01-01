// Works out the sand's pictures off the main thread (sand.js).
import { sandPictures } from './sand-pictures.js';
self.onmessage = ({ data: n }) => { const p = sandPictures(n); self.postMessage(p, [p.buffer]); };
