/**
 * The 3D laptop, built from simple shapes (no model file to download or license).
 * Units are arbitrary: the laptop is 3.2 wide. The deck's top surface is y = 0 and the
 * front edge faces +z. This file is loaded on demand because three.js is large.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { lerp } from "@/lib/math";
import { LOGO_BOX, LOGO_PATHS } from "@/lib/pixels/logo";

const WIDTH = 3.2;
const DEPTH = 2.2;
const THICKNESS = 0.11;
const LID_HEIGHT = 2.12;
const DISPLAY = { width: 3.04, height: 1.9, centerY: 1.1 };

const FOV = 32;
/** Lid angle from closed. */
const OPEN_ANGLE = THREE.MathUtils.degToRad(108);
const TEXTURE_WIDTH = 900;
/** Frames between refreshes of the picture on the display. */
const REFRESH = 8;

export type LaptopModel = ReturnType<typeof createLaptop>;

/** `content` is the 2D canvas shown on the laptop's display. */
export function createLaptop(canvas: HTMLCanvasElement, content: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  // Only the camera moves, so the shadows are drawn once.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();

  const key = new THREE.DirectionalLight("#fff1df", 2.2);
  key.position.set(2.5, 5, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 6;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.01;
  const rim = new THREE.DirectionalLight("#ff526b", 3);
  rim.position.set(-4, 2, -3);
  scene.add(key, rim);

  const base = buildBase();
  const lid = buildLid();
  // Light the display throws onto the keyboard.
  const glow = new THREE.PointLight("#ffd2c4", 1.6, 4);
  glow.position.set(0, 0.9, 0.5);
  lid.group.add(glow);
  lid.group.rotation.x = Math.PI / 2 - OPEN_ANGLE;
  scene.add(base, lid.group, buildFloorShadow());

  // The display shows a reduced copy of the content: cheaper to upload every few frames.
  const copy = document.createElement("canvas");
  const copyCtx = copy.getContext("2d")!;
  let texture = new THREE.CanvasTexture(copy);
  const picture = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ toneMapped: false }),
  );
  picture.position.set(0, DISPLAY.centerY, 0.006);
  lid.group.add(picture);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 60);
  let endDistance = 3;
  let startDistance = 1;
  let frame = 0;
  let drawnFly = -1;

  return {
    resize(width: number, height: number) {
      renderer.setSize(width, height, false);
      const aspect = width / height;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      // The part of the display that ends up covering the stage.
      const w = Math.min(DISPLAY.width, DISPLAY.height * aspect);
      const h = w / aspect;
      picture.scale.set(w, h, 1);
      endDistance = h / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      startDistance = Math.max(1, 1.45 / aspect);

      copy.width = Math.min(TEXTURE_WIDTH, content.width);
      copy.height = Math.round(copy.width / aspect);
      // A texture cannot change size once uploaded.
      texture.dispose();
      texture = new THREE.CanvasTexture(copy);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      picture.material.map = texture;
      picture.material.needsUpdate = true;
      frame = 0;
      drawnFly = -1;
    },

    /** `fly`: 0 with the laptop on the desk, 1 with the display filling the stage exactly. */
    render(fly: number) {
      const refresh = frame++ % REFRESH === 0;
      // Nothing moved and the picture is the same: keep the last image.
      if (!refresh && fly === drawnFly) return;
      drawnFly = fly;

      if (refresh) {
        copyCtx.fillStyle = "#090607";
        copyCtx.fillRect(0, 0, copy.width, copy.height);
        copyCtx.drawImage(content, 0, 0, copy.width, copy.height);
        texture.needsUpdate = true;
      }

      lid.group.updateMatrixWorld();
      lid.sheen.material.opacity = 0.1 * (1 - fly);

      // The end point sits straight in front of the tilted display.
      const target = lid.group.localToWorld(new THREE.Vector3(0, DISPLAY.centerY, 0.006));
      const end = lid.group.localToWorld(new THREE.Vector3(0, DISPLAY.centerY, 0.006 + endDistance));
      const start = new THREE.Vector3(0, 2.5, 6.9).multiplyScalar(startDistance);
      camera.position.lerpVectors(start, end, fly);
      camera.lookAt(
        lerp(0, target.x, fly),
        lerp(1.05, target.y, fly),
        lerp(-0.1, target.z, fly),
      );
      renderer.render(scene, camera);
    },

    dispose() {
      scene.traverse((node) => {
        if (!(node instanceof THREE.Mesh)) return;
        node.geometry.dispose();
        node.material.map?.dispose();
        node.material.dispose();
      });
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}

/* ---------- Parts ---------- */

const aluminium = () =>
  new THREE.MeshStandardMaterial({ color: "#8f7f82", metalness: 0.95, roughness: 0.36 });
const black = (roughness: number) =>
  new THREE.MeshStandardMaterial({ color: "#070506", metalness: 0.1, roughness });

function roundedRect(width: number, height: number, radius: number) {
  const x = width / 2;
  const y = height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-x + radius, -y);
  shape.lineTo(x - radius, -y).absarc(x - radius, -y + radius, radius, -Math.PI / 2, 0, false);
  shape.lineTo(x, y - radius).absarc(x - radius, y - radius, radius, 0, Math.PI / 2, false);
  shape.lineTo(-x + radius, y).absarc(-x + radius, y - radius, radius, Math.PI / 2, Math.PI, false);
  shape.lineTo(-x, -y + radius).absarc(-x + radius, -y + radius, radius, Math.PI, Math.PI * 1.5, false);
  return shape;
}

