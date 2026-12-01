import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Layers,
  RotateCw,
  ShoppingBag,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import { FinishVariant, SHOE_PRODUCTS, ShoeProduct } from '../data/products';
import { buildShoePairModel, BuiltShoeLayers } from '../three/shoeBuilder';
import { createRadialContactShadowTexture, createTravertineTexture } from '../three/shoeTextures';
import { createGlitterField, GlitterField } from '../three/glitterParticles';

type CameraPreset = 'carousel' | 'closeup' | 'profile' | 'overhead';

const CAROUSEL_RADIUS = 2.65;

const PRESET_CONFIGS: Record<
  'carousel' | 'solo',
  Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number]; label: string }>
> = {
  carousel: {
    carousel: { pos: [0.28, 1.48, 5.25], target: [0, 0.22, 1.75], label: 'Garden Ring' },
    closeup: { pos: [0.95, 0.92, 4.15], target: [0, 0.16, CAROUSEL_RADIUS], label: 'Close-Up' },
    profile: { pos: [1.95, 0.56, CAROUSEL_RADIUS + 0.12], target: [0, 0.14, CAROUSEL_RADIUS], label: 'Side Profile' },
    overhead: { pos: [0.0, 3.15, CAROUSEL_RADIUS + 0.55], target: [0, 0.10, CAROUSEL_RADIUS], label: 'Overhead' },
  },
  solo: {
    carousel: { pos: [1.55, 1.15, 1.85], target: [0, 0.15, 0], label: '3/4 View' },
    closeup: { pos: [0.85, 0.65, 1.08], target: [0.16, 0.15, 0.16], label: 'Macro Zoom' },
    profile: { pos: [2.15, 0.48, 0.08], target: [0, 0.14, 0], label: 'Side Profile' },
    overhead: { pos: [0.02, 2.20, 0.40], target: [0, 0.10, 0], label: 'Overhead' },
  },
};

interface LiveShoeStageProps {
  mode?: 'carousel' | 'solo';
  product: ShoeProduct;
  selectedVariant: FinishVariant;
  onSelectProduct?: (product: ShoeProduct) => void;
  onSelectVariant: (variant: FinishVariant) => void;
  onQuickAddActive?: (product: ShoeProduct) => void;
  fallbackImage?: string;
  heightClass?: string;
  burstTrigger?: number;
}

