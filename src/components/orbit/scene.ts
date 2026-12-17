import * as THREE from "three";

import { HERO, PHASE, SEGMENT, planets } from "./config";
import { glowTexture, planetTexture, random } from "./textures";

const FOV = 45;
const RADII = [1.7, 1.6, 1.8, 1.9, 2.1, 1.6];
const UP = new THREE.Vector3(0, 1, 0);

export type ScreenPoint = { x: number; y: number; visible: boolean };
export type Frame = {
  labels: ScreenPoint[];
  sun: ScreenPoint;
  /** 0 in the overview, 1 when locked on a planet. */
  focus: number;
};

const ease = (t: number) => t * t * (3 - 2 * t);
const clamp = (t: number) => Math.min(1, Math.max(0, t));

/** Which two stops the camera is between, and how far. -1 is the overview. */
function route(progress: number) {
  const stops = planets.length;
  let from = -1;
  let start = HERO;
  for (let i = 0; i <= stops; i++) {
    const last = i === stops;
    const arrive = last ? 1 : HERO + SEGMENT * (i + PHASE.arrive);
    const to = last ? -1 : i;
    if (progress < arrive) {
      return { from, to, t: ease(clamp((progress - start) / (arrive - start))) };
    }
    from = to;
    start = HERO + SEGMENT * (i + PHASE.leave);
    if (!last && progress < start) return { from, to, t: 1 };
  }
  return { from: -1, to: -1, t: 1 };
}