/** A plate with rounded corners and softened edges, its front face at z = 0. */
function plate(width: number, height: number, thickness: number, radius: number) {
  const bevel = thickness * 0.28;
  const geometry = new THREE.ExtrudeGeometry(
    roundedRect(width - bevel * 2, height - bevel * 2, radius),
    { depth: thickness - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 16 },
  );
  return geometry.translate(0, 0, bevel - thickness);
}

const flat = (width: number, height: number, radius: number) =>
  new THREE.ShapeGeometry(roundedRect(width, height, radius), 12);

/** Lays a flat part on the deck. */
function lay<T extends THREE.Object3D>(part: T, x: number, y: number, z: number) {
  part.rotation.x = -Math.PI / 2;
  part.position.set(x, y, z);
  return part;
}

/** A see-through drawing on a plane. */
function decal(width: number, height: number, scale: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  paint(ctx);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
}

/** Key rows as [label, relative width]. */
const letters = (text: string): [string, number][] => [...text].map((ch) => [ch, 1]);
const KEY_ROWS: [string, number][][] = [
  [["esc", 1.5], ...Array.from({ length: 12 }, (_, i): [string, number] => [`F${i + 1}`, 1]), ["", 1]],
  [...letters("`1234567890-="), ["⌫", 1.5]],
  [["tab", 1.5], ...letters("QWERTYUIOP[]\\")],
  [["caps", 1.8], ...letters("ASDFGHJKL;'"), ["enter", 1.8]],
  [["shift", 2.3], ...letters("ZXCVBNM,./"), ["shift", 2.3]],
  [["fn", 1], ["ctrl", 1], ["alt", 1], ["⌘", 1.3], ["", 5.2], ["⌘", 1.3], ["alt", 1], ["◂", 1], ["▴", 1], ["▸", 1]],
];
const KEYBOARD = { width: 2.72, depth: 1.06, centerZ: -0.36 };

function buildBase() {
  const group = new THREE.Group();
  const body = lay(new THREE.Mesh(plate(WIDTH, DEPTH, THICKNESS, 0.15), aluminium()), 0, 0, 0);
  body.castShadow = body.receiveShadow = true;
  group.add(body);

  const well = new THREE.Mesh(flat(KEYBOARD.width + 0.05, KEYBOARD.depth + 0.05, 0.04), black(0.8));
  group.add(lay(well, 0, 0.001, KEYBOARD.centerZ));

  // Keys
  const count = KEY_ROWS.reduce((sum, row) => sum + row.length, 0);
  const keys = new THREE.InstancedMesh(
    new RoundedBoxGeometry(1, 1, 1, 2, 0.12),
    new THREE.MeshStandardMaterial({ color: "#1c1518", roughness: 0.62 }),
    count,
  );
  keys.receiveShadow = true;
  const matrix = new THREE.Matrix4();
  const rowDepth = KEYBOARD.depth / KEY_ROWS.length;
  const gap = 0.022;
  const labels: { text: string; x: number; y: number }[] = [];
  let index = 0;
  KEY_ROWS.forEach((row, r) => {
    const unit = KEYBOARD.width / row.reduce((sum, [, w]) => sum + w, 0);
    const y = (r + 0.5) * rowDepth;
    let x = 0;
    for (const [text, w] of row) {
      const width = w * unit;
      matrix.makeScale(width - gap, 0.022, rowDepth - gap);
      matrix.setPosition(x + width / 2 - KEYBOARD.width / 2, 0.006, KEYBOARD.centerZ - KEYBOARD.depth / 2 + y);
      keys.setMatrixAt(index++, matrix);
      labels.push({ text, x: x + width / 2, y });
      x += width;
    }
  });
  group.add(keys);

  const legends = decal(KEYBOARD.width, KEYBOARD.depth, 720, (ctx) => {
    ctx.fillStyle = "rgb(237 225 195 / 85%)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // Fonts below 1px are unreliable, so letter in thousandths.
    ctx.scale(0.001, 0.001);
    for (const { text, x, y } of labels) {
      ctx.font = `500 ${text.length > 1 ? 34 : 62}px system-ui, sans-serif`;
      ctx.fillText(text, x * 1000, y * 1000);
    }
  });
  group.add(lay(legends, 0, 0.0185, KEYBOARD.centerZ));

  // Trackpad with its hairline gap
  const trackpad = aluminium();
  trackpad.roughness = 0.28;
  group.add(
    lay(new THREE.Mesh(flat(1.232, 0.732, 0.056), black(0.9)), 0, 0.001, 0.63),
    lay(new THREE.Mesh(flat(1.22, 0.72, 0.05), trackpad), 0, 0.002, 0.63),
  );

  // Speaker holes either side of the keyboard
  for (const side of [-1, 1]) {
    const grille = decal(0.12, 1, 600, (ctx) => {
      ctx.fillStyle = "rgb(0 0 0 / 75%)";
      for (let y = 0.012; y < 1; y += 0.024) {
        for (let x = 0.012; x < 0.12; x += 0.024) {
          ctx.beginPath();
          ctx.arc(x, y, 0.0065, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
    group.add(lay(grille, side * 1.475, 0.002, KEYBOARD.centerZ));
  }

  // Ports
  const port = (side: number, z: number, length: number, height: number) => {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(0.012, height, length, 3, 0.005), black(0.5));
    mesh.position.set((side * WIDTH) / 2, -THICKNESS / 2, z);
    group.add(mesh);
  };
  port(1, -0.7, 0.14, 0.035);
  port(1, -0.45, 0.14, 0.035);
  port(-1, -0.7, 0.2, 0.045);
  port(-1, -0.4, 0.14, 0.035);

  // Finger notch at the front, and the hinge barrel at the back
  const notch = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.02, 0.03, 3, 0.009), black(0.6));
  notch.position.set(0, -0.004, DEPTH / 2 - 0.008);
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, WIDTH * 0.84, 24), black(0.45));
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, -0.005, -DEPTH / 2 + 0.03);
  group.add(notch, hinge);
  return group;
}