export default function LiveShoeStage({
  mode = 'solo',
  product,
  selectedVariant,
  onSelectProduct,
  onSelectVariant,
  onQuickAddActive,
  fallbackImage,
  heightClass = 'h-[480px] sm:h-[560px]',
  burstTrigger = 0,
}: LiveShoeStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [controlsOpen, setControlsOpen] = useState(true);
  const [activePreset, setActivePreset] = useState<CameraPreset>(
    mode === 'carousel' ? 'closeup' : 'carousel'
  );
  const [autoSpin, setAutoSpin] = useState(mode === 'solo');
  const [exploded, setExploded] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const isSoftwareGlCachedRef = useRef(false);
  const autoSpinRef = useRef(autoSpin);
  const explodedTargetRef = useRef(0);
  const onSelectProductRef = useRef(onSelectProduct);
  onSelectProductRef.current = onSelectProduct;

  const activeIndex = Math.max(
    0,
    SHOE_PRODUCTS.findIndex((p) => p.id === product.id)
  );
  const targetCarouselAngleRef = useRef(
    -(activeIndex / SHOE_PRODUCTS.length) * Math.PI * 2
  );

  const presetMap = PRESET_CONFIGS[mode];
  const initialCam = mode === 'carousel' ? presetMap.closeup : presetMap.carousel;

  const presetTargetRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(...initialCam.pos),
    target: new THREE.Vector3(...initialCam.target),
  });

  const sceneRefs = useRef<{
    scene: THREE.Scene;
    carouselGroup: THREE.Group;
    soloContainer: THREE.Group;
    shoeEntries: Array<{
      product: ShoeProduct;
      slotGroup: THREE.Group;
      shoeContainer: THREE.Group;
      built: BuiltShoeLayers;
      pedestalMat: THREE.MeshPhysicalMaterial;
    }>;
    glitter: GlitterField;
    anisotropy: number;
    requestTapHop: () => void;
    controls: OrbitControls;
    camera: THREE.PerspectiveCamera;
  } | null>(null);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
    if (sceneRefs.current && mode === 'solo') {
      sceneRefs.current.controls.autoRotate = autoSpin && !isSoftwareGlCachedRef.current;
    }
  }, [autoSpin, mode]);

  useEffect(() => {
    explodedTargetRef.current = exploded ? 1 : 0;
  }, [exploded]);

  useEffect(() => {
    const idx = Math.max(
      0,
      SHOE_PRODUCTS.findIndex((p) => p.id === product.id)
    );
    const nextAngle = -(idx / SHOE_PRODUCTS.length) * Math.PI * 2;
    // Shortest angular path
    const curr = targetCarouselAngleRef.current;
    const diff = Math.atan2(Math.sin(nextAngle - curr), Math.cos(nextAngle - curr));
    targetCarouselAngleRef.current = curr + diff;
  }, [product.id]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();
    isSoftwareGlCachedRef.current = isSoftwareGl;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const rect = container.getBoundingClientRect();
    const width = Math.max(320, rect.width);
    const height = Math.max(320, rect.height);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';

    const scene = new THREE.Scene();
    // Luminous blush-sage conservatory sky horizon
    const bgHex = mode === 'carousel' ? 0xf7e9ed : 0xf9eff1;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, mode === 'carousel' ? 0.065 : 0.055);

    const camera = new THREE.PerspectiveCamera(mode === 'carousel' ? 36 : 35, width / height, 0.1, 45);
    camera.position.set(...initialCam.pos);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-point sunlit botanical conservatory lighting
    const hemiLight = new THREE.HemisphereLight(0xfff1f4, 0x8f9a58, 0.96);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4dd, 2.05);
    keyLight.position.set(3.5, 5.2, 4.8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    const d = mode === 'carousel' ? 4.5 : 2.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf8b9ca, 1.15);
    rimLight.position.set(-4.0, 2.8, -3.5);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softboxPink = new THREE.RectAreaLight(0xffdae5, 1.8, 4.0, 2.2);
      softboxPink.position.set(-3.2, 2.4, 3.6);
      softboxPink.lookAt(0, 0.25, mode === 'carousel' ? CAROUSEL_RADIUS : 0);
      scene.add(softboxPink);

      const softboxGold = new THREE.RectAreaLight(0xfff0be, 1.5, 3.5, 2.0);
      softboxGold.position.set(3.0, 2.6, 1.2);
      softboxGold.lookAt(0, 0.25, mode === 'carousel' ? CAROUSEL_RADIUS : 0);
      scene.add(softboxGold);
    }

    const anisotropy = renderer.capabilities.getMaxAnisotropy();
    const disposables: Array<{ dispose: () => void }> = [];

    const travertineTex = createTravertineTexture(anisotropy);
    const travertineMat = new THREE.MeshStandardMaterial({
      map: travertineTex,
      roughness: 0.40,
      metalness: 0.04,
    });
    const brassTrimMat = new THREE.MeshPhysicalMaterial({
      color: 0xeac558,
      metalness: 0.94,
      roughness: 0.18,
      anisotropy: 0.7,
    });
    const sageVelvetMat = new THREE.MeshPhysicalMaterial({
      color: 0x8f9b56,
      roughness: 0.84,
      metalness: 0.02,
      sheen: 0.85,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color(0xcfd899),
    });
    const contactTex = createRadialContactShadowTexture();
    const contactMat = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.42,
    });
    const petalGeo = new THREE.SphereGeometry(0.048, 12, 10);
    petalGeo.scale(1.25, 0.16, 0.78);
    const petalMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4b6c6,
      roughness: 0.62,
      sheen: 0.5,
      sheenColor: new THREE.Color(0xffe9ef),
    });
    const leafGeo = new THREE.SphereGeometry(0.058, 12, 10);
    leafGeo.scale(1.65, 0.14, 0.58);
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x778643,
      roughness: 0.68,
    });

    disposables.push(
      travertineTex,
      travertineMat,
      brassTrimMat,
      sageVelvetMat,
      contactTex,
      contactMat,
      petalGeo,
      petalMat,
      leafGeo,
      leafMat
    );

    // Botanical Studio Floor
    const floorGeo = new THREE.CircleGeometry(18, 64);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xf4e3e7,
      roughness: 0.92,
      metalness: 0.0,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.38;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);
    disposables.push(floorGeo, floorMat);

    const carouselGroup = new THREE.Group();
    const soloContainer = new THREE.Group();
    const shoeEntries: Array<{
      product: ShoeProduct;
      slotGroup: THREE.Group;
      shoeContainer: THREE.Group;
      built: BuiltShoeLayers;
      pedestalMat: THREE.MeshPhysicalMaterial;
    }> = [];

    if (mode === 'carousel') {
      scene.add(carouselGroup);

      // Grand Central Botanical Conservatory Gazebo Ring & Arched Trellis Pillars
      const centerRingGeo = new THREE.CylinderGeometry(3.75, 3.85, 0.22, 72);
      const centerRing = new THREE.Mesh(centerRingGeo, sageVelvetMat);
      centerRing.position.y = -0.27;
      centerRing.receiveShadow = true;
      carouselGroup.add(centerRing);

      const outerGoldRingGeo = new THREE.TorusGeometry(3.77, 0.022, 14, 96);
      outerGoldRingGeo.rotateX(Math.PI / 2);
      const outerGoldRing = new THREE.Mesh(outerGoldRingGeo, brassTrimMat);
      outerGoldRing.position.y = -0.16;
      carouselGroup.add(outerGoldRing);

      // Central floral centerpiece dome with gold spire & rosebuds
      const centerPlinthGeo = new THREE.CylinderGeometry(0.92, 1.05, 0.34, 48);
      const centerPlinth = new THREE.Mesh(centerPlinthGeo, travertineMat);
      centerPlinth.position.y = 0.01;
      centerPlinth.receiveShadow = true;
      carouselGroup.add(centerPlinth);

      const archMat = new THREE.MeshPhysicalMaterial({
        color: 0xe6c155,
        metalness: 0.88,
        roughness: 0.24,
      });
      disposables.push(centerRingGeo, outerGoldRingGeo, centerPlinthGeo, archMat);

      for (let a = 0; a < 4; a++) {
        const ang = (a / 4) * Math.PI * 2;
        const archCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(Math.cos(ang) * 0.78, 0.16, Math.sin(ang) * 0.78),
          new THREE.Vector3(Math.cos(ang) * 0.45, 1.25, Math.sin(ang) * 0.45),
          new THREE.Vector3(0, 1.72, 0),
        ]);
        const archGeo = new THREE.TubeGeometry(archCurve, 24, 0.014, 8, false);
        const archMesh = new THREE.Mesh(archGeo, archMat);
        carouselGroup.add(archMesh);
        disposables.push(archGeo);
      }

      // Arrange all 7 shoes on individual travertine + rose-rimmed plinths around the carousel
      const slotPlinthGeo = new THREE.CylinderGeometry(0.95, 1.0, 0.16, 48);
      const slotTrimGeo = new THREE.TorusGeometry(0.97, 0.014, 12, 56);
      slotTrimGeo.rotateX(Math.PI / 2);
      const slotContactGeo = new THREE.PlaneGeometry(1.65, 1.65);
      slotContactGeo.rotateX(-Math.PI / 2);
      disposables.push(slotPlinthGeo, slotTrimGeo, slotContactGeo);

      SHOE_PRODUCTS.forEach((p, idx) => {
        const theta = (idx / SHOE_PRODUCTS.length) * Math.PI * 2;
        const slotGroup = new THREE.Group();
        slotGroup.position.set(
          Math.sin(theta) * CAROUSEL_RADIUS,
          0,
          Math.cos(theta) * CAROUSEL_RADIUS
        );
        slotGroup.rotation.y = theta;

        const baseMat = new THREE.MeshPhysicalMaterial({
          color: p.id === product.id ? 0xfbe0e7 : 0xf4ead8,
          roughness: 0.46,
          metalness: 0.04,
          sheen: 0.35,
        });
        disposables.push(baseMat);

        const slotPlinth = new THREE.Mesh(slotPlinthGeo, baseMat);
        slotPlinth.position.y = -0.08;
        slotPlinth.receiveShadow = true;
        slotPlinth.userData.productId = p.id;
        slotGroup.add(slotPlinth);

        const slotTrim = new THREE.Mesh(slotTrimGeo, brassTrimMat);
        slotTrim.position.y = -0.155;
        slotGroup.add(slotTrim);

        const contactPlane = new THREE.Mesh(slotContactGeo, contactMat);
        contactPlane.position.y = 0.004;
        slotGroup.add(contactPlane);

        // Scatter 2 botanical petals & 1 sage leaf per shoe pedestal
        const p1 = new THREE.Mesh(petalGeo, petalMat);
        p1.position.set(-0.68, 0.006, 0.44);
        p1.rotation.y = 0.5;
        const p2 = new THREE.Mesh(petalGeo, petalMat);
        p2.position.set(0.65, 0.006, -0.46);
        p2.rotation.y = -0.8;
        const l1 = new THREE.Mesh(leafGeo, leafMat);
        l1.position.set(-0.76, 0.006, 0.28);
        l1.rotation.y = 1.1;
        slotGroup.add(p1, p2, l1);

        const shoeWrap = new THREE.Group();
        const variantToUse = p.id === product.id ? selectedVariant : p.model3d.variants[0];
        const built = buildShoePairModel(p, variantToUse, anisotropy);
        built.root.traverse((obj) => {
          obj.userData.productId = p.id;
        });
        shoeWrap.add(built.root);
        slotGroup.add(shoeWrap);

        carouselGroup.add(slotGroup);
        shoeEntries.push({
          product: p,
          slotGroup,
          shoeContainer: shoeWrap,
          built,
          pedestalMat: baseMat,
        });
      });

      carouselGroup.rotation.y = targetCarouselAngleRef.current;
    } else {
      // Solo Showcase Pedestal
      const upperPlinthGeo = new THREE.CylinderGeometry(1.12, 1.16, 0.14, 64);
      const upperPlinth = new THREE.Mesh(upperPlinthGeo, travertineMat);
      upperPlinth.position.y = -0.07;
      upperPlinth.receiveShadow = true;
      scene.add(upperPlinth);

      const brassRingGeo = new THREE.TorusGeometry(1.14, 0.015, 16, 72);
      brassRingGeo.rotateX(Math.PI / 2);
      const brassRing = new THREE.Mesh(brassRingGeo, brassTrimMat);
      brassRing.position.y = -0.14;
      scene.add(brassRing);

      const lowerPlinthGeo = new THREE.CylinderGeometry(1.38, 1.44, 0.22, 64);
      const lowerPlinth = new THREE.Mesh(lowerPlinthGeo, sageVelvetMat);
      lowerPlinth.position.y = -0.25;
      lowerPlinth.receiveShadow = true;
      scene.add(lowerPlinth);

      const contactGeo = new THREE.PlaneGeometry(1.9, 1.9);
      contactGeo.rotateX(-Math.PI / 2);
      const contactPlane = new THREE.Mesh(contactGeo, contactMat);
      contactPlane.position.y = 0.004;
      scene.add(contactPlane);

      disposables.push(upperPlinthGeo, brassRingGeo, lowerPlinthGeo, contactGeo);

      const initialBuilt = buildShoePairModel(product, selectedVariant, anisotropy);
      soloContainer.add(initialBuilt.root);
      scene.add(soloContainer);
      shoeEntries.push({
        product,
        slotGroup: soloContainer,
        shoeContainer: soloContainer,
        built: initialBuilt,
        pedestalMat: travertineMat as unknown as THREE.MeshPhysicalMaterial,
      });
    }

    // 3D Sparkling Yellow-Gold Glitter Particle Cloud
    const glitter = createGlitterField(mode === 'carousel' ? 320 : 220);
    if (mode === 'carousel') {
      glitter.points.position.set(0, 0.25, 0);
      glitter.points.scale.setScalar(1.65);
    }
    scene.add(glitter.points);

    // OrbitControls for smooth rotate + zoom
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = mode === 'carousel' ? 1.15 : 1.15;
    controls.maxDistance = mode === 'carousel' ? 6.8 : 4.2;
    controls.minPolarAngle = 0.14;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.autoRotate = mode === 'solo' && !isSoftwareGl && !prefersReducedMotion && autoSpinRef.current;
    controls.autoRotateSpeed = 1.05;
    controls.target.set(...initialCam.target);
    controls.update();

    controls.addEventListener('start', () => {
      presetTargetRef.current.active = false;
    });

    // Raycasting: click any 3D shoe in carousel to focus it & trigger golden glitter burst!
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let hopEnergy = 0;

    const triggerTapHop = () => {
      hopEnergy = 1.0;
      glitter.triggerBurst();
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;
      const bounds = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - bounds.left) / bounds.width) * 2 - 1;
      pointer.y = -((e.clientY - bounds.top) / bounds.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const roots = shoeEntries.map((e) => e.slotGroup);
      const hits = raycaster.intersectObjects(roots, true);
      if (hits.length > 0) {
        const hitProductId = hits[0].object.userData.productId as string | undefined;
        if (mode === 'carousel' && hitProductId && onSelectProductRef.current) {
          const found = SHOE_PRODUCTS.find((sp) => sp.id === hitProductId);
          if (found) {
            onSelectProductRef.current(found);
          }
        }
        triggerTapHop();
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    sceneRefs.current = {
      scene,
      carouselGroup,
      soloContainer,
      shoeEntries,
      glitter,
      anisotropy,
      requestTapHop: triggerTapHop,
      controls,
      camera,
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      setWebglUnavailable(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(280, entry.contentRect.width);
        const h = Math.max(280, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    let currentExploded = 0;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      if (presetTargetRef.current.active) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, presetTargetRef.current.pos.x, 6, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, presetTargetRef.current.pos.y, 6, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, presetTargetRef.current.pos.z, 6, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, presetTargetRef.current.target.x, 6, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, presetTargetRef.current.target.y, 6, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, presetTargetRef.current.target.z, 6, delta);

        if (camera.position.distanceTo(presetTargetRef.current.pos) < 0.015) {
          presetTargetRef.current.active = false;
        }
      }

      if (mode === 'carousel') {
        // Smoothly glide the botanical carousel ring to the selected shoe
        carouselGroup.rotation.y = THREE.MathUtils.damp(
          carouselGroup.rotation.y,
          targetCarouselAngleRef.current,
          5.5,
          delta
        );

        // Gentle turntable showcase spin on the active shoe when autoSpin is enabled
        for (const entry of shoeEntries) {
          const isCurrent =
            Math.abs(
              Math.atan2(
                Math.sin(entry.slotGroup.rotation.y + carouselGroup.rotation.y),
                Math.cos(entry.slotGroup.rotation.y + carouselGroup.rotation.y)
              )
            ) < 0.35;

          if (isCurrent) {
            if (autoSpinRef.current && !prefersReducedMotion) {
              entry.shoeContainer.rotation.y += delta * 0.45;
            }
            currentExploded = THREE.MathUtils.damp(currentExploded, explodedTargetRef.current, 7, delta);
            entry.built.setExploded(currentExploded);
          } else {
            entry.shoeContainer.rotation.y = THREE.MathUtils.damp(entry.shoeContainer.rotation.y, 0, 5, delta);
            entry.built.setExploded(0);
          }
        }
      } else if (shoeEntries[0]) {
        currentExploded = THREE.MathUtils.damp(currentExploded, explodedTargetRef.current, 7, delta);
        shoeEntries[0].built.setExploded(currentExploded);
      }

      // Tap hop feedback
      if (hopEnergy > 0.002) {
        hopEnergy *= Math.pow(0.06, delta);
        const hopY = Math.sin((1 - hopEnergy) * Math.PI) * 0.14 * hopEnergy;
        if (mode === 'carousel') {
          const activeEntry = shoeEntries.find((e) => e.product.id === product.id);
          if (activeEntry) activeEntry.shoeContainer.position.y = hopY;
        } else {
          soloContainer.position.y = hopY;
        }
      } else {
        if (mode === 'solo') soloContainer.position.y = 0;
        for (const e of shoeEntries) e.shoeContainer.position.y = 0;
      }

      if (!prefersReducedMotion) {
        glitter.update(elapsed);
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      for (const entry of shoeEntries) {
        entry.built.dispose();
      }
      sceneRefs.current = null;

      controls.dispose();
      glitter.dispose();
      envRT.dispose();

      for (const dItem of disposables) {
        dItem.dispose();
      }

      renderer.dispose();
    };
  }, [mode]);

  // Update active shoe finish variant in-place without rebuilding entire carousel!
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;

    const entry =
      mode === 'carousel'
        ? refs.shoeEntries.find((e) => e.product.id === product.id)
        : refs.shoeEntries[0];

    if (!entry) return;

    entry.shoeContainer.remove(entry.built.root);
    entry.built.dispose();

    const nextBuilt = buildShoePairModel(product, selectedVariant, refs.anisotropy);
    nextBuilt.root.traverse((obj) => {
      obj.userData.productId = product.id;
    });
    nextBuilt.setExploded(explodedTargetRef.current);
    entry.shoeContainer.add(nextBuilt.root);
    entry.built = nextBuilt;
    entry.product = product;

    if (mode === 'carousel') {
      for (const e of refs.shoeEntries) {
        e.pedestalMat.color.setHex(e.product.id === product.id ? 0xfbe0e7 : 0xf4ead8);
      }
    }

    refs.glitter.triggerBurst();
  }, [product, selectedVariant, mode]);

  useEffect(() => {
    if (burstTrigger > 0 && sceneRefs.current) {
      sceneRefs.current.requestTapHop();
    }
  }, [burstTrigger]);

  const handlePresetClick = (preset: CameraPreset) => {
    setActivePreset(preset);
    const cfg = presetMap[preset];
    presetTargetRef.current = {
      active: true,
      pos: new THREE.Vector3(...cfg.pos),
      target: new THREE.Vector3(...cfg.target),
    };
  };

  const handleZoomStep = (deltaDist: number) => {
    const refs = sceneRefs.current;
    if (!refs) return;
    const offset = refs.camera.position.clone().sub(refs.controls.target);
    const nextDist = THREE.MathUtils.clamp(offset.length() + deltaDist, 1.15, 6.2);
    offset.setLength(nextDist);
    presetTargetRef.current = {
      active: true,
      pos: refs.controls.target.clone().add(offset),
      target: refs.controls.target.clone(),
    };
  };

  const cycleCarousel = (dir: -1 | 1) => {
    if (!onSelectProduct) return;
    const idx = SHOE_PRODUCTS.findIndex((p) => p.id === product.id);
    const nextIdx = (idx + dir + SHOE_PRODUCTS.length) % SHOE_PRODUCTS.length;
    onSelectProduct(SHOE_PRODUCTS[nextIdx]);
  };

  return (
    <div
      className={`relative w-full ${heightClass} overflow-hidden bg-[#F7E9ED] ${
        mode === 'solo'
          ? 'rounded-2xl border border-[#2C3316]/12 shadow-[0_18px_48px_rgba(44,51,22,0.08)]'
          : 'border-b border-[#2C3316]/12'
      }`}
    >
      {/* Dedicated WebGL Canvas Container */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label={`Interactive 3D showcase for ${product.name}. Drag to rotate, scroll to zoom, or click shoes to switch.`}
      />

      {webglUnavailable && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#F7E9ED] p-6 text-center">
          {fallbackImage && (
            <img
              src={fallbackImage}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-64 h-48 object-cover rounded-xl mb-4 border border-[#2C3316]/10"
            />
          )}
          <p className="font-display text-xl text-[#2C3316]">{product.name}</p>
          <p className="text-sm text-[#5A623B] mt-1">
            Interactive 3D botanical carousel requires hardware WebGL acceleration.
          </p>
        </div>
      )}

      {/* Top Overlay: Carousel Editorial Title (or compact badge in solo mode) */}
      {mode === 'carousel' ? (
        <div className="absolute top-5 left-4 right-4 sm:left-8 sm:right-8 flex items-start justify-between pointer-events-none z-10">
          <div className="max-w-md bg-[#FAF6EC]/92 border border-[#2C3316]/12 rounded-2xl px-5 py-4 pointer-events-auto shadow-[0_12px_32px_rgba(44,51,22,0.08)]">
            <p className="text-[11px] font-medium tracking-wide text-[#AC3B59]">
              3D Botanical Conservatory · {SHOE_PRODUCTS.length} Pairs Live
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2C3316] leading-tight mt-1 text-balance">
              Sweet botanical flats, <span className="italic font-normal text-[#AC3B59]">blooming</span> in 3D.
            </h1>
            <div className="mt-2.5 flex items-center justify-between gap-3 pt-2.5 border-t border-[#2C3316]/10">
              <div className="min-w-0">
                <p className="font-display text-sm font-semibold text-[#2C3316] truncate">
                  {product.name}
                </p>
                <p className="text-xs text-[#5A623B] tabular-nums">
                  ${product.price}.00 · {selectedVariant.label}
                </p>
              </div>
              {onQuickAddActive && (
                <button
                  type="button"
                  onClick={() => onQuickAddActive(product)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#AC3B59] text-[#FFFDF8] text-xs font-semibold hover:bg-[#912E48] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-[#FFE787]" />
                  <span>Add Pair</span>
                </button>
              )}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 bg-[#FAF6EC]/92 border border-[#2C3316]/12 rounded-xl px-3.5 py-2 text-xs text-[#5A623B] pointer-events-auto">
            <span>Click any 3D pair · Drag to orbit · Scroll to zoom</span>
          </div>
        </div>
      ) : (
        <div className="absolute top-4 left-4 right-4 flex items-start justify-between pointer-events-none z-10">
          <div className="bg-[#FAF6EC]/92 border border-[#2C3316]/12 rounded-xl px-3.5 py-2 pointer-events-auto">
            <p className="text-[11px] tracking-wide text-[#5A623B]">
              {product.category} · {selectedVariant.label}
            </p>
            <p className="font-display text-sm sm:text-base font-semibold text-[#2C3316] leading-tight">
              {product.name}
            </p>
          </div>
        </div>
      )}

      {/* Collapsible Bottom Control Dock (Zero backdrop-filter over WebGL; unobstructed center) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-[min(95%,820px)] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setControlsOpen((v) => !v)}
          className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg bg-[#FAF6EC]/95 border border-[#2C3316]/15 text-[11px] font-medium text-[#2C3316] hover:bg-[#FFFDF8] transition-colors cursor-pointer whitespace-nowrap"
        >
          {controlsOpen ? (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-[#AC3B59]" />
              <span>Hide 3D Controls</span>
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-[#AC3B59]" />
              <span>Show 3D Controls</span>
            </>
          )}
        </button>

        {controlsOpen && (
          <div className="w-full rounded-xl bg-[#FAF6EC]/95 border border-[#2C3316]/15 px-3 py-2.5 shadow-[0_8px_24px_rgba(44,51,22,0.12)] flex flex-wrap items-center justify-between gap-2.5">
            {/* Carousel Pair Stepper (Carousel Mode) */}
            {mode === 'carousel' && onSelectProduct && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => cycleCarousel(-1)}
                  aria-label="Previous pair"
                  className="p-1.5 rounded-lg border border-[#2C3316]/15 bg-[#FFFDF8] text-[#2C3316] hover:bg-[#EEF1DF] cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-medium text-[#2C3316] tabular-nums px-1 whitespace-nowrap">
                  {activeIndex + 1} / {SHOE_PRODUCTS.length}
                </span>
                <button
                  type="button"
                  onClick={() => cycleCarousel(1)}
                  aria-label="Next pair"
                  className="p-1.5 rounded-lg border border-[#2C3316]/15 bg-[#FFFDF8] text-[#2C3316] hover:bg-[#EEF1DF] cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Finish Swatches */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-[#5A623B] whitespace-nowrap">
                Finish
              </span>
              <div className="flex items-center gap-1.5">
                {product.model3d.variants.map((variant) => {
                  const isActive = variant.id === selectedVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => onSelectVariant(variant)}
                      title={variant.label}
                      aria-label={`Select ${variant.label} finish`}
                      className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                        isActive
                          ? 'scale-110 ring-2 ring-[#AC3B59] ring-offset-1 ring-offset-[#FAF6EC] border-[#2C3316]/40'
                          : 'border-[#2C3316]/25 hover:scale-105'
                      }`}
                      style={{ backgroundColor: variant.swatchHex }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Camera Angle Presets */}
            <div className="flex items-center gap-1 bg-[#EEF1DF] p-0.5 rounded-lg border border-[#2C3316]/10">
              {(Object.keys(presetMap) as CameraPreset[]).map((presetKey) => {
                const active = activePreset === presetKey;
                return (
                  <button
                    key={presetKey}
                    type="button"
                    onClick={() => handlePresetClick(presetKey)}
                    className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#FFFDF8] text-[#2C3316] shadow-xs'
                        : 'text-[#5A623B] hover:text-[#2C3316]'
                    }`}
                  >
                    {presetMap[presetKey].label}
                  </button>
                );
              })}
            </div>

            {/* Utility Actions */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleZoomStep(-0.45)}
                title="Zoom In"
                aria-label="Zoom In"
                className="p-1.5 rounded-lg border border-[#2C3316]/15 bg-[#FFFDF8] text-[#2C3316] hover:bg-[#EEF1DF] transition-colors cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setExploded((v) => !v)}
                aria-pressed={exploded}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  exploded
                    ? 'bg-[#2C3316] text-[#FAF6EC] border-[#2C3316]'
                    : 'bg-[#FFFDF8] text-[#2C3316] border-[#2C3316]/15 hover:bg-[#EEF1DF]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Layers</span>
              </button>

              <button
                type="button"
                onClick={() => setAutoSpin((v) => !v)}
                aria-pressed={autoSpin}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  autoSpin
                    ? 'bg-[#EEF1DF] text-[#2C3316] border-[#6C7537]/40'
                    : 'bg-[#FFFDF8] text-[#5A623B] border-[#2C3316]/15 hover:text-[#2C3316]'
                }`}
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Spin</span>
              </button>

              <button
                type="button"
                onClick={() => sceneRefs.current?.requestTapHop()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[#AC3B59] text-[#FFFDF8] hover:bg-[#912E48] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#FFE787]" />
                <span>Sparkle</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