export function createScene(container: HTMLElement, still: boolean) {
  const mobile = window.matchMedia("(max-width: 767px)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor("#060913");
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 600);
  const glow = glowTexture();

  const sprite = (color: string, size: number, opacity: number) => {
    const material = new THREE.SpriteMaterial({
      map: glow,
      color,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Sprite(material);
    mesh.scale.setScalar(size);
    return mesh;
  };

  // Sun, lights and floor
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(2.6, 32, 24), new THREE.MeshBasicMaterial({ color: "#bfe9ff" })));
  scene.add(sprite("#38bdf8", 16, 0.8), sprite("#818cf8", 30, 0.35));
  const light = new THREE.PointLight("#ffffff", 2.6, 0, 0);
  scene.add(light, new THREE.AmbientLight("#8fa8d8", 0.7));
  const grid = new THREE.PolarGridHelper(34, 24, 8, 72, "#1d3a5f", "#1d3a5f");
  grid.position.y = -4;
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.35;
  scene.add(grid);

  // Twinkling stars
  const count = mobile ? 500 : 800;
  const rand = random(7);
  const positions = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const point = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    point.set(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize().multiplyScalar(140 + rand() * 160);
    point.toArray(positions, i * 3);
    phases[i] = rand() * Math.PI * 2;
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  starGeometry.setAttribute("phase", new THREE.BufferAttribute(phases, 1));
  const starMaterial = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 }, size: { value: 2.2 * renderer.getPixelRatio() } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute float phase;
      uniform float time, size;
      varying float alpha;
      void main() {
        alpha = 0.55 + 0.45 * sin(time * 1.5 + phase);
        gl_PointSize = size;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      varying float alpha;
      void main() {
        if (length(gl_PointCoord - 0.5) > 0.5) discard;
        gl_FragColor = vec4(0.82, 0.9, 1.0, alpha);
      }`,
  });
  scene.add(new THREE.Points(starGeometry, starMaterial));

  // Planets
  const sphere = new THREE.SphereGeometry(1, mobile ? 32 : 48, mobile ? 24 : 32);
  const atmosphere = (color: string) =>
    new THREE.ShaderMaterial({
      uniforms: { color: { value: new THREE.Color(color) } },
      transparent: true,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexShader: `
        varying vec3 n, v;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          n = normalize(normalMatrix * normal);
          v = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform vec3 color;
        varying vec3 n, v;
        void main() {
          float rim = clamp(-dot(n, v) / 0.55, 0.0, 1.0);
          gl_FragColor = vec4(color, pow(rim, 2.0) * 0.9);
        }`,
    });

  const ring = (inner: number, outer: number, color: string, opacity: number) => {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(inner, outer, 64),
      new THREE.MeshBasicMaterial({ color, opacity, transparent: true, side: THREE.DoubleSide, depthWrite: false }),
    );
    mesh.rotation.x = -Math.PI / 2 + 0.35;
    return mesh;
  };

  const bodies = planets.map((planet, i) => {
    const radius = RADII[i];
    const orbit = 8 + i * 4;
    const group = new THREE.Group();
    const texture = planetTexture(i, mobile ? 512 : 1024);
    const surface = new THREE.Mesh(
      sphere,
      new THREE.MeshPhongMaterial({
        map: texture,
        emissive: "#ffffff",
        emissiveMap: texture,
        emissiveIntensity: 0.22,
        specular: i === 2 ? "#a8761c" : "#222a3a",
        shininess: i === 2 ? 60 : 14,
      }),
    );
    surface.scale.setScalar(radius);
    surface.rotation.z = 0.18;
    const halo = new THREE.Mesh(sphere, atmosphere(planet.accent));
    halo.scale.setScalar(radius * 1.18);
    group.add(surface, halo);

    // Starlink one ring, ProTech two soft rings, Task Systems a double ring
    if (i === 0) group.add(ring(radius * 1.45, radius * 1.52, planet.accent, 0.8));
    if (i === 3) group.add(ring(radius * 1.35, radius * 1.6, "#34d399", 0.35), ring(radius * 1.62, radius * 1.68, planet.accent, 0.8));
    if (i === 4) group.add(ring(radius * 1.35, radius * 1.5, "#fdba74", 0.6), ring(radius * 1.58, radius * 1.72, "#c2410c", 0.6));

    const path = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(
        Array.from({ length: 128 }, (_, k) => {
          const a = (k / 128) * Math.PI * 2;
          return new THREE.Vector3(Math.cos(a) * orbit, 0, Math.sin(a) * orbit);
        }),
      ),
      new THREE.LineBasicMaterial({ color: "#2b4a70", transparent: true, opacity: 0.55 }),
    );
    scene.add(path, group);

    return {
      group,
      surface,
      radius,
      orbit,
      // How far the planet and its rings reach, in radii
      extent: [1.55, 1.2, 1.2, 1.7, 1.75, 1.2][i],
      angle: (i / planets.length) * Math.PI * 2 + 0.6,
      weight: 0,
    };
  });

  let width = 1;
  let height = 1;
  const resize = () => {
    width = container.clientWidth;
    height = container.clientHeight;
    renderer.setSize(width, height);
    camera.aspect = width / height;
  };
  resize();

  type Pose = { position: THREE.Vector3; target: THREE.Vector3; x: number; y: number };

  function pose(stop: number): Pose {
    const narrow = width < 768;
    const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    if (stop < 0) {
      // Overview: far enough back to see every orbit
      const distance = THREE.MathUtils.clamp(36 / (tan * camera.aspect), 82, 150);
      return {
        position: new THREE.Vector3(0, 0.62, 0.78).normalize().multiplyScalar(distance),
        target: new THREE.Vector3(),
        x: narrow ? width / 2 : width * 0.62,
        y: narrow ? height * 0.62 : height * 0.55,
      };
    }
    const body = bodies[stop];
    // Phone: top 42% under the nav. Desktop: left 45%.
    const top = 56;
    const regionW = narrow ? width : width * 0.45;
    const regionH = narrow ? height * 0.42 - top : height * 0.75;
    const size = Math.min(regionW, regionH) * 0.9;
    const distance = (body.radius * body.extent * height) / (tan * size);
    const target = body.group.position.clone();
    const radial = target.clone().normalize();
    const tangent = new THREE.Vector3().crossVectors(UP, radial);
    const direction = radial.multiplyScalar(-0.55).addScaledVector(tangent, 0.75).addScaledVector(UP, 0.28).normalize();
    return {
      position: target.clone().addScaledVector(direction, distance),
      target,
      x: regionW / 2,
      y: narrow ? top + regionH / 2 : height / 2,
    };
  }

  const projected = new THREE.Vector3();
  const toScreen = (world: THREE.Vector3, lift: number): ScreenPoint => {
    projected.copy(world);
    projected.y += lift;
    projected.project(camera);
    return {
      x: (projected.x * 0.5 + 0.5) * width,
      y: (-projected.y * 0.5 + 0.5) * height,
      visible: projected.z < 1,
    };
  };

  const origin = new THREE.Vector3();
  const position = new THREE.Vector3();
  const lookAt = new THREE.Vector3();
  const control = new THREE.Vector3();
  let time = 0;

  function render(progress: number, delta: number): Frame {
    if (!still) time += delta;
    starMaterial.uniforms.time.value = time;
    const { from, to, t } = route(progress);

    bodies.forEach((body, i) => {
      body.weight = (i === to ? t : 0) + (i === from ? 1 - t : 0);
      // Revolution slows to a stop while a planet is in focus
      if (!still) body.angle += delta * (0.5 / body.orbit) * (1 - clamp(body.weight * 2));
      body.group.position.set(Math.cos(body.angle) * body.orbit, 0, Math.sin(body.angle) * body.orbit);
      if (!still) body.surface.rotation.y += delta * 0.18;
    });

    const a = pose(from);
    const b = pose(to);
    // Curved flight: lift the midpoint up and away from the sun
    const travel = from === to ? 0 : a.position.distanceTo(b.position);
    control.lerpVectors(a.position, b.position, 0.5).multiplyScalar(1.12);
    control.y += travel * 0.18;
    const u = 1 - t;
    position
      .copy(a.position)
      .multiplyScalar(u * u)
      .addScaledVector(control, 2 * u * t)
      .addScaledVector(b.position, t * t);
    lookAt.lerpVectors(a.target, b.target, t);

    camera.position.copy(position);
    camera.lookAt(lookAt);
    // Shift the picture so the subject sits clear of the panel
    const x = THREE.MathUtils.lerp(a.x, b.x, t);
    const y = THREE.MathUtils.lerp(a.y, b.y, t);
    camera.setViewOffset(width, height, width / 2 - x, height / 2 - y, width, height);
    camera.updateMatrixWorld();
    renderer.render(scene, camera);

    return {
      labels: bodies.map((body) => toScreen(body.group.position, body.radius + 1)),
      sun: toScreen(origin, -4),
      focus: (to >= 0 ? t : 0) + (from >= 0 ? 1 - t : 0),
    };
  }

  function dispose() {
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      mesh.geometry?.dispose();
      const material = mesh.material as THREE.MeshPhongMaterial | undefined;
      material?.map?.dispose();
      material?.dispose();
    });
    glow.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  }

  return { render, resize, dispose };
}
