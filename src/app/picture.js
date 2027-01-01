// A picture as a texture, through fetch(), so that on a published page it is kept and a download that breaks off goes on (../store/page.js). THREE's own loader asks with an <img>, which is neither.
import * as THREE from 'three';

export async function picture(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const at = URL.createObjectURL(await r.blob()); try { return await new THREE.TextureLoader().loadAsync(at); } finally { URL.revokeObjectURL(at); }
}
