import * as THREE from "three";

import { HERO, OUTRO, PHASE, SEGMENT, planets } from "./config";
import { glowTexture, planetTexture, random } from "./textures";

const FOV = 45;
const RADII = [1.7, 1.6, 1.8, 1.9, 2.1, 1.6];
const UP = new THREE.Vector3(0, 1, 0);
/** `ink` is the neutral used for the darker rings; the rest follow the page colours. */
const PALETTES = {
  light: { background: "#fafaf8", primary: "#1f4fd8", grid: "#c9c9c0", path: "#b9b9b0", ink: "#111111", star: "#54544f" },
  dark: { background: "#121210", primary: "#8fadff", grid: "#3a3a34", path: "#4a4a43", ink: "#f2f2ee", star: "#e8e8e0" },
};

export type ScreenPoint = { x: number; y: number; visible: boolean };
export type Frame = {
  labels: ScreenPoint[];
  sun: ScreenPoint;
  /** 0 in the overview, 1 when locked on a planet. */
  focus: number;
  /** 0 while the intro is still a drawing, 1 once the planets are solid. */
  reveal: number;
  /** 0..1 through a direct flight to another view, 1 when settled. */
  flight: number;
};

const ease = (t: number) => t * t * (3 - 2 * t);
const clamp = (t: number) => Math.min(1, Math.max(0, t));

/** Intro, in seconds: the floor, orbits and planets draw, then turn solid. */
/** Stars first, then a gap while the nav and hero text arrive. */
const INTRO = { stars: [0.2, 3], floor: [4.4, 5.4], orbits: [4.8, 6.3], outlines: [5.8, 6.9], solid: [6.9, 7.8] };
const INTRO_END = INTRO.solid[1];
const span = (time: number, [from, to]: number[]) => ease(clamp((time - from) / (to - from)));

/** Reveal a line from its start, like a pen. */
function draw(line: THREE.Line, amount: number) {
  const points = line.geometry.getAttribute("position").count;
  line.geometry.setDrawRange(0, Math.floor((points * amount) / 2) * 2);
}

function circle(radius: number, color: string, opacity: number) {
  const points = Array.from({ length: 130 }, (_, k) => {
    const a = (k / 129) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0);
  });
  return new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color, opacity, transparent: true, depthWrite: false }),
  );
}

