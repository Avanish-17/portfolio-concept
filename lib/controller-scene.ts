import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LabelAnchorDef, TourPose, hud, sampleTour } from './rig-math';

export interface ProjectedLabel {
  id: string;
  title: string;
  sub: string;
  anchorX: number;
  anchorY: number;
  boxX: number;
  boxY: number;
  visible: boolean;
}

export interface ControllerRigController {
  updateAtTime: (
    t: number,
    options: {
      explodedOverride: boolean;
      wakeOverride: boolean;
      turntableOverride: boolean;
      orbitAzimuthOffset: number;
      orbitElevationOffset: number;
      turntableAngle: number;
    },
    activeLabels: LabelAnchorDef[],
    viewportWidth: number,
    viewportHeight: number
  ) => ProjectedLabel[];
  resize: (width: number, height: number) => void;
  dispose: () => void;
  isSoftwareGl: boolean;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
}

function makeRoundedControllerShape(width: number, depth: number): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = width * 0.5; // 1.6
  const hd = depth * 0.5; // 0.95
  // Ergonomic controller silhouette with twin grips
  shape.moveTo(-hw * 0.55, -hd * 0.78);
  shape.bezierCurveTo(-hw * 0.95, -hd * 0.78, -hw * 1.04, -hd * 0.25, -hw * 0.98, hd * 0.35);
  shape.bezierCurveTo(-hw * 0.92, hd * 0.92, -hw * 0.62, hd * 1.02, -hw * 0.38, hd * 0.72);
  shape.bezierCurveTo(-hw * 0.22, hd * 0.52, hw * 0.22, hd * 0.52, hw * 0.38, hd * 0.72);
  shape.bezierCurveTo(hw * 0.62, hd * 1.02, hw * 0.92, hd * 0.92, hw * 0.98, hd * 0.35);
  shape.bezierCurveTo(hw * 1.04, -hd * 0.25, hw * 0.95, -hd * 0.78, hw * 0.55, -hd * 0.78);
  shape.bezierCurveTo(hw * 0.2, -hd * 0.84, -hw * 0.2, -hd * 0.84, -hw * 0.55, -hd * 0.78);
  return shape;
}