/** Built standing up with the display facing +z; the group's origin is the hinge. */
function buildLid() {
  const group = new THREE.Group();
  group.position.set(0, 0.024, -DEPTH / 2 + 0.03);

  const shell = new THREE.Mesh(plate(WIDTH, LID_HEIGHT, 0.055, 0.15), aluminium());
  shell.position.y = LID_HEIGHT / 2;
  shell.castShadow = shell.receiveShadow = true;

  const glass = new THREE.Mesh(flat(WIDTH - 0.05, LID_HEIGHT - 0.05, 0.12), black(0.12));
  glass.position.set(0, LID_HEIGHT / 2, 0.002);

  const panel = new THREE.Mesh(
    flat(DISPLAY.width, DISPLAY.height, 0.03),
    new THREE.MeshBasicMaterial({ color: "#090607", toneMapped: false }),
  );
  panel.position.set(0, DISPLAY.centerY, 0.004);

  const webcam = new THREE.Mesh(
    new THREE.CircleGeometry(0.011, 20),
    new THREE.MeshStandardMaterial({ color: "#1d2a3a", roughness: 0.1, metalness: 0.6 }),
  );
  webcam.position.set(0, LID_HEIGHT - 0.045, 0.004);

  // Window light lying across the glass
  const sheen = decal(DISPLAY.width, DISPLAY.height, 200, (ctx) => {
    const light = ctx.createLinearGradient(0.4, 0, 2.3, 1.9);
    light.addColorStop(0, "rgb(255 255 255 / 90%)");
    light.addColorStop(0.38, "rgb(255 255 255 / 25%)");
    light.addColorStop(0.39, "rgb(255 255 255 / 0%)");
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, DISPLAY.width, DISPLAY.height);
  });
  sheen.position.set(0, DISPLAY.centerY, 0.01);

  // Brand mark on the back, upright for someone facing the closed laptop
  const logoHeight = 0.52;
  const logoWidth = (logoHeight * LOGO_BOX.width) / LOGO_BOX.height;
  const logo = decal(logoWidth, logoHeight, 700, (ctx) => {
    const scale = logoWidth / LOGO_BOX.width;
    ctx.scale(scale, scale);
    ctx.translate(-LOGO_BOX.x, -LOGO_BOX.y);
    ctx.fillStyle = "#ede1c3";
    for (const path of LOGO_PATHS) ctx.fill(new Path2D(path));
  });
  logo.position.set(0, LID_HEIGHT / 2, -0.057);
  logo.rotation.set(0, Math.PI, Math.PI);

  group.add(shell, glass, panel, webcam, sheen, logo);
  return { group, sheen };
}

/** Soft contact shadow on the invisible desk. */
function buildFloorShadow() {
  const shadow = decal(5.4, 4.2, 100, (ctx) => {
    ctx.translate(2.7, 2.1);
    ctx.scale(1, 0.76);
    const dark = ctx.createRadialGradient(0, 0, 0.9, 0, 0, 2.6);
    dark.addColorStop(0, "rgb(8 2 4 / 85%)");
    dark.addColorStop(0.55, "rgb(8 2 4 / 35%)");
    dark.addColorStop(1, "rgb(8 2 4 / 0%)");
    ctx.fillStyle = dark;
    ctx.fillRect(-2.7, -2.8, 5.4, 5.6);
  });
  return lay(shadow, 0, -THICKNESS - 0.005, 0);
}