/** Which two stops the camera is between, and how far. -1 is the overview. */
function route(progress: number) {
  const stops = planets.length;
  let from = -1;
  let start = HERO;
  for (let i = 0; i <= stops; i++) {
    const last = i === stops;
    const arrive = last ? 1 - OUTRO / 2 : HERO + SEGMENT * (i + PHASE.arrive);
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

export function createScene(container: HTMLElement, still: boolean, dark: boolean) {
  let palette = PALETTES[dark ? "dark" : "light"];
  const pen = new THREE.Color(palette.primary);
  // Materials to recolour when the theme changes
  const themed: [{ color: THREE.Color }, "primary" | "ink"][] = [];
  const paint = <T extends { color: THREE.Color }>(material: T, role: "primary" | "ink" = "primary") => {
    themed.push([material, role]);
    material.color.set(palette[role]);
    return material;
  };
  const mobile = window.matchMedia("(max-width: 767px)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(palette.background);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 600);
  const glow = glowTexture();
  // Everything solid, with the opacity it settles at
  const solids: [THREE.Material, number][] = [];
  const solid = <T extends THREE.Material>(material: T) => {
    material.transparent = true;
    solids.push([material, material.opacity]);
    return material;
  };

  const sprite = (size: number, opacity: number) => {
    const material = paint(solid(new THREE.SpriteMaterial({
      map: glow,
      opacity,
      depthWrite: false,
    })));
    const mesh = new THREE.Sprite(material);
    mesh.scale.setScalar(size);
    return mesh;
  };

  // Sun, lights and floor
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(2.6, 32, 24), paint(solid(new THREE.MeshBasicMaterial())))); 
  scene.add(sprite(14, 0.22), sprite(28, 0.07));
  const light = new THREE.PointLight("#ffffff", 2.6, 0, 0);
  scene.add(light, new THREE.AmbientLight("#ffffff", 0.9));
  const grid = new THREE.PolarGridHelper(34, 24, 8, 72, "#ffffff", "#ffffff");
  const gridMaterial = grid.material as THREE.LineBasicMaterial;
  // One colour for every line, so the theme can change it
  gridMaterial.vertexColors = false;
  gridMaterial.color.set(palette.grid);
  grid.position.y = -4;
  (grid.material as THREE.Material).transparent = true;
  scene.add(grid);
  const sunOutline = circle(2.6, palette.primary, 1);
  paint(sunOutline.material as THREE.LineBasicMaterial);
  scene.add(sunOutline);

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
  const order = new Float32Array(count).map(() => rand());
  starGeometry.setAttribute("order", new THREE.BufferAttribute(order, 1));
  const starMaterial = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 }, fade: { value: 0 }, color: { value: new THREE.Color().setStyle(palette.star, THREE.LinearSRGBColorSpace) }, size: { value: 2.2 * renderer.getPixelRatio() } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute float phase, order;
      uniform float time, size, fade;
      varying float alpha;
      void main() {
        // Each star switches on at its own moment, with a small flare
        float born = clamp((fade * 1.05 - order) / 0.05, 0.0, 1.0);
        alpha = (0.55 + 0.45 * sin(time * 1.5 + phase)) * born;
        gl_PointSize = size * (1.0 + 2.0 * born * (1.0 - born));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 color;
      varying float alpha;
      void main() {
        if (length(gl_PointCoord - 0.5) > 0.5) discard;
        gl_FragColor = vec4(color, alpha * 0.55);
      }`,
  });
  scene.add(new THREE.Points(starGeometry, starMaterial));

  // Planets
  const sphere = new THREE.SphereGeometry(1, mobile ? 32 : 48, mobile ? 24 : 32);
  const atmosphere = () =>
    new THREE.ShaderMaterial({
      uniforms: { color: { value: pen }, fade: { value: 0 } },
      transparent: true,
      side: THREE.BackSide,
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
        uniform float fade;
        varying vec3 n, v;
        void main() {
          float rim = clamp(-dot(n, v) / 0.55, 0.0, 1.0);
          gl_FragColor = vec4(color, pow(rim, 2.0) * 0.45 * fade);
        }`,
    });

  const ring = (inner: number, outer: number, role: "primary" | "ink", opacity: number) => {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(inner, outer, 64),
      paint(solid(new THREE.MeshBasicMaterial({ opacity, side: THREE.DoubleSide, depthWrite: false })), role),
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
      solid(new THREE.MeshPhongMaterial({
        map: texture,
        emissive: "#ffffff",
        emissiveMap: texture,
        emissiveIntensity: 0.22,
        specular: i === 2 ? "#a8761c" : "#222a3a",
        shininess: i === 2 ? 60 : 14,
      })),
    );
    surface.scale.setScalar(radius);
    surface.rotation.z = 0.18;
    const halo = new THREE.Mesh(sphere, atmosphere());
    halo.scale.setScalar(radius * 1.18);
    group.add(surface, halo);

    // Line drawing of the globe: rim, equator and two meridians
    const outline = new THREE.Group();
    const rim = circle(radius * 1.02, palette.primary, 1);
    const equator = circle(radius, palette.primary, 0.6);
    equator.rotation.x = Math.PI / 2 - 0.35;
    const meridian = circle(radius, palette.primary, 0.6);
    meridian.rotation.y = 1.1;
    const second = circle(radius, palette.primary, 0.6);
    second.rotation.y = -1.1;
    outline.add(rim, equator, meridian, second);
    [rim, equator, meridian, second].forEach((line) => paint(line.material as THREE.LineBasicMaterial));
    group.add(outline);

    // Starlink one ring, ProTech two soft rings, Task Systems a double ring
    if (i === 0) group.add(ring(radius * 1.45, radius * 1.52, "primary", 0.8));
    if (i === 3) group.add(ring(radius * 1.35, radius * 1.6, "ink", 0.12), ring(radius * 1.62, radius * 1.68, "primary", 0.8));
    if (i === 4) group.add(ring(radius * 1.35, radius * 1.5, "primary", 0.45), ring(radius * 1.58, radius * 1.72, "ink", 0.35));

    const path = circle(orbit, palette.path, 0.8);
    path.rotation.x = Math.PI / 2;
    scene.add(path, group);

    return {
      group,
      surface,
      halo,
      outline,
      rim,
      path,
      radius,
      orbit,
      // How far the planet and its rings reach, in radii
      extent: [1.55, 1.2, 1.2, 1.7, 1.75, 1.2][i],
      angle: (i / planets.length) * Math.PI * 2 + 0.6,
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

  // Where the visitor has dragged the overview to
  let yaw = 0;
  let pitch = 0.67;

  function pose(stop: number): Pose {
    const narrow = width < 768;
    const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    if (stop < 0) {
      // Overview: far enough back to see every orbit
      // Wider screens stand further back, to keep the planets clear of the hero text
      const distance = narrow
        ? THREE.MathUtils.clamp(36 / (tan * camera.aspect), 82, 150)
        : THREE.MathUtils.clamp(52 / (tan * camera.aspect), 95, 170);
      return {
        position: new THREE.Vector3().setFromSphericalCoords(distance, Math.PI / 2 - pitch, yaw),
        target: new THREE.Vector3(),
        x: narrow ? width / 2 : width * 0.66,
        y: narrow ? height * 0.7 : height * 0.55,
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

  /** A curved flight between two views. */
  function mix(a: Pose, b: Pose, t: number): Pose {
    if (t <= 0) return a;
    if (t >= 1) return b;
    // Lift the midpoint up and away from the sun
    const control = a.position.clone().lerp(b.position, 0.5).multiplyScalar(1.12);
    control.y += a.position.distanceTo(b.position) * 0.18;
    const u = 1 - t;
    return {
      position: a.position
        .clone()
        .multiplyScalar(u * u)
        .addScaledVector(control, 2 * u * t)
        .addScaledVector(b.position, t * t),
      target: a.target.clone().lerp(b.target, t),
      x: THREE.MathUtils.lerp(a.x, b.x, t),
      y: THREE.MathUtils.lerp(a.y, b.y, t),
    };
  }

  const origin = new THREE.Vector3();
  let current = pose(-1);
  let currentFocus = 0;
  let flight: { from: Pose; focus: number; t: number } | null = null;
  let launching: { planet: number; t: number } | null = null;
  let time = 0;
  // One turn shared by every planet, so their spacing never changes
  let turn = 0;
  let intro = still ? INTRO_END : 0;
  let first = true;

  function render(progress: number, delta: number, opened: boolean, paused: boolean): Frame {
    const frozen = still || paused;
    if (!frozen) time += delta;
    if (paused) intro = INTRO_END;
    starMaterial.uniforms.time.value = time;

    // Skip the intro if the page opens part-way down, hurry it if the visitor scrolls
    if (first && progress > HERO / 2) intro = INTRO_END;
    first = false;
    if (opened) intro += delta * (progress > 0.01 ? 5 : 1);
    const reveal = span(intro, INTRO.solid);
    const spin = frozen ? 0 : span(intro, [INTRO_END - 0.3, INTRO_END + 1]);
    starMaterial.uniforms.fade.value = clamp((intro - INTRO.stars[0]) / (INTRO.stars[1] - INTRO.stars[0]));
    solids.forEach(([material, opacity]) => (material.opacity = opacity * reveal));
    draw(grid, span(intro, INTRO.floor));
    (grid.material as THREE.Material).opacity = 0.8 - 0.45 * reveal;
    draw(sunOutline, span(intro, INTRO.orbits));
    (sunOutline.material as THREE.Material).opacity = 1 - reveal;
    const { from, to, t } = route(progress);

    // Revolution slows to a stop while a planet is in focus
    const held = Math.max(to >= 0 ? t : 0, from >= 0 ? 1 - t : 0);
    turn += spin * delta * 0.035 * (1 - clamp(held * 2));

    bodies.forEach((body, i) => {
      const angle = body.angle + turn;
      body.group.position.set(Math.cos(angle) * body.orbit, 0, Math.sin(angle) * body.orbit);
      body.surface.rotation.y += spin * delta * 0.18;

      // Orbits draw from the inside out, then each globe is sketched
      draw(body.path, span(intro, [INTRO.orbits[0] + i * 0.12, INTRO.orbits[1] - (5 - i) * 0.12]));
      // Brighter while drawing, then back to a faint guide
      (body.path.material as THREE.LineBasicMaterial).color.set(palette.path).lerp(pen, 1 - reveal);
      (body.path.material as THREE.Material).opacity = 1 - 0.4 * reveal;
      const sketch = span(intro, [INTRO.outlines[0] + i * 0.08, INTRO.outlines[1] - (5 - i) * 0.08]);
      body.outline.visible = reveal < 1;
      body.outline.children.forEach((child, k) => {
        const line = child as THREE.Line;
        draw(line, sketch);
        (line.material as THREE.Material).opacity = (k ? 0.6 : 1) * (1 - reveal);
      });
      (body.halo.material as THREE.ShaderMaterial).uniforms.fade.value = reveal;
    });

    let view = mix(pose(from), pose(to), t);
    let focus = (to >= 0 ? t : 0) + (from >= 0 ? 1 - t : 0);
    let flown = 1;
    if (flight) {
      flight.t = Math.min(1, flight.t + delta / (still ? 0.01 : 1.1));
      flown = flight.t;
      const k = ease(flight.t);
      view = mix(flight.from, view, k);
      focus = THREE.MathUtils.lerp(flight.focus, focus, k);
      if (flight.t >= 1) flight = null;
    }
    current = view;
    currentFocus = focus;

    if (launching) {
      // Centre the planet, then dive into it
      launching.t = Math.min(1, launching.t + delta / 1.1);
      const centre = ease(clamp(launching.t / 0.5));
      const dive = clamp((launching.t - 0.3) / 0.7) ** 3;
      const body = bodies[launching.planet];
      const offset = view.position.clone().sub(view.target);
      offset.setLength(THREE.MathUtils.lerp(offset.length(), body.radius * 1.15, dive));
      view = {
        position: view.target.clone().add(offset),
        target: view.target,
        x: THREE.MathUtils.lerp(view.x, width / 2, centre),
        y: THREE.MathUtils.lerp(view.y, height / 2, centre),
      };
    }

    camera.position.copy(view.position);
    camera.lookAt(view.target);
    // Shift the picture so the subject sits clear of the panel
    camera.setViewOffset(width, height, width / 2 - view.x, height / 2 - view.y, width, height);
    camera.updateMatrixWorld();
    sunOutline.quaternion.copy(camera.quaternion);
    bodies.forEach((body) => body.rim.quaternion.copy(camera.quaternion));
    renderer.render(scene, camera);

    return {
      labels: bodies.map((body) => toScreen(body.group.position, body.radius + 1)),
      sun: toScreen(origin, -4),
      focus,
      reveal,
      flight: flown,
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

  /** Fly straight from the current view to wherever the page now is. */
  const fly = () => {
    flight = { from: current, focus: currentFocus, t: 0 };
  };
  const launch = (planet: number) => {
    launching = { planet, t: 0 };
  };
  /** Drag the overview: all the way round, and from just below to overhead. */
  const rotate = (dx: number, dy: number) => {
    yaw -= dx * 0.008;
    pitch = THREE.MathUtils.clamp(pitch + dy * 0.006, -1.35, 1.45);
  };
  /** The planet under a point on screen, or -1. */
  const pick = (x: number, y: number) => {
    let best = -1;
    let nearest = 34;
    bodies.forEach((body, i) => {
      const point = toScreen(body.group.position, 0);
      const distance = Math.hypot(point.x - x, point.y - y);
      if (point.visible && distance < nearest) [best, nearest] = [i, distance];
    });
    return best;
  };

  const setTheme = (dark: boolean) => {
    palette = PALETTES[dark ? "dark" : "light"];
    pen.set(palette.primary);
    renderer.setClearColor(palette.background);
    gridMaterial.color.set(palette.grid);
    starMaterial.uniforms.color.value.setStyle(palette.star, THREE.LinearSRGBColorSpace);
    themed.forEach(([material, role]) => material.color.set(palette[role]));
  };
  /** Turn the overview by a step, for those who cannot drag. */
  const turnBy = (angle: number) => {
    yaw += angle;
    fly();
  };

  return { render, resize, dispose, fly, launch, rotate, turnBy, pick, setTheme };
}