function createLabelTexture(
  primary: string,
  secondary: string,
  bgHex: string,
  fgHex: string,
  accentHex = '#5b4bff',
  width = 256,
  height = 128,
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, width - 12, height - 12);

  ctx.fillStyle = fgHex;
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(primary, width / 2, secondary ? height * 0.38 : height * 0.5);

  if (secondary) {
    ctx.fillStyle = '#a4b3c8';
    ctx.font = '500 17px "JetBrains Mono", monospace';
    ctx.fillText(secondary, width / 2, height * 0.68);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createRadialShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
  grad.addColorStop(0, 'rgba(15, 27, 45, 0.24)');
  grad.addColorStop(0.55, 'rgba(15, 27, 45, 0.09)');
  grad.addColorStop(1, 'rgba(15, 27, 45, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function hash01(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function createControllerRigScene(
  canvas: HTMLCanvasElement,
  width: number,
  height: number
): ControllerRigController {
  // Detect software WebGL
  const isSoftwareGl = (() => {
    try {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return false;
    }
  })();

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isSoftwareGl,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.setPixelRatio(
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.75)
  );
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  scene.environment = pmremGenerator.fromScene(
    new RoomEnvironment(),
    0.04
  ).texture;
  scene.environmentIntensity = 0.62;
  pmremGenerator.dispose();

  const camera = new THREE.PerspectiveCamera(26, width / height, 0.1, 100);
  camera.position.set(0, 2.8, 8.6);

  // Lighting: shadow-casting key light (2048 PCF soft) that follows the body + pale indigo fill light
  const hemiFill = new THREE.HemisphereLight(0xf4f7fb, 0xd8e2ef, 0.85);
  scene.add(hemiFill);

  const indigoFill = new THREE.DirectionalLight(0xcfd4ff, 0.95);
  indigoFill.position.set(-5, 3, -4);
  scene.add(indigoFill);

  const keyLight = new THREE.DirectionalLight(0xfffcf7, 1.85);
  keyLight.position.set(4.2, 6.8, 4.8);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 20;
  const d = 3.2;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);
  scene.add(keyLight.target);

  // ============================================================================
  // MATERIALS
  // ============================================================================
  const ceramicWhiteMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7f9fc,
    roughness: 0.22,
    metalness: 0.04,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });

  const darkSeamMat = new THREE.MeshStandardMaterial({
    color: 0x0f1b2d,
    roughness: 0.55,
    metalness: 0.25,
  });

  const indigoAccentMat = new THREE.MeshPhysicalMaterial({
    color: 0x5b4bff,
    roughness: 0.28,
    metalness: 0.15,
    clearcoat: 0.6,
  });

  const pcbBoardMat = new THREE.MeshStandardMaterial({
    color: 0x111c2d,
    roughness: 0.42,
    metalness: 0.18,
  });

  const copperTraceMat = new THREE.MeshStandardMaterial({
    color: 0xd98a3c,
    roughness: 0.26,
    metalness: 0.88,
  });

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xc8d3e3,
    roughness: 0.2,
    metalness: 0.9,
  });

  const rubberGripMat = new THREE.MeshStandardMaterial({
    color: 0x1a2639,
    roughness: 0.82,
    metalness: 0.05,
  });

  // Glass window patched with onBeforeCompile so alpha rises with Fresnel (.1 facing, .7 grazing) + soft indigo rim glow
  const glassWindowMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6edf6,
    roughness: 0.08,
    metalness: 0.0,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
    clearcoat: 1.0,
  });

  glassWindowMat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <output_fragment>',
      `
      vec3 viewDir = normalize(vViewPosition);
      float ndotv = clamp(abs(dot(normal, viewDir)), 0.0, 1.0);
      float fresnel = pow(1.0 - ndotv, 2.2);
      vec3 indigoRim = vec3(0.357, 0.294, 1.0);
      outgoingLight = mix(outgoingLight, indigoRim, fresnel * 0.65);
      diffuseColor.a = mix(0.10, 0.70, fresnel);
      #include <output_fragment>
      `
    );
  };

  // ============================================================================
  // STAGE: 5 thin rings with node markers drifting slowly, some dashed + radial shadow
  // ============================================================================
  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(5.8, 3.8),
    new THREE.MeshBasicMaterial({
      map: createRadialShadowTexture(),
      transparent: true,
      depthWrite: false,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -1.35;
  scene.add(shadowPlane);

  const stageRings: { group: THREE.Group; speed: number }[] = [];
  const ringRadii = [1.85, 2.35, 2.85, 3.4, 3.95];
  ringRadii.forEach((radius, idx) => {
    const rGroup = new THREE.Group();
    rGroup.position.y = -1.32 + idx * 0.004;

    const pts: THREE.Vector3[] = [];
    const segs = 96;
    for (let s = 0; s <= segs; s++) {
      const a = (s / segs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    const rGeo = new THREE.BufferGeometry().setFromPoints(pts);

    if (idx % 2 === 1) {
      const dMat = new THREE.LineDashedMaterial({
        color: idx === 1 ? 0x5b4bff : 0xa4b3c8,
        dashSize: 0.14,
        gapSize: 0.1,
        transparent: true,
        opacity: 0.55,
      });
      const line = new THREE.Line(rGeo, dMat);
      line.computeLineDistances();
      rGroup.add(line);
    } else {
      const sMat = new THREE.LineBasicMaterial({
        color: idx === 2 ? 0x5b4bff : 0xc6d3e3,
        transparent: true,
        opacity: idx === 2 ? 0.45 : 0.65,
      });
      rGroup.add(new THREE.Line(rGeo, sMat));
    }

    // Node markers on ring
    const nodeCount = 4 + idx * 2;
    const nodeGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.015, 12);
    const nodeMat = new THREE.MeshBasicMaterial({
      color: idx % 2 === 0 ? 0x5b4bff : 0x5b6f8a,
    });
    for (let n = 0; n < nodeCount; n++) {
      const a = (n / nodeCount) * Math.PI * 2;
      const marker = new THREE.Mesh(nodeGeo, nodeMat);
      marker.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
      rGroup.add(marker);
    }

    stageGroup.add(rGroup);
    stageRings.push({
      group: rGroup,
      speed: (idx % 2 === 0 ? 1 : -1) * (0.04 + idx * 0.012),
    });
  });

  // ============================================================================
  // ROOT CONTROLLER HIERARCHY (3.2 wide, 1.9 deep, 0.9 high)
  // ============================================================================
  const bodyRoot = new THREE.Group();
  scene.add(bodyRoot);

  // 1. TOP SHELL & BOTTOM SHELL (Extrude + Lathe grip caps)
  const controllerShape = makeRoundedControllerShape(3.2, 1.9);

  const topShellGroup = new THREE.Group();
  bodyRoot.add(topShellGroup);

  const topExtrudeGeo = new THREE.ExtrudeGeometry(controllerShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.11,
    bevelSegments: 5,
    curveSegments: 24,
  });
  topExtrudeGeo.rotateX(Math.PI / 2);
  const topShellMesh = new THREE.Mesh(topExtrudeGeo, ceramicWhiteMat);
  topShellMesh.position.y = 0.26;
  topShellMesh.castShadow = !isSoftwareGl;
  topShellMesh.receiveShadow = !isSoftwareGl;
  topShellGroup.add(topShellMesh);

  // Indigo accent band on top shell
  const accentBandShape = makeRoundedControllerShape(2.96, 1.72);
  const accentBandGeo = new THREE.ExtrudeGeometry(accentBandShape, {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
    curveSegments: 20,
  });
  accentBandGeo.rotateX(Math.PI / 2);
  const accentBandMesh = new THREE.Mesh(accentBandGeo, indigoAccentMat);
  accentBandMesh.position.y = 0.14;
  topShellGroup.add(accentBandMesh);

  // Lathe contoured grip domes on top shell
  const lathePts: THREE.Vector2[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    lathePts.push(
      new THREE.Vector2(Math.sin(t * Math.PI * 0.5) * 0.34, (1 - t) * 0.08)
    );
  }
  const bezelLatheGeo = new THREE.LatheGeometry(lathePts, 24);
  const leftBezelCollar = new THREE.Mesh(bezelLatheGeo, darkSeamMat);
  leftBezelCollar.position.set(-0.62, 0.36, 0.18);
  topShellGroup.add(leftBezelCollar);

  const rightBezelCollar = new THREE.Mesh(bezelLatheGeo, darkSeamMat);
  rightBezelCollar.position.set(0.62, 0.36, 0.18);
  topShellGroup.add(rightBezelCollar);

  // Centre PF-1 badge button on top shell
  const centerBtnTex = createLabelTexture(
    'PF-1',
    '',
    '#5b4bff',
    '#ffffff',
    '#ffffff',
    128,
    128,
    maxAniso
  );
  const centerBtnMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.14, 0.06, 24),
    new THREE.MeshStandardMaterial({
      map: centerBtnTex,
      roughness: 0.25,
      metalness: 0.1,
    })
  );
  centerBtnMesh.position.set(0, 0.4, -0.34);
  topShellGroup.add(centerBtnMesh);

  // Shoulder bumpers (L1 / R1)
  const bumperGeo = new THREE.BoxGeometry(0.58, 0.12, 0.18);
  const leftBumper = new THREE.Mesh(bumperGeo, darkSeamMat);
  leftBumper.position.set(-0.92, 0.22, -0.78);
  leftBumper.rotation.y = 0.22;
  topShellGroup.add(leftBumper);

  const rightBumper = new THREE.Mesh(bumperGeo, darkSeamMat);
  rightBumper.position.set(0.92, 0.22, -0.78);
  rightBumper.rotation.y = -0.22;
  topShellGroup.add(rightBumper);

  // BOTTOM SHELL
  const bottomShellGroup = new THREE.Group();
  bodyRoot.add(bottomShellGroup);

  const bottomExtrudeGeo = new THREE.ExtrudeGeometry(controllerShape, {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.11,
    bevelSegments: 5,
    curveSegments: 24,
  });
  bottomExtrudeGeo.rotateX(Math.PI / 2);
  const bottomShellMesh = new THREE.Mesh(bottomExtrudeGeo, ceramicWhiteMat);
  bottomShellMesh.position.y = -0.08;
  bottomShellMesh.castShadow = !isSoftwareGl;
  bottomShellMesh.receiveShadow = !isSoftwareGl;
  bottomShellGroup.add(bottomShellMesh);

  // Dark seam line between shells
  const seamGeo = new THREE.ExtrudeGeometry(
    makeRoundedControllerShape(3.16, 1.86),
    {
      depth: 0.05,
      bevelEnabled: false,
      curveSegments: 20,
    }
  );
  seamGeo.rotateX(Math.PI / 2);
  const seamMesh = new THREE.Mesh(seamGeo, darkSeamMat);
  seamMesh.position.y = -0.02;
  bottomShellGroup.add(seamMesh);

  // 2. GLASS INSPECTION WINDOW (Fresnel shader patched via onBeforeCompile)
  const glassGroup = new THREE.Group();
  bodyRoot.add(glassGroup);

  const glassGeo = new THREE.BoxGeometry(1.18, 0.045, 0.68);
  const glassMesh = new THREE.Mesh(glassGeo, glassWindowMat);
  glassMesh.position.set(0, 0.42, -0.04);
  glassMesh.renderOrder = 10;
  glassGroup.add(glassMesh);

  const glassFrameGeo = new THREE.BoxGeometry(1.24, 0.03, 0.74);
  const glassFrame = new THREE.LineSegments(
    new THREE.EdgesGeometry(glassFrameGeo),
    new THREE.LineBasicMaterial({ color: 0x5b4bff })
  );
  glassFrame.position.set(0, 0.42, -0.04);
  glassGroup.add(glassFrame);

  // 3. CIRCUIT BOARD (dark PCB, extruded copper traces, 2 QFP chips with instanced pins, 6 capacitors, LEDs)
  const boardGroup = new THREE.Group();
  bodyRoot.add(boardGroup);

  const pcbShape = makeRoundedControllerShape(2.65, 1.42);
  const pcbGeo = new THREE.ExtrudeGeometry(pcbShape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 18,
  });
  pcbGeo.rotateX(Math.PI / 2);
  const pcbMesh = new THREE.Mesh(pcbGeo, pcbBoardMat);
  pcbMesh.position.y = 0.06;
  boardGroup.add(pcbMesh);

  // Extruded copper traces on PCB
  const tracePaths: [number, number, number, number][] = [
    [-0.85, -0.35, 0.85, -0.35],
    [-0.75, -0.22, 0.75, -0.22],
    [-0.9, 0.05, 0.9, 0.05],
    [-0.65, 0.25, 0.65, 0.25],
    [-0.42, -0.45, -0.42, 0.38],
    [0.42, -0.45, 0.42, 0.38],
    [0.0, -0.5, 0.0, 0.42],
    [-0.8, -0.1, -0.2, 0.3],
    [0.2, -0.3, 0.8, 0.15],
  ];
  tracePaths.forEach(([x1, z1, x2, z2]) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const traceGeo = new THREE.BoxGeometry(len, 0.012, 0.022);
    const traceMesh = new THREE.Mesh(traceGeo, copperTraceMat);
    traceMesh.position.set((x1 + x2) * 0.5, 0.072, (z1 + z2) * 0.5);
    traceMesh.rotation.y = -Math.atan2(dz, dx);
    boardGroup.add(traceMesh);
  });

  // Two QFP Chips that lift off in EXPERIENCE: GLOBALSTEP and MECH BUDDY
  const chipsGroup = new THREE.Group();
  boardGroup.add(chipsGroup);

  function buildQfpChip(
    label: string,
    dates: string,
    posX: number,
    posZ: number
  ): THREE.Group {
    const cGroup = new THREE.Group();
    cGroup.position.set(posX, 0.11, posZ);

    const chipTex = createLabelTexture(
      label,
      dates,
      '#0f1b2d',
      '#f4f7fb',
      '#5b4bff',
      256,
      128,
      maxAniso
    );
    const bodyGeo = new THREE.BoxGeometry(0.56, 0.065, 0.42);
    const bodyMats = [
      darkSeamMat,
      darkSeamMat,
      new THREE.MeshStandardMaterial({
        map: chipTex,
        roughness: 0.35,
        metalness: 0.15,
      }),
      darkSeamMat,
      darkSeamMat,
      darkSeamMat,
    ];
    const chipMesh = new THREE.Mesh(bodyGeo, bodyMats);
    cGroup.add(chipMesh);

    // Instanced QFP pins around all 4 sides (32 pins per chip)
    const pinGeo = new THREE.BoxGeometry(0.018, 0.022, 0.055);
    const pinsInst = new THREE.InstancedMesh(pinGeo, steelMat, 32);
    const dummy = new THREE.Object3D();
    let pIdx = 0;
    for (let i = 0; i < 8; i++) {
      const offset = -0.21 + (i / 7) * 0.42;
      // North side
      dummy.position.set(offset, -0.015, -0.23);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      pinsInst.setMatrixAt(pIdx++, dummy.matrix);
      // South side
      dummy.position.set(offset, -0.015, 0.23);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      pinsInst.setMatrixAt(pIdx++, dummy.matrix);
    }
    for (let i = 0; i < 8; i++) {
      const offset = -0.15 + (i / 7) * 0.3;
      // West side
      dummy.position.set(-0.3, -0.015, offset);
      dummy.rotation.set(0, Math.PI / 2, 0);
      dummy.updateMatrix();
      pinsInst.setMatrixAt(pIdx++, dummy.matrix);
      // East side
      dummy.position.set(0.3, -0.015, offset);
      dummy.rotation.set(0, Math.PI / 2, 0);
      dummy.updateMatrix();
      pinsInst.setMatrixAt(pIdx++, dummy.matrix);
    }
    pinsInst.instanceMatrix.needsUpdate = true;
    pinsInst.computeBoundingSphere();
    cGroup.add(pinsInst);
    return cGroup;
  }

  const chipGlobalStep = buildQfpChip(
    'GLOBALSTEP',
    'JUL 2026 – PRESENT',
    -0.38,
    -0.08
  );
  chipsGroup.add(chipGlobalStep);

  const chipMechBuddy = buildQfpChip(
    'MECH BUDDY',
    '2023–24 · FEB–APR 25',
    0.38,
    -0.08
  );
  chipsGroup.add(chipMechBuddy);

  // 6 Capacitors as small cylinders on the PCB
  const capBodyGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.11, 16);
  const capTopGeo = new THREE.CylinderGeometry(0.038, 0.038, 0.01, 16);
  const capPositions: [number, number][] = [
    [-0.88, -0.28],
    [-0.88, -0.1],
    [-0.78, -0.36],
    [0.88, -0.28],
    [0.88, -0.1],
    [0.78, -0.36],
  ];
  capPositions.forEach(([cx, cz]) => {
    const cap = new THREE.Mesh(capBodyGeo, darkSeamMat);
    cap.position.set(cx, 0.115, cz);
    const capTop = new THREE.Mesh(capTopGeo, steelMat);
    capTop.position.y = 0.055;
    cap.add(capTop);
    boardGroup.add(cap);
  });

  // Status LEDs on PCB (2 green #16a37f, 1 coral #ff5a3c blinking at 1.4 Hz)
  const ledGeo = new THREE.BoxGeometry(0.055, 0.03, 0.035);
  const greenLedMat = new THREE.MeshStandardMaterial({
    color: 0x16a37f,
    emissive: 0x16a37f,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const coralLedMat = new THREE.MeshStandardMaterial({
    color: 0xff5a3c,
    emissive: 0xff5a3c,
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });
  const led1 = new THREE.Mesh(ledGeo, greenLedMat);
  led1.position.set(-0.14, 0.08, -0.46);
  boardGroup.add(led1);

  const led2 = new THREE.Mesh(ledGeo, greenLedMat);
  led2.position.set(0.0, 0.08, -0.46);
  boardGroup.add(led2);

  const ledCoral = new THREE.Mesh(ledGeo, coralLedMat);
  ledCoral.position.set(0.14, 0.08, -0.46);
  boardGroup.add(ledCoral);

  // 4. THUMBSTICKS (2 thumbsticks: dark base, ring gate, steel shaft, rubber cap with grip dots)
  function buildThumbstick(posX: number, posZ: number): THREE.Group {
    const sGroup = new THREE.Group();
    sGroup.position.set(posX, 0.22, posZ);

    // Dark dome base
    const baseDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
      darkSeamMat
    );
    sGroup.add(baseDome);

    // Ring gate
    const gateRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.25, 0.024, 12, 28),
      indigoAccentMat
    );
    gateRing.rotation.x = Math.PI / 2;
    gateRing.position.y = 0.06;
    sGroup.add(gateRing);

    // Steel shaft
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.065, 0.26, 16),
      steelMat
    );
    shaft.position.y = 0.2;
    sGroup.add(shaft);

    // Rubber cap
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.18, 0.075, 24),
      rubberGripMat
    );
    cap.position.y = 0.34;
    sGroup.add(cap);

    // Grip dots around rubber cap rim (16 dots)
    const dotGeo = new THREE.SphereGeometry(0.016, 8, 8);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const dot = new THREE.Mesh(dotGeo, indigoAccentMat);
      dot.position.set(Math.cos(a) * 0.175, 0.38, Math.sin(a) * 0.175);
      sGroup.add(dot);
    }

    return sGroup;
  }

  const stickLeft = buildThumbstick(-0.62, 0.18);
  bodyRoot.add(stickLeft);

  const stickRight = buildThumbstick(0.62, 0.18);
  bodyRoot.add(stickRight);

  // 5. BUTTONS: 4 Face Keycaps (JS, REACT, NODE, PY) + 4-way D-pad (DOCKER, GIT, MONGO, FIGMA)
  const faceButtonsGroup = new THREE.Group();
  faceButtonsGroup.position.set(0.92, 0.36, -0.22);
  bodyRoot.add(faceButtonsGroup);

  const keycapDefs: {
    label: string;
    dx: number;
    dz: number;
  }[] = [
    { label: 'JS', dx: 0, dz: -0.21 },
    { label: 'REACT', dx: 0.21, dz: 0 },
    { label: 'NODE', dx: 0, dz: 0.21 },
    { label: 'PY', dx: -0.21, dz: 0 },
  ];

  const faceKeycapMeshes: { mesh: THREE.Mesh; dx: number; dz: number }[] = [];
  keycapDefs.forEach(({ label, dx, dz }) => {
    const tex = createLabelTexture(
      label,
      '',
      '#f7f9fc',
      '#0f1b2d',
      '#5b4bff',
      128,
      128,
      maxAniso
    );
    const capGeo = new THREE.CylinderGeometry(0.095, 0.108, 0.08, 24);
    const capMat = new THREE.MeshPhysicalMaterial({
      map: tex,
      roughness: 0.2,
      metalness: 0.05,
      clearcoat: 0.85,
    });
    const mesh = new THREE.Mesh(capGeo, capMat);
    mesh.position.set(dx, 0, dz);
    faceButtonsGroup.add(mesh);
    faceKeycapMeshes.push({ mesh, dx, dz });
  });

  // 4-Way D-Pad that splits into 4 arrows (DOCKER, GIT, MONGO, FIGMA)
  const dpadGroup = new THREE.Group();
  dpadGroup.position.set(-0.92, 0.36, -0.22);
  bodyRoot.add(dpadGroup);

  const dpadDefs: {
    label: string;
    dx: number;
    dz: number;
  }[] = [
    { label: 'DOCKER', dx: 0, dz: -0.17 },
    { label: 'GIT', dx: 0.17, dz: 0 },
    { label: 'MONGO', dx: 0, dz: 0.17 },
    { label: 'FIGMA', dx: -0.17, dz: 0 },
  ];

  const dpadArrowMeshes: { mesh: THREE.Mesh; dx: number; dz: number }[] = [];
  dpadDefs.forEach(({ label, dx, dz }) => {
    const tex = createLabelTexture(
      label,
      '',
      '#0f1b2d',
      '#f4f7fb',
      '#5b4bff',
      128,
      128,
      maxAniso
    );
    const arrowGeo = new THREE.BoxGeometry(0.14, 0.07, 0.14);
    const arrowMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.3,
      metalness: 0.15,
    });
    const mesh = new THREE.Mesh(arrowGeo, arrowMat);
    mesh.position.set(dx, 0, dz);
    dpadGroup.add(mesh);
    dpadArrowMeshes.push({ mesh, dx, dz });
  });

  // 6. CABLE: 3-stage telescoping sleeve ending in a USB-C plug with a flap
  const cableGroup = new THREE.Group();
  cableGroup.position.set(0, 0.08, -0.82);
  bodyRoot.add(cableGroup);

  const stage1Sleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.12, 0.36, 20),
    darkSeamMat
  );
  stage1Sleeve.rotation.x = Math.PI / 2;
  cableGroup.add(stage1Sleeve);

  const stage2Sleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.095, 0.38, 20),
    indigoAccentMat
  );
  stage2Sleeve.rotation.x = Math.PI / 2;
  cableGroup.add(stage2Sleeve);

  const stage3Sleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.075, 0.4, 20),
    darkSeamMat
  );
  stage3Sleeve.rotation.x = Math.PI / 2;
  cableGroup.add(stage3Sleeve);

  const usbPlugGroup = new THREE.Group();
  cableGroup.add(usbPlugGroup);

  const usbHousing = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.1, 0.24),
    darkSeamMat
  );
  usbPlugGroup.add(usbHousing);

  const usbTip = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.045, 0.14),
    steelMat
  );
  usbTip.position.z = -0.18;
  usbPlugGroup.add(usbTip);

  // Hinged port flap on the controller rear / USB-C assembly
  const portFlapPivot = new THREE.Group();
  portFlapPivot.position.set(0, 0.07, -0.12);
  usbPlugGroup.add(portFlapPivot);

  const portFlapMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.025, 0.16),
    indigoAccentMat
  );
  portFlapMesh.position.set(0, 0, -0.06);
  portFlapPivot.add(portFlapMesh);

  // 7. BATTERY: slim cell with a 10-segment indicator that matches TEST RUN cells
  const batteryGroup = new THREE.Group();
  batteryGroup.position.set(0, -0.05, 0.18);
  bodyRoot.add(batteryGroup);

  const batteryCellMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.08, 0.44),
    darkSeamMat
  );
  batteryGroup.add(batteryCellMesh);

  const batterySegmentMats: THREE.MeshStandardMaterial[] = [];
  const segGeo = new THREE.BoxGeometry(0.068, 0.02, 0.26);
  for (let i = 0; i < 10; i++) {
    const sMat = new THREE.MeshStandardMaterial({
      color: 0x16a37f,
      emissive: 0x16a37f,
      emissiveIntensity: 0.9,
      roughness: 0.25,
    });
    batterySegmentMats.push(sMat);
    const sMesh = new THREE.Mesh(segGeo, sMat);
    sMesh.position.set(-0.38 + i * 0.084, 0.045, 0);
    batteryGroup.add(sMesh);
  }

  // 8. DETAIL: 300 instanced screws and rivets placed by hash for natural variation
  const SCREW_COUNT = 300;
  const screwGeo = new THREE.CylinderGeometry(0.018, 0.014, 0.04, 8);
  const screwsInst = new THREE.InstancedMesh(screwGeo, steelMat, SCREW_COUNT);
  screwsInst.frustumCulled = false;
  bodyRoot.add(screwsInst);

  const screwBaseData: {
    x: number;
    y: number;
    z: number;
    nx: number;
    ny: number;
    nz: number;
    scale: number;
  }[] = [];

  for (let i = 0; i < SCREW_COUNT; i++) {
    const h1 = hash01(i * 3 + 1);
    const h2 = hash01(i * 3 + 2);
    const h3 = hash01(i * 3 + 3);
    const angle = h1 * Math.PI * 2;
    const radX = 0.4 + h2 * 1.15;
    const radZ = 0.25 + h2 * 0.62;
    const x = Math.cos(angle) * radX;
    const z = Math.sin(angle) * radZ;
    const topSide = i % 2 === 0 ? 1 : -1;
    const y = topSide * (0.12 + h3 * 0.16);
    const len = Math.hypot(x, y, z) || 1;
    screwBaseData.push({
      x,
      y,
      z,
      nx: x / len,
      ny: topSide * (0.65 + h3 * 0.5),
      nz: z / len,
      scale: 0.85 + h3 * 0.3,
    });
  }

  // 9. WAKE: 90 instanced bubbles/sparks streaming from the cable end
  const WAKE_COUNT = 90;
  const wakeGeo = new THREE.OctahedronGeometry(0.032, 1);
  const wakeMat = new THREE.MeshBasicMaterial({
    color: 0x5b4bff,
    transparent: true,
    opacity: 0.72,
  });
  const wakeInst = new THREE.InstancedMesh(wakeGeo, wakeMat, WAKE_COUNT);
  wakeInst.frustumCulled = false;
  bodyRoot.add(wakeInst);

  // ============================================================================
  // 3D LABEL ANCHOR OBJECTS
  // ============================================================================
  const anchors: Record<LabelAnchorDef['anchorKey'], THREE.Object3D> = {
    bodyCenter: new THREE.Object3D(),
    topShell: new THREE.Object3D(),
    bottomShell: new THREE.Object3D(),
    glassWindow: new THREE.Object3D(),
    batteryUnit: new THREE.Object3D(),
    chipGlobalStep: new THREE.Object3D(),
    chipMechBuddy: new THREE.Object3D(),
    pcbTraces: new THREE.Object3D(),
    ledCluster: new THREE.Object3D(),
    stickLeft: new THREE.Object3D(),
    stickRight: new THREE.Object3D(),
    btnCluster: new THREE.Object3D(),
    dpadCluster: new THREE.Object3D(),
    usbPlug: new THREE.Object3D(),
    cableSleeve: new THREE.Object3D(),
  };

  anchors.bodyCenter.position.set(0, 0.15, 0);
  bodyRoot.add(anchors.bodyCenter);

  anchors.topShell.position.set(0, 0.35, -0.15);
  topShellGroup.add(anchors.topShell);

  anchors.bottomShell.position.set(-0.55, -0.18, 0.25);
  bottomShellGroup.add(anchors.bottomShell);

  anchors.glassWindow.position.set(0.25, 0.44, -0.04);
  glassGroup.add(anchors.glassWindow);

  anchors.batteryUnit.position.set(0.25, 0.02, 0.18);
  batteryGroup.add(anchors.batteryUnit);

  anchors.chipGlobalStep.position.set(0, 0.05, 0);
  chipGlobalStep.add(anchors.chipGlobalStep);

  anchors.chipMechBuddy.position.set(0, 0.05, 0);
  chipMechBuddy.add(anchors.chipMechBuddy);

  anchors.pcbTraces.position.set(-0.55, 0.08, 0.25);
  boardGroup.add(anchors.pcbTraces);

  anchors.ledCluster.position.set(0.0, 0.09, -0.46);
  boardGroup.add(anchors.ledCluster);

  anchors.stickLeft.position.set(0, 0.38, 0);
  stickLeft.add(anchors.stickLeft);

  anchors.stickRight.position.set(0, 0.38, 0);
  stickRight.add(anchors.stickRight);

  anchors.btnCluster.position.set(0, 0.06, 0);
  faceButtonsGroup.add(anchors.btnCluster);

  anchors.dpadCluster.position.set(0, 0.06, 0);
  dpadGroup.add(anchors.dpadCluster);

  anchors.usbPlug.position.set(0, 0.05, -0.12);
  usbPlugGroup.add(anchors.usbPlug);

  anchors.cableSleeve.position.set(0, 0.05, -0.35);
  cableGroup.add(anchors.cableSleeve);

  // Pre-allocated scratch helpers (zero GC in loop)
  const _dummy = new THREE.Object3D();
  const _worldPos = new THREE.Vector3();
  const _camTarget = new THREE.Vector3();

  function updateAtTime(
    t: number,
    options: {
      explodedOverride: boolean;
      wakeOverride: boolean;
      turntableOverride: boolean;
      orbitAzimuthOffset: number;
      orbitElevationOffset: number;
      turntableAngle: number;
    },
    activeLabels: LabelAnchorDef[],
    viewportWidth: number,
    viewportHeight: number
  ): ProjectedLabel[] {
    const pose: TourPose = sampleTour(t);
    const telemetry = hud(t);

    const explodeBoost = options.explodedOverride ? 0.55 : 0;
    const scatter = Math.max(pose.teardownScatter, explodeBoost);

    // 1. Whole controller body pose
    bodyRoot.position.set(0, pose.bodyY, 0);
    bodyRoot.rotation.set(
      pose.bodyRotX,
      pose.bodyRotY + (options.turntableOverride ? options.turntableAngle : 0),
      pose.bodyRotZ
    );

    // 2. Top shell & Bottom shell
    topShellGroup.position.set(
      0,
      pose.topShellLift + scatter * 0.65,
      -pose.topShellLift * 0.35
    );
    topShellGroup.rotation.x = pose.topShellTilt - scatter * 0.25;

    bottomShellGroup.position.set(0, pose.bottomShellDrop - scatter * 0.55, 0);

    // 3. Glass window
    glassGroup.position.set(0, pose.glassLift + scatter * 0.9, 0);

    // 4. Circuit board & QFP chips
    boardGroup.position.set(
      0,
      pose.boardLiftY + scatter * 0.2,
      pose.boardSlideZ + scatter * 0.45
    );
    boardGroup.rotation.x = pose.boardTiltX;

    chipGlobalStep.position.set(
      -0.38 - scatter * 0.25,
      0.11 + pose.chipsLiftY + scatter * 0.4,
      -0.08
    );
    chipMechBuddy.position.set(
      0.38 + scatter * 0.25,
      0.11 + pose.chipsLiftY + scatter * 0.4,
      -0.08
    );

    // Coral LED 1.4 Hz blink
    coralLedMat.emissiveIntensity = telemetry.ledBlinkOn ? 1.8 : 0.12;

    // 5. Thumbsticks unscrew and rise
    const stickHeight = 0.22 + pose.sticksRiseY + scatter * 0.7;
    stickLeft.position.set(-0.62 - scatter * 0.3, stickHeight, 0.18);
    stickLeft.rotation.y = pose.sticksSpinY;

    stickRight.position.set(0.62 + scatter * 0.3, stickHeight, 0.18);
    stickRight.rotation.y = -pose.sticksSpinY;

    // 6. Face buttons pop out & D-pad splits into 4 arrows
    const btnPop = pose.faceButtonsPopY + scatter * 0.65;
    const btnSpread = 1 + pose.faceButtonsSpread + scatter * 0.8;
    faceButtonsGroup.position.set(0.92, 0.36 + btnPop, -0.22);
    faceKeycapMeshes.forEach(({ mesh, dx, dz }) => {
      mesh.position.set(dx * btnSpread, 0, dz * btnSpread);
    });

    const dpadPop = pose.dpadPopY + scatter * 0.65;
    const dpadSpread = 1 + pose.dpadSplitSpread * 1.4 + scatter * 0.9;
    dpadGroup.position.set(-0.92, 0.36 + dpadPop, -0.22);
    dpadArrowMeshes.forEach(({ mesh, dx, dz }) => {
      mesh.position.set(dx * dpadSpread, 0, dz * dpadSpread);
    });

    // 7. 3-stage telescoping USB-C cable & port flap
    const ext = Math.max(pose.cableExtendZ, scatter * 0.85);
    stage1Sleeve.position.set(0, 0, -0.18 - ext * 0.22);
    stage2Sleeve.position.set(0, 0, -0.28 - ext * 0.55);
    stage3Sleeve.position.set(0, 0, -0.38 - ext * 0.9);
    usbPlugGroup.position.set(0, 0, -0.58 - ext * 1.25);
    portFlapPivot.rotation.x = pose.portFlapAngle;

    // 8. Battery slide & 10-segment indicator matching TEST RUN cells
    batteryGroup.position.set(
      pose.batterySlideX + scatter * 0.75,
      -0.05 - scatter * 0.25,
      0.18
    );
    for (let i = 0; i < 10; i++) {
      const cellState = telemetry.testRunCells[i];
      const mat = batterySegmentMats[i];
      if (cellState === 'PASS') {
        mat.color.setHex(0x16a37f);
        mat.emissive.setHex(0x16a37f);
        mat.emissiveIntensity = 0.95;
      } else if (cellState === 'FAIL') {
        mat.color.setHex(0xff5a3c);
        mat.emissive.setHex(0xff5a3c);
        mat.emissiveIntensity = 1.1;
      } else {
        mat.color.setHex(0x5b6f8a);
        mat.emissive.setHex(0x0f1b2d);
        mat.emissiveIntensity = 0.15;
      }
    }

    // 9. 300 Instanced Screws
    const screwExplode = Math.max(pose.screwsExplode, scatter * 1.1);
    for (let i = 0; i < SCREW_COUNT; i++) {
      const s = screwBaseData[i];
      _dummy.position.set(
        s.x + s.nx * screwExplode * 0.95,
        s.y + s.ny * screwExplode * 1.1,
        s.z + s.nz * screwExplode * 0.95
      );
      _dummy.rotation.set(
        screwExplode * 3.0 * (i % 2 === 0 ? 1 : -1),
        t * 1.5 + i,
        0
      );
      _dummy.scale.setScalar(s.scale);
      _dummy.updateMatrix();
      screwsInst.setMatrixAt(i, _dummy.matrix);
    }
    screwsInst.instanceMatrix.needsUpdate = true;

    // 10. 90 Instanced Wake Particles streaming from cable end
    const wakeVisible = options.wakeOverride && pose.wakeActive > 0.05;
    wakeInst.visible = wakeVisible;
    if (wakeVisible) {
      const cableTipZ = -0.82 + usbPlugGroup.position.z - 0.2;
      for (let i = 0; i < WAKE_COUNT; i++) {
        const phase = ((t * 1.35 + i / WAKE_COUNT) % 1 + 1) % 1;
        const spreadAngle = i * 2.39996;
        const radius = (0.04 + phase * 0.48) * (0.4 + hash01(i * 7) * 0.6);
        _dummy.position.set(
          Math.cos(spreadAngle + t * 1.2) * radius,
          0.08 + Math.sin(spreadAngle + t * 1.5) * radius * 0.6,
          cableTipZ - phase * 2.1
        );
        const s = (1 - phase) * 0.95 * pose.wakeActive;
        _dummy.scale.setScalar(Math.max(0.001, s));
        _dummy.rotation.set(t * 2 + i, t * 1.5, i);
        _dummy.updateMatrix();
        wakeInst.setMatrixAt(i, _dummy.matrix);
      }
      wakeInst.instanceMatrix.needsUpdate = true;
    }

    // 11. Stage rings slow deterministic drift
    stageRings.forEach((r) => {
      r.group.rotation.y = t * r.speed;
    });

    // 12. Camera spherical coordinates + manual orbit offsets
    const az = pose.camAzimuth + options.orbitAzimuthOffset;
    const el = Math.max(
      -0.15,
      Math.min(1.25, pose.camElevation + options.orbitElevationOffset)
    );
    const dist = pose.camDistance;

    _camTarget.set(0, pose.camTargetY, pose.camTargetZ);
    camera.position.set(
      _camTarget.x + Math.sin(az) * Math.cos(el) * dist,
      _camTarget.y + Math.sin(el) * dist,
      _camTarget.z + Math.cos(az) * Math.cos(el) * dist
    );
    camera.lookAt(_camTarget);

    // Key light follows the body
    keyLight.position.set(
      bodyRoot.position.x + 4.2,
      bodyRoot.position.y + 6.8,
      bodyRoot.position.z + 4.8
    );
    keyLight.target.position.copy(bodyRoot.position);

    // Render scene
    bodyRoot.updateMatrixWorld(true);
    renderer.render(scene, camera);

    // Project 3D label anchors to 2D screen coordinates within central HUD-free safe corridor
    const minSafeX = viewportWidth * 0.32;
    const maxSafeX = viewportWidth * 0.68;
    const minSafeY = viewportHeight * 0.16;
    const maxSafeY = viewportHeight * 0.52;

    return activeLabels.map((lbl, idx) => {
      const anchorObj = anchors[lbl.anchorKey] || anchors.bodyCenter;
      anchorObj.getWorldPosition(_worldPos);
      _worldPos.project(camera);

      const anchorX = (_worldPos.x * 0.5 + 0.5) * viewportWidth;
      const anchorY = (-_worldPos.y * 0.5 + 0.5) * viewportHeight;
      const scaleFactor = Math.min(viewportWidth / 1280, viewportHeight / 720);
      const rawBoxX = anchorX + lbl.screenOffset[0] * scaleFactor;
      const rawBoxY = anchorY + lbl.screenOffset[1] * scaleFactor;

      const boxX = Math.max(minSafeX, Math.min(maxSafeX, rawBoxX));
      // Stagger vertical slots slightly so labels never stack on each other
      const slotY = minSafeY + (idx % 2) * 58 * scaleFactor;
      const boxY = Math.max(
        slotY,
        Math.min(maxSafeY - (idx >= 2 ? 0 : 45 * scaleFactor), rawBoxY)
      );

      return {
        id: lbl.id,
        title: lbl.title,
        sub: lbl.sub,
        anchorX,
        anchorY,
        boxX,
        boxY,
        visible: _worldPos.z < 1.0,
      };
    });
  }

  function resize(w: number, h: number) {
    camera.aspect = Math.max(0.1, w / Math.max(1, h));
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  function dispose() {
    renderer.dispose();
  }

  return {
    updateAtTime,
    resize,
    dispose,
    isSoftwareGl,
    renderer,
    scene,
    camera,
  };
}
