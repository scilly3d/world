// Where in a pixel the depth of the world is taken. The world is drawn with several samples to a pixel, and of their depths the graphics card keeps one,
// which need not lie at the pixel's middle; which one is up to the card. Close to that is nothing, but from 5 km up a pixel is metres wide, and
// between its middle and that sample the line of sight gains or loses metres of height: water 1 m deep looks dry. So this measures it once, by drawing a
// slope and reading its depth back. Returns [x, y] in pixels from the pixel's middle.
import * as THREE from 'three';
import { Pass } from './pass.js';

const N = 8;
export function depthSample(renderer, samples) {
  const from = new THREE.WebGLRenderTarget(N, N, { type: THREE.HalfFloatType, samples, depthTexture: new THREE.DepthTexture(N, N, THREE.UnsignedIntType) }), to = new THREE.WebGLRenderTarget(N, N, { depthBuffer: false });
  const along = new THREE.Vector2(), slope = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, depthFunc: THREE.AlwaysDepth, uniforms: { uAlong: { value: along } },
    vertexShader: 'uniform vec2 uAlong; void main() { gl_Position = vec4(position.xy, 0.8 * dot(position.xy, uAlong), 1.0); }', fragmentShader: 'out vec4 o; void main() { o = vec4(1.0); }',
  }));
  slope.frustumCulled = false;
  // The depth there, less that at the middle, as pixels along the slope; 0.5 stands for none.
  const read = new Pass(`in vec2 vUv; out vec4 o; uniform sampler2D uDepth; uniform vec2 uAlong; void main() { float z = (texelFetch(uDepth, ivec2(gl_FragCoord.xy), 0).r * 2.0 - 1.0) / 0.8; o = vec4(0.5 + 0.5 * ${N}.0 * (z - dot(vUv * 2.0 - 1.0, uAlong))); }`, { uDepth: { value: from.depthTexture }, uAlong: { value: along } });
  const scene = new THREE.Scene().add(slope), eye = new THREE.Camera(), px = new Uint8Array(4), was = renderer.getRenderTarget();
  const one = (x, y) => { along.set(x, y); renderer.setRenderTarget(from); renderer.render(scene, eye); read.render(renderer, to); renderer.readRenderTargetPixels(to, N / 2, N / 2, 1, 1, px); return Math.abs(px[0] - 127.5) < 2 ? 0 : px[0] / 255 - 0.5; };
  const at = [one(1, 0), one(0, 1)];
  renderer.setRenderTarget(was); from.dispose(); from.depthTexture.dispose(); to.dispose(); slope.geometry.dispose(); slope.material.dispose(); read.dispose?.();
  return at;
}
