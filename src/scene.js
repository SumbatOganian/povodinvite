import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { clamp, smoothstep, sceneProgress } from "./utils.js";

/** A real, local 3D object. No video, remote assets, scroll interception or tracking. */
export async function createEnvelopeScene(host, scrollSection) {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width: 600px)");
  if (motion.matches) {
    host.parentElement.dataset.scene = "reduced";
    return; // Already rendered ImageGen fallback; no GPU work for reduced motion.
  }
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, narrow.matches ? 1.4 : 1.75),
  );
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
  camera.position.set(0, 0.25, 8.6);
  camera.lookAt(0, 0.28, 0);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = new RoomEnvironment();
  const envMap = pmrem.fromScene(environment, 0.06);
  scene.environment = envMap.texture;
  scene.environmentIntensity = 0.65;
  environment.dispose();
  pmrem.dispose();
  const group = new THREE.Group();
  scene.add(group);
  group.position.set(0.1, -0.18, 0);
  group.scale.setScalar(0.87);

  const key = new THREE.DirectionalLight(0xf1f6ff, 2.7);
  key.position.set(-3.5, 5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xb6d5ff, 1.6);
  rim.position.set(4, 2, -1);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xc2d4eb, 0.7);
  fill.position.set(-3, -1, 4);
  scene.add(fill);

  // Deterministic fine paper grain, rendered as an in-engine material texture.
  const grainSize = 256;
  const grainData = new Uint8Array(grainSize * grainSize * 4);
  let seed = 71279;
  for (let i = 0; i < grainData.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const c = 110 + (seed % 50);
    grainData[i] = grainData[i + 1] = grainData[i + 2] = c;
    grainData[i + 3] = 255;
  }
  const grain = new THREE.DataTexture(
    grainData,
    grainSize,
    grainSize,
    THREE.RGBAFormat,
  );
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.repeat.set(5, 5);
  grain.magFilter = THREE.LinearFilter;
  grain.minFilter = THREE.LinearFilter;
  grain.needsUpdate = true;
  const paper = new THREE.MeshPhysicalMaterial({
    color: 0x202a39,
    metalness: 0.16,
    roughness: 0.68,
    clearcoat: 0,
    map: grain,
    bumpMap: grain,
    bumpScale: 0.025,
    side: THREE.DoubleSide,
  });
  const paperLeft = paper.clone();
  paperLeft.color.set(0x151e2a);
  const paperRight = paper.clone();
  paperRight.color.set(0x0b111b);
  const inner = paper.clone();
  inner.color.set(0x090e16);
  inner.roughness = 0.86;

  function shapeMesh(points, material, depth = 0.024) {
    const shape = new THREE.Shape();
    points.forEach(([x, y], i) => {
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.008,
      bevelSegments: 2,
      steps: 1,
      curveSegments: 8,
    });
    return new THREE.Mesh(geo, material);
  }
  function roundedRect(w, h, r, material, depth = 0.05) {
    const s = new THREE.Shape();
    const x = -w / 2,
      y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return new THREE.Mesh(
      new THREE.ExtrudeGeometry(s, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.016,
        bevelSegments: 4,
        steps: 1,
        curveSegments: 12,
      }),
      material,
    );
  }

  const back = roundedRect(3.34, 2.3, 0.03, inner, 0.025);
  back.position.set(0, -0.43, -0.17);
  group.add(back);

  const front = shapeMesh(
    [
      [-1.67, -1.58],
      [1.67, -1.58],
      [1.67, 0.72],
      [0, -0.36],
      [-1.67, 0.72],
    ],
    paper,
  );
  front.position.z = 0.17;
  group.add(front);
  const leftFold = shapeMesh(
    [
      [-1.67, -1.57],
      [-1.67, 0.71],
      [0.005, -0.36],
    ],
    paperLeft,
    0.005,
  );
  leftFold.position.z = 0.207;
  group.add(leftFold);
  const rightFold = shapeMesh(
    [
      [1.67, 0.71],
      [1.67, -1.57],
      [-0.005, -0.36],
    ],
    paperRight,
    0.005,
  );
  rightFold.position.z = 0.211;
  group.add(rightFold);
  const bottomFold = shapeMesh(
    [
      [-1.665, -1.58],
      [1.665, -1.58],
      [0, -0.38],
    ],
    paper,
    0.012,
  );
  bottomFold.position.z = 0.231;
  group.add(bottomFold);

  const flapHinge = new THREE.Group();
  flapHinge.position.set(0, 0.728, 0.255);
  const flap = shapeMesh(
    [
      [-1.67, 0],
      [1.67, 0],
      [0.055, -1.35],
      [0, -1.367],
      [-0.055, -1.35],
    ],
    paperLeft,
    0.022,
  );
  flapHinge.add(flap);
  group.add(flapHinge);

  const card = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x728da9,
    metalness: 0.05,
    roughness: 0.38,
    transmission: 0.43,
    thickness: 0.48,
    ior: 1.4,
    clearcoat: 0.8,
    clearcoatRoughness: 0.18,
    attenuationColor: 0x658db6,
    attenuationDistance: 1.1,
    envMapIntensity: 1,
  });
  const cardMesh = roundedRect(1.93, 2.15, 0.08, glass, 0.06);
  card.add(cardMesh);
  const glassEdge = new THREE.MeshPhysicalMaterial({
    color: 0xc7e6ff,
    metalness: 0.45,
    roughness: 0.15,
    emissive: 0x769abe,
    emissiveIntensity: 0.24,
    transparent: true,
    opacity: 0.9,
  });
  cardMesh.material = [glass, glassEdge];
  const edgePoints = [];
  const corners = [
    [0.88, 0.995, 0],
    [-0.88, 0.995, 90],
    [-0.88, -0.995, 180],
    [0.88, -0.995, 270],
  ];
  for (const [cx, cy, start] of corners) {
    for (let j = 0; j <= 8; j++) {
      const angle = THREE.MathUtils.degToRad(start + (j * 90) / 8);
      edgePoints.push(
        new THREE.Vector3(
          cx + 0.083 * Math.cos(angle),
          cy + 0.083 * Math.sin(angle),
          0.066,
        ),
      );
    }
  }
  const edgeCurve = new THREE.CatmullRomCurve3(edgePoints, true, "centripetal");
  card.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(edgeCurve, 140, 0.008, 4, true),
      glassEdge,
    ),
  );

  const engraving = new THREE.MeshBasicMaterial({
    color: 0xe7f1ff,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
  });
  for (const x of [-0.195, 0.195]) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.295, 0.005, 6, 72),
      engraving,
    );
    ring.position.set(x, 0.1, 0.083);
    card.add(ring);
  }
  for (const [length, y] of [
    [0.9, -0.5],
    [0.68, -0.63],
    [0.38, -0.77],
  ]) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(length, 0.004, 0.002),
      engraving,
    );
    line.position.set(0, y, 0.085);
    card.add(line);
  }
  const labelCanvas = document.createElement("canvas");
  labelCanvas.width = 768;
  labelCanvas.height = 128;
  const labelContext = labelCanvas.getContext("2d");
  labelContext.fillStyle = "#e7f1ff";
  labelContext.textAlign = "center";
  labelContext.font = "30px sans-serif";
  labelContext.fillText("В Ы   П Р И Г Л А Ш Е Н Ы", 384, 77);
  const labelMap = new THREE.CanvasTexture(labelCanvas);
  labelMap.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(1.35, 0.225),
    new THREE.MeshBasicMaterial({
      map: labelMap,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    }),
  );
  label.position.set(0, 0.7, 0.09);
  card.add(label);
  card.position.set(0, -0.39, -0.015);
  group.add(card);

  // A wide, continuously twisting silver ribbon, not a tube.
  const ribbonPoints = [];
  for (let i = 0; i < 80; i++) {
    const t = (i / 80) * Math.PI * 2;
    ribbonPoints.push(
      new THREE.Vector3(
        2.09 * Math.cos(t),
        -0.15 + 1.05 * Math.sin(t + 0.72),
        -0.52 + 0.36 * Math.sin(2 * t + 0.8),
      ),
    );
  }
  const ribbonCurve = new THREE.CatmullRomCurve3(ribbonPoints, true);
  const positions = [],
    indices = [];
  const segments = 256;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const center = ribbonCurve.getPointAt(t);
    const tangent = ribbonCurve.getTangentAt(t);
    const side = new THREE.Vector3(-tangent.y, tangent.x, 0).normalize();
    side.applyAxisAngle(tangent, Math.sin(t * Math.PI * 4 + 1.1) * 1.2 + 0.4);
    for (const sign of [-1, 1]) {
      const p = center.clone().addScaledVector(side, sign * 0.185);
      positions.push(p.x, p.y, p.z);
    }
    if (i < segments) {
      const a = i * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const ribbonGeo = new THREE.BufferGeometry();
  ribbonGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  ribbonGeo.setIndex(indices);
  ribbonGeo.computeVertexNormals();
  const ribbon = new THREE.Mesh(
    ribbonGeo,
    new THREE.MeshPhysicalMaterial({
      color: 0xbac4d2,
      metalness: 1,
      roughness: 0.24,
      side: THREE.DoubleSide,
      clearcoat: 0.4,
      envMapIntensity: 1.5,
    }),
  );
  group.add(ribbon);

  // Small envelope engraving on the front paper.
  const emblemPoints = [
    [-0.075, -1.15],
    [0.075, -1.15],
    [0.075, -1.05],
    [-0.075, -1.05],
    [-0.075, -1.15],
    [0.0, -1.095],
    [0.075, -1.05],
    [-0.075, -1.05],
    [0, -1.095],
  ];
  const emblem = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(
      emblemPoints.map(([x, y]) => new THREE.Vector3(x, y, 0.27)),
    ),
    new THREE.LineBasicMaterial({
      color: 0x93a3b7,
      transparent: true,
      opacity: 0.55,
    }),
  );
  group.add(emblem);

  let progress = 0,
    targetProgress = 0,
    pointerX = 0,
    pointerY = 0;
  let tiltX = 0,
    tiltY = 0,
    raf = 0,
    visible = true,
    disposed = false,
    lastTime = 0;
  function updateTarget() {
    const rect = scrollSection.getBoundingClientRect();
    targetProgress = sceneProgress(
      rect.top,
      rect.height,
      scrollSection.querySelector(".hero__sticky").offsetHeight,
    );
    if (visible) requestDraw();
  }
  function resize() {
    const width = host.clientWidth,
      height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = narrow.matches ? 6.9 : camera.aspect < 0.9 ? 9.5 : 8.3;
    camera.updateProjectionMatrix();
    updateTarget();
  }
  function requestDraw() {
    if (!raf && !disposed && !document.hidden)
      raf = requestAnimationFrame(draw);
  }
  function draw(time) {
    raf = 0;
    if (disposed || !visible || document.hidden) return;
    const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.06) : 1 / 60;
    lastTime = time;
    const smoothing = 1 - Math.exp(-delta * 10);
    progress += (targetProgress - progress) * smoothing;
    tiltX += (pointerX - tiltX) * smoothing;
    tiltY += (pointerY - tiltY) * smoothing;
    const open = smoothstep(0, 0.43, progress);
    const lift = smoothstep(0.18, 0.98, progress);
    flapHinge.rotation.x = open * Math.PI * 0.95;
    flapHinge.position.z = 0.255 - open * 0.46;
    card.position.y = -0.39 + lift * 1.74;
    card.position.z = -0.015 + lift * 0.09;
    card.rotation.z = -lift * 0.1;
    group.rotation.set(
      0.05 + tiltY * 0.03,
      -0.26 + tiltX * 0.06 + lift * 0.12,
      -0.15 + lift * 0.04,
    );
    group.position.y = 0.18 - lift * 0.27;
    ribbon.rotation.z = lift * 0.06;
    renderer.render(scene, camera);
    host.parentElement.classList.add("scene-ready");
    host.parentElement.dataset.scene = "webgl";
    host.dataset.progress = progress.toFixed(3);
    if (
      Math.abs(targetProgress - progress) > 0.0005 ||
      Math.abs(pointerX - tiltX) > 0.002 ||
      Math.abs(pointerY - tiltY) > 0.002
    )
      requestDraw();
  }
  function move(event) {
    if (event.pointerType !== "mouse" || !visible) return;
    const rect = host.getBoundingClientRect();
    pointerX = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    pointerY = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
    requestDraw();
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      lastTime = 0;
      updateTarget();
    } else if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  });
  observer.observe(host);
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  addEventListener("scroll", updateTarget, { passive: true });
  addEventListener("pointermove", move, { passive: true });
  function onVisibility() {
    if (!document.hidden && visible) {
      lastTime = 0;
      requestDraw();
    }
  }
  document.addEventListener("visibilitychange", onVisibility);
  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    observer.disconnect();
    resizeObserver.disconnect();
    removeEventListener("scroll", updateTarget);
    removeEventListener("pointermove", move);
    document.removeEventListener("visibilitychange", onVisibility);
    scene.traverse((object) => {
      object.geometry?.dispose();
      if (object.material) {
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        materials.forEach((material) => material.dispose());
      }
    });
    grain.dispose();
    labelMap.dispose();
    envMap.dispose();
    renderer.dispose();
    host.replaceChildren();
    host.parentElement.classList.remove("scene-ready");
  }
  renderer.domElement.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    dispose();
    host.parentElement.dataset.scene = "fallback";
  });
  motion.addEventListener(
    "change",
    () => {
      if (motion.matches) {
        dispose();
        host.parentElement.dataset.scene = "reduced";
      }
    },
    { once: true },
  );
  addEventListener(
    "pagehide",
    (event) => {
      if (!event.persisted) dispose();
    },
    { once: true },
  );
  if (import.meta.hot) import.meta.hot.dispose(dispose);
  resize();
  requestDraw();
}
