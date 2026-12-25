// The page-turning magazine on the homepage. `progress` goes from 0 (closed)
// to 1 (last spread) and is driven by scrolling.
import {
  DoubleSide, DynamicDrawUsage, Group, LinearMipmapLinearFilter, LinearSRGBColorSpace, Mesh, NoColorSpace,
  PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Texture, Vector3, WebGLRenderer,
} from "three";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);

const LEAVES = 6;
const BENDS = 28;
const H = 1.414;
export const SPREADS = LEAVES - 1;

const pageVertex = `varying vec2 u;varying vec3 n,p;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
// Two-sided paper with a soft gloss, darker near the spine.
const pageFragment = `precision highp float;uniform sampler2D f,b;uniform float open;varying vec2 u;varying vec3 n,p;
void main(){bool F=gl_FrontFacing;vec3 c=F?texture2D(f,u).rgb:texture2D(b,vec2(1.-u.x,u.y)).rgb;vec3 N=normalize(F?n:-n);
vec3 L=normalize(vec3(-.35,.55,1.)),V=normalize(cameraPosition-p);float d=max(dot(N,L),0.);
float s=pow(max(dot(N,normalize(L+V)),0.),90.)*.22+pow(max(dot(N,normalize(vec3(.8,.2,.7)+V)),0.),24.)*.10;
float g=mix(1.,.72+.28*smoothstep(0.,.13,u.x),open);float e=mix(.86+.14*smoothstep(0.,.02,u.x),1.,open);
gl_FragColor=vec4(min(c*(.74+.29*d)*g*e+s,1.),1.);}`;
const shadowVertex = `varying vec2 q;uniform vec3 sz;void main(){q=(uv-.5)*sz.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const shadowFragment = `precision highp float;varying vec2 q;uniform vec3 sz;uniform float a;void main(){vec2 d=abs(q)-(sz.xy*.5-vec2(.42));float r=length(max(d,0.));gl_FragColor=vec4(0.,0.,0.,a*pow(1.-clamp(r/.42,0.,1.),2.));}`;

export function createMagazine({ canvas, pin, slot, cover, calm }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = LinearSRGBColorSpace;
  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 0.5, 30);
  const book = new Group();
  const distance = 9;
  const viewHeight = 2 * distance * Math.tan((13 * Math.PI) / 180);
  camera.position.z = distance;
  scene.add(book);
  const sharp = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const paper = (img) => {
    const t = new Texture(img);
    t.colorSpace = NoColorSpace;
    t.anisotropy = sharp;
    t.minFilter = LinearMipmapLinearFilter;
    t.needsUpdate = true;
    return t;
  };
  const blank = () => {
    const c = document.createElement("canvas");
    c.width = c.height = 4;
    const x = c.getContext("2d");
    x.fillStyle = "#fff";
    x.fillRect(0, 0, 4, 4);
    return paper(c);
  };

  const leaves = Array.from({ length: LEAVES }, () => {
    const geometry = new PlaneGeometry(1, H, BENDS, 1);
    geometry.translate(0.5, 0, 0);
    geometry.attributes.position.usage = DynamicDrawUsage;
    const material = new ShaderMaterial({
      vertexShader: pageVertex, fragmentShader: pageFragment, side: DoubleSide,
      uniforms: { f: { value: blank() }, b: { value: blank() }, open: { value: 0 } },
    });
    const leaf = new Mesh(geometry, material);
    leaf.frustumCulled = false;
    book.add(leaf);
    return leaf;
  });
  const shadow = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({
    transparent: true, depthWrite: false, vertexShader: shadowVertex, fragmentShader: shadowFragment,
    uniforms: { sz: { value: new Vector3(1, 1, 0) }, a: { value: 0.36 } },
  }));
  shadow.renderOrder = -1;
  scene.add(shadow);

  const setFace = (i, side, texture) => {
    const u = leaves[i].material.uniforms[side];
    if (u.value !== texture) u.value.dispose();
    u.value = texture;
  };
  const coverTexture = paper(cover);
  setFace(0, "f", coverTexture);

  function bend(i, t, open) {
    const P = leaves[i].geometry.attributes.position;
    const N = leaves[i].geometry.attributes.normal;
    const s = Math.sin(Math.PI * t);
    let x = 0;
    let z = mix(-i * 0.0042, -(LEAVES - 1 - i) * 0.0042, t);
    for (let j = 0; j <= BENDS; j++) {
      const u = j / BENDS;
      const a = clamp(Math.PI * t + 1.25 * s * (0.38 - u), 0, Math.PI);
      if (j) { x += Math.cos(a) / BENDS; z += Math.sin(a) / BENDS; }
      const lift = open * 0.26 * u * (1 - u) ** 3 * (1 - s);
      const slope = open * 0.26 * (1 - u) ** 2 * (1 - 4 * u) * (1 - s);
      const side = t > 0.5 ? -1 : 1;
      for (const r of [0, 1]) {
        const q = r * (BENDS + 1) + j;
        P.setXYZ(q, x, r ? -H / 2 : H / 2, z + lift);
        N.setXYZ(q, -Math.sin(a) - slope * side * Math.abs(Math.cos(a)), 0, Math.cos(a));
      }
    }
    P.needsUpdate = N.needsUpdate = true;
    leaves[i].material.uniforms.open.value = open;
  }

  let W = 1;
  let Hh = 1;
  let rect = { x: 0, y: 0, w: 1, h: 1 };
  let yaw = calm ? -0.3 : -3.3;
  let pitch = 0.06;
  let toYaw = -0.3;
  let toPitch = 0.06;
  let spin = 0;
  let at = -1;
  let last = 0;
  const middle = new Vector3();

  return {
    size() {
      W = pin.clientWidth;
      Hh = pin.clientHeight;
      renderer.setSize(W, Hh, false);
      camera.aspect = W / Hh;
      camera.updateProjectionMatrix();
      const a = slot.getBoundingClientRect();
      const b = pin.getBoundingClientRect();
      rect = { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, w: a.width, h: a.height };
    },
    coverChanged() { coverTexture.needsUpdate = true; },
    setPages(pages) { pages.forEach((img, k) => setFace((k + 1) >> 1, (k + 1) % 2 ? "b" : "f", paper(img))); },
    spin() { if (!calm) spin = Math.PI * 2; },
    drag(dx, dy) { toYaw = clamp(toYaw + dx * 0.008, -1.1, 1.1); toPitch = clamp(toPitch + dy * 0.004, -0.35, 0.35); },
    rest() { toYaw = -0.3; toPitch = 0.06; },
    dispose() {
      leaves.forEach((l) => { l.geometry.dispose(); l.material.uniforms.f.value.dispose(); l.material.uniforms.b.value.dispose(); l.material.dispose(); });
      shadow.geometry.dispose();
      shadow.material.dispose();
      renderer.dispose();
    },
    frame(time, progress) {
      const dt = Math.min(0.05, (time - last) / 1000 || 0.016);
      last = time;
      const goal = progress * SPREADS;
      at = at < 0 ? goal : mix(at, goal, 1 - Math.exp(-dt * 11));
      const wide = W >= 900;
      const open = ease(clamp(at / 0.45));
      const spread = Math.min(SPREADS - 1, Math.floor(at));
      const part = at - spread;
      leaves.forEach((_, i) => bend(i, i === LEAVES - 1 ? 0 : ease(clamp((at - i) / 0.5)), open));

      spin = mix(spin, 0, 1 - Math.exp(-dt * 4.2));
      const idle = calm ? 0 : Math.sin(time / 1500) * 0.1;
      yaw = mix(yaw, toYaw + idle, 1 - Math.exp(-dt * (yaw < -1.5 ? 3 : 7)));
      pitch = mix(pitch, toPitch, 1 - Math.exp(-dt * 7));
      const unit = viewHeight / Hh;
      const closed = 1 - open;
      const small = (Math.min(rect.h * 0.97, rect.w * 0.9 * H) * unit) / H;
      const bigHeight = wide ? Math.min(Hh * 0.76, ((W * 0.62) / 2) * H) : Math.min(Hh * 0.62, W * 0.86 * H);
      const scale = mix(small, (bigHeight * unit) / H, open);

      // On a phone one page fills the screen, so the view moves from the left page to the right.
      let look;
      if (wide) look = mix(0.5, 0, open);
      else if (at < 0.5) look = mix(0.5, -0.5, ease(clamp(at / 0.5)));
      else if (at >= SPREADS - 0.01) look = 0.5;
      else if (spread > 0 && part < 0.5) look = mix(0.5, -0.5, ease(part / 0.5));
      else look = mix(-0.5, 0.5, ease(clamp((part - 0.56) / 0.36)));

      const cx = mix(rect.x, wide ? W * 0.645 : W / 2, open);
      const cy = mix(rect.y, wide ? Hh * 0.52 : 60 + bigHeight / 2 + Hh * 0.015, open);
      book.scale.setScalar(scale);
      book.rotation.set(pitch * closed + (wide ? -0.16 * open : 0), (yaw + spin) * closed, 0, "XYZ");
      middle.set(look * scale, 0, 0).applyEuler(book.rotation);
      book.position.set((cx - W / 2) * unit - middle.x, -(cy - Hh / 2) * unit - middle.y, -middle.z);

      const left = Math.min(0, Math.cos(Math.PI * ease(clamp(at / 0.5))));
      const face = Math.abs(Math.cos((yaw + spin) * closed));
      const sx = (1 - left) * mix(Math.max(face, 0.12), 1, open) + 0.5;
      const sy = H + 0.42;
      shadow.position.set((cx - W / 2) * unit + ((1 + left) / 2 - look) * scale * mix(face, 1, open), -(cy - Hh / 2) * unit - 0.11 * scale, -0.55 * scale);
      shadow.scale.set(sx * scale, sy * scale, 1);
      shadow.material.uniforms.sz.value.set(sx, sy, 0);
      renderer.render(scene, camera);
    },
  };
}
