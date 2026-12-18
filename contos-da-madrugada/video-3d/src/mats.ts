// Materiais toon (3 tons) compartilhados.
import * as THREE from "three";

const grad = (() => {
  const d = new Uint8Array([70, 70, 70, 255, 160, 160, 160, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
})();

const cache = new Map<string, THREE.MeshToonMaterial>();
/** material toon com cache por cor (+ textura opcional) */
export const toon = (color: string, map?: THREE.Texture, key?: string) => {
  const k = `${color}|${key ?? (map ? map.uuid : "")}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const m = new THREE.MeshToonMaterial({ color, gradientMap: grad, map: map ?? null });
  cache.set(k, m);
  return m;
};
/** material novo (não compartilhado), para animar cor/emissão */
export const toonOwn = (color: string, map?: THREE.Texture) =>
  new THREE.MeshToonMaterial({ color, gradientMap: grad, map: map ?? null });
