import * as THREE from 'three';
import { FinishVariant, ShoeProduct } from '../data/products';
import {
  createFabricBumpTexture,
  createInsoleTexture,
  createUpperPatternTexture,
} from './shoeTextures';

export interface BuiltShoeLayers {
  root: THREE.Group;
  leftShoe: THREE.Group;
  rightShoe: THREE.Group;
  setExploded: (amount: number) => void;
  dispose: () => void;
}

interface ExplodablePart {
  object: THREE.Object3D;
  baseY: number;
  offsetY: number;
}

/**
 * Generates an anatomical ballet flat footprint in 2D XY (rotated to XZ).
 */
function createBalletFootprintShape(isRight: boolean, squareToe: boolean): THREE.Shape {
  const s = isRight ? 1 : -1;
  const shape = new THREE.Shape();

  if (squareToe) {
    // Soft-square French ballerina toe (Pistachio Polka & Chambray Denim)
    shape.moveTo(0, -0.78);
    shape.bezierCurveTo(0.21 * s, -0.78, 0.24 * s, -0.58, 0.22 * s, -0.34);
    shape.bezierCurveTo(0.18 * s, -0.08, 0.27 * s, 0.18, 0.29 * s, 0.45);
    shape.bezierCurveTo(0.29 * s, 0.67, 0.21 * s, 0.78, 0.12 * s, 0.80);
    shape.lineTo(-0.12 * s, 0.80);
    shape.bezierCurveTo(-0.20 * s, 0.78, -0.26 * s, 0.65, -0.25 * s, 0.42);
    shape.bezierCurveTo(-0.22 * s, 0.14, -0.17 * s, -0.10, -0.20 * s, -0.36);
    shape.bezierCurveTo(-0.23 * s, -0.58, -0.20 * s, -0.78, 0, -0.78);
  } else {
    // Classic rounded almond ballerina toe (Liberty Floral, Gingham, Embroidered, Polka Ruffle, Jacquard)
    shape.moveTo(0, -0.78);
    shape.bezierCurveTo(0.21 * s, -0.78, 0.24 * s, -0.56, 0.21 * s, -0.32);
    shape.bezierCurveTo(0.18 * s, -0.08, 0.29 * s, 0.18, 0.30 * s, 0.45);
    shape.bezierCurveTo(0.30 * s, 0.70, 0.16 * s, 0.82, 0.01 * s, 0.82);
    shape.bezierCurveTo(-0.15 * s, 0.82, -0.27 * s, 0.68, -0.26 * s, 0.42);
    shape.bezierCurveTo(-0.23 * s, 0.14, -0.17 * s, -0.10, -0.20 * s, -0.35);
    shape.bezierCurveTo(-0.23 * s, -0.58, -0.21 * s, -0.78, 0, -0.78);
  }

  return shape;
}

/**
 * Computes lateral footprint X bounds along longitudinal Z [-0.78 .. +0.81].
 */
function footprintWidthAtZ(z: number, isRight: boolean, squareToe: boolean): { minX: number; maxX: number } {
  const t = THREE.MathUtils.clamp((z + 0.78) / 1.59, 0, 1);
  let halfW = 0.20;
  if (t < 0.36) {
    halfW = THREE.MathUtils.lerp(0.20, 0.175, Math.sin((t / 0.36) * Math.PI * 0.5));
  } else if (t < 0.76) {
    const u = (t - 0.36) / 0.40;
    halfW = THREE.MathUtils.lerp(0.175, 0.285, Math.sin(u * Math.PI * 0.5));
  } else {
    const u = (t - 0.76) / 0.24;
    const endW = squareToe ? 0.145 : 0.035;
    halfW = THREE.MathUtils.lerp(0.285, endW, Math.pow(u, 1.35));
  }

  const asymShift = isRight ? 0.016 * Math.sin(t * Math.PI) : -0.016 * Math.sin(t * Math.PI);
  return {
    minX: -halfW + asymShift,
    maxX: halfW + asymShift,
  };
}

/**
 * Evaluates a continuous 3D point on the collar rim of a ballerina flat.
 * angle in [0, 2*PI]: 0 = center vamp toe throat, PI/2 = right quarter, PI = heel center, 3*PI/2 = left quarter.
 */
function getCollarRimPoint(angle: number, isRight: boolean, squareToe: boolean): THREE.Vector3 {
  // Map angle to longitudinal Z between vamp throat (+0.34) and heel back (-0.75)
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const z = THREE.MathUtils.lerp(-0.75, 0.35, (cosA + 1) * 0.5);
  const { minX, maxX } = footprintWidthAtZ(z, isRight, squareToe);

  // Pull rim slightly inward from sole edge for authentic ballerina last taper
  const inset = 0.88;
  const centerX = (minX + maxX) * 0.5;
  const halfSpan = (maxX - minX) * 0.5 * inset;
  const x = centerX + sinA * halfSpan;

  // Height profile: higher at heel cup (-0.75 -> 0.21), gracefully scooped at midfoot (0.115), rising gently at vamp (+0.35 -> 0.165)
  const heelRise = Math.pow(Math.max(0, -cosA), 1.6) * 0.095;
  const vampRise = Math.pow(Math.max(0, cosA), 2.2) * 0.052;
  const y = 0.112 + heelRise + vampRise;

  return new THREE.Vector3(x, y, z);
}

/**
 * Builds a high-resolution closed-back & open-throat ballerina upper shell.
 * Parameterized from sole perimeter (v = 0) up to the U-shaped collar rim (v = 1),
 * plus closed toe box dome covering from throat (z = 0.35) to toe tip (z = 0.81).
 */
function createBalletUpperGeometry(isRight: boolean, squareToe: boolean): THREE.BufferGeometry {
  const ringSegs = 64;
  const heightSegs = 12;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // 1. Side walls & heel counter sweeping around the collar loop (0 .. 2*PI)
  for (let iv = 0; iv <= heightSegs; iv++) {
    const v = iv / heightSegs; // 0 = sole welt, 1 = collar rim
    for (let ir = 0; ir <= ringSegs; ir++) {
      const ang = (ir / ringSegs) * Math.PI * 2;
      const rim = getCollarRimPoint(ang, isRight, squareToe);
      const { minX, maxX } = footprintWidthAtZ(rim.z, isRight, squareToe);
      const soleCenterX = (minX + maxX) * 0.5;
      const soleHalfW = (maxX - minX) * 0.5;

      // Sole edge point directly beneath/slightly outside rim
      const soleX = soleCenterX + Math.sin(ang) * soleHalfW;
      const soleZ =
        ang < Math.PI * 0.5 || ang > Math.PI * 1.5
          ? THREE.MathUtils.lerp(rim.z, 0.80, Math.pow(Math.max(0, Math.cos(ang)), 2) * 0.92)
          : rim.z - Math.pow(Math.max(0, -Math.cos(ang)), 2) * 0.02;

      // Smoothly bulge outward slightly at mid-height for realistic shoe volume
      const bulge = Math.sin(v * Math.PI) * 0.014;
      const x = THREE.MathUtils.lerp(soleX, rim.x, Math.pow(v, 0.82)) + Math.sign(rim.x - soleCenterX) * bulge;
      const z = THREE.MathUtils.lerp(soleZ, rim.z, Math.pow(v, 0.72));
      const y = THREE.MathUtils.lerp(0.0, rim.y, v);

      positions.push(x, y, z);
      uvs.push((ir / ringSegs) * 2.0, v * 0.65);
    }
  }

  const stride = ringSegs + 1;
  for (let iv = 0; iv < heightSegs; iv++) {
    for (let ir = 0; ir < ringSegs; ir++) {
      const a = iv * stride + ir;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  // 2. Sculpted Toe Box Dome (from z = 0.34 throat to z = 0.81 tip)
  const baseOffset = positions.length / 3;
  const zSegs = 20;
  const uSegs = 24;
  for (let iz = 0; iz <= zSegs; iz++) {
    const tz = iz / zSegs;
    const z = THREE.MathUtils.lerp(0.34, 0.81, tz);
    const { minX, maxX } = footprintWidthAtZ(z, isRight, squareToe);

    // Height tapers smoothly from 0.165 at throat edge down to 0.025 at toe tip
    const domeH = 0.165 * Math.pow(1 - tz * 0.82, 0.62) + Math.sin(tz * Math.PI) * 0.028;

    for (let iu = 0; iu <= uSegs; iu++) {
      const tu = iu / uSegs;
      const phi = tu * Math.PI;
      const x = THREE.MathUtils.lerp(minX, maxX, 0.5 - 0.5 * Math.cos(phi));
      const y = Math.sin(phi) * domeH + (tz > 0.6 ? Math.pow((tz - 0.6) / 0.4, 2) * 0.018 : 0);

      positions.push(x, y, z);
      uvs.push(tu, 0.35 + tz * 0.65);
    }
  }

  const uStride = uSegs + 1;
  for (let iz = 0; iz < zSegs; iz++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = baseOffset + iz * uStride + iu;
      const b = a + 1;
      const c = a + uStride;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds continuous U-shaped grosgrain collar piping following the ballerina opening.
 */
function createCollarPipingGeometry(isRight: boolean, squareToe: boolean): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    const ang = (i / steps) * Math.PI * 2;
    pts.push(getCollarRimPoint(ang, isRight, squareToe));
  }
  const curve = new THREE.CatmullRomCurve3(pts, true);
  return new THREE.TubeGeometry(curve, 96, 0.0125, 10, true);
}

/**
 * Builds dainty double-loop ballerina cord bow matching the photos.
 */
function createDaintyBalletBow(ribbonMat: THREE.Material): THREE.Group {
  const bow = new THREE.Group();

  const loopGeo = new THREE.TorusGeometry(0.042, 0.0082, 10, 26);
  loopGeo.scale(1.35, 0.58, 0.85);

  const leftLoop = new THREE.Mesh(loopGeo, ribbonMat);
  leftLoop.position.set(-0.044, 0.009, 0.005);
  leftLoop.rotation.set(0.28, 0.35, 0.24);
  leftLoop.castShadow = true;
  bow.add(leftLoop);

  const rightLoop = new THREE.Mesh(loopGeo, ribbonMat);
  rightLoop.position.set(0.044, 0.009, 0.005);
  rightLoop.rotation.set(0.28, -0.35, -0.24);
  rightLoop.castShadow = true;
  bow.add(rightLoop);

  // Tiny center knot
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 12), ribbonMat);
  knot.scale.set(1.0, 0.8, 1.1);
  knot.position.set(0, 0.01, 0.008);
  bow.add(knot);

  // Delicate forward-draping cord tails
  const leftTailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.006, 0.006, 0.012),
    new THREE.Vector3(-0.032, -0.004, 0.055),
    new THREE.Vector3(-0.058, -0.022, 0.105),
  ]);
  const rightTailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.006, 0.006, 0.012),
    new THREE.Vector3(0.032, -0.004, 0.055),
    new THREE.Vector3(0.058, -0.022, 0.105),
  ]);

  const leftTail = new THREE.Mesh(new THREE.TubeGeometry(leftTailCurve, 12, 0.0062, 8, false), ribbonMat);
  const rightTail = new THREE.Mesh(new THREE.TubeGeometry(rightTailCurve, 12, 0.0062, 8, false), ribbonMat);
  leftTail.castShadow = true;
  rightTail.castShadow = true;
  bow.add(leftTail, rightTail);

  return bow;
}

/**
 * Builds sculpted pleated fabric ruffle fan for the Chantilly Ruffle Polka Flat.
 */
function createPolkaRuffleFan(ruffleMat: THREE.Material): THREE.Group {
  const fan = new THREE.Group();
  const pleats = 16;

  for (let i = 0; i < pleats; i++) {
    const t = i / (pleats - 1);
    const angle = THREE.MathUtils.lerp(-0.95, 0.95, t);
    const pleatGeo = new THREE.CylinderGeometry(0.012, 0.022, 0.115, 10);
    pleatGeo.scale(1.15, 1, 0.55);

    const pleat = new THREE.Mesh(pleatGeo, ruffleMat);
    pleat.position.set(
      Math.sin(angle) * 0.155,
      0.135 - Math.abs(angle) * 0.035 + (i % 2 === 0 ? 0.008 : -0.004),
      0.385 + Math.cos(angle) * 0.075
    );
    pleat.rotation.set(0.95, angle * 0.45, -angle * 0.35);
    pleat.castShadow = true;
    fan.add(pleat);
  }

  return fan;
}

function buildSingleBalletFlat(
  product: ShoeProduct,
  variant: FinishVariant,
  anisotropy: number,
  isRight: boolean,
  explodables: ExplodablePart[],
  disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[]; textures: THREE.Texture[] }
): THREE.Group {
  const shoe = new THREE.Group();
  const { silhouette, soleHex, insoleHex, pattern, insoleStyle, hasRuffle, hasHeelTab, roughness } =
    product.model3d;
  const squareToe = silhouette === 'ballet-square';

  const upperTex = createUpperPatternTexture(
    pattern,
    variant.upperHex,
    variant.accentHex,
    anisotropy
  );
  const bumpTex = createFabricBumpTexture(anisotropy);
  const insoleTex = createInsoleTexture(
    insoleStyle,
    insoleHex,
    variant.upperHex,
    variant.accentHex,
    anisotropy
  );
  disposables.textures.push(upperTex, bumpTex, insoleTex);

  const soleMat = new THREE.MeshStandardMaterial({
    color: soleHex,
    roughness: 0.58,
    metalness: 0.08,
  });

  const insoleMat = new THREE.MeshStandardMaterial({
    map: insoleTex,
    roughness: 0.62,
    metalness: 0.02,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const upperMat = new THREE.MeshPhysicalMaterial({
    map: upperTex,
    bumpMap: bumpTex,
    bumpScale: pattern === 'ivory-ruffle-polka' ? 0.0015 : 0.0045,
    roughness,
    metalness: 0.02,
    sheen: roughness > 0.7 ? 0.55 : 0.18,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color(variant.upperHex).lerp(new THREE.Color('#ffffff'), 0.25),
    clearcoat: pattern === 'ivory-ruffle-polka' ? 0.28 : 0.0,
    clearcoatRoughness: 0.28,
    side: THREE.FrontSide,
  });

  const innerLiningMat = new THREE.MeshStandardMaterial({
    color:
      insoleStyle === 'ebony-smooth'
        ? '#1C1C20'
        : insoleStyle === 'matching-floral' || insoleStyle === 'matching-gingham'
          ? '#E9DDD2'
          : '#DFCDB8',
    roughness: 0.75,
    metalness: 0.0,
    side: THREE.BackSide,
  });

  const pipingMat = new THREE.MeshPhysicalMaterial({
    color: variant.pipingHex,
    roughness: 0.42,
    metalness: 0.04,
    sheen: 0.45,
    sheenColor: new THREE.Color('#ffffff'),
  });

  const bowMat = new THREE.MeshPhysicalMaterial({
    color: hasRuffle ? variant.accentHex : variant.pipingHex,
    roughness: 0.36,
    metalness: 0.05,
    clearcoat: 0.2,
  });

  disposables.materials.push(soleMat, insoleMat, upperMat, innerLiningMat, pipingMat, bowMat);

  // 1. Sleek Ballet Outsole
  const soleShape = createBalletFootprintShape(isRight, squareToe);
  const soleGeo = new THREE.ExtrudeGeometry(soleShape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  soleGeo.rotateX(-Math.PI / 2);
  disposables.geometries.push(soleGeo);

  const soleMesh = new THREE.Mesh(soleGeo, soleMat);
  soleMesh.position.y = 0.008;
  soleMesh.castShadow = true;
  soleMesh.receiveShadow = true;
  shoe.add(soleMesh);
  explodables.push({ object: soleMesh, baseY: soleMesh.position.y, offsetY: -0.14 });

  // 2. Tiny Low Dress Heel Lift
  const heelH = hasRuffle ? 0.045 : 0.022;
  const heelGeo = new THREE.CylinderGeometry(0.18, 0.175, heelH, 24);
  heelGeo.scale(1.0, 1.0, 1.38);
  disposables.geometries.push(heelGeo);

  const heelMesh = new THREE.Mesh(heelGeo, soleMat);
  heelMesh.position.set(0, heelH * 0.5, -0.53);
  heelMesh.castShadow = true;
  shoe.add(heelMesh);
  explodables.push({ object: heelMesh, baseY: heelMesh.position.y, offsetY: -0.22 });

  // 3. Cushioned Footbed / Insole (offset >= 0.02 above sole to avoid Z-fighting)
  const insoleGeo = new THREE.ExtrudeGeometry(soleShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  insoleGeo.rotateX(-Math.PI / 2);
  insoleGeo.scale(0.93, 1, 0.95);
  const posAttr = insoleGeo.attributes.position;
  const uvArr = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    uvArr[i * 2] = (posAttr.getX(i) + 0.30) / 0.60;
    uvArr[i * 2 + 1] = 1 - (posAttr.getZ(i) + 0.78) / 1.60;
  }
  insoleGeo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  disposables.geometries.push(insoleGeo);

  const insoleY = 0.042 + heelH * 0.35;
  const insoleMesh = new THREE.Mesh(insoleGeo, insoleMat);
  insoleMesh.position.y = insoleY;
  insoleMesh.receiveShadow = true;
  shoe.add(insoleMesh);
  explodables.push({ object: insoleMesh, baseY: insoleY, offsetY: 0.05 });

  // 4. Sculpted Ballerina Upper + Inner Lining + Collar Piping + Heel Seam + Bow
  const upperGroup = new THREE.Group();
  const upperY = insoleY + 0.006;
  upperGroup.position.y = upperY;

  const upperGeo = createBalletUpperGeometry(isRight, squareToe);
  disposables.geometries.push(upperGeo);

  const outerUpperMesh = new THREE.Mesh(upperGeo, upperMat);
  outerUpperMesh.castShadow = true;
  outerUpperMesh.receiveShadow = true;
  upperGroup.add(outerUpperMesh);

  // Inner sock lining wall (slightly inset) so overhead views look lined & authentic
  const innerUpperMesh = new THREE.Mesh(upperGeo, innerLiningMat);
  innerUpperMesh.scale.set(0.975, 0.985, 0.985);
  upperGroup.add(innerUpperMesh);

  // Continuous U-shaped Grosgrain Collar Piping
  const pipingGeo = createCollarPipingGeometry(isRight, squareToe);
  disposables.geometries.push(pipingGeo);
  const pipingMesh = new THREE.Mesh(pipingGeo, pipingMat);
  pipingMesh.castShadow = true;
  upperGroup.add(pipingMesh);

  // Vertical Back Heel Seam Binding
  const seamCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.015, -0.775),
    new THREE.Vector3(0, 0.115, -0.768),
    new THREE.Vector3(0, 0.21, -0.752),
  ]);
  const seamGeo = new THREE.TubeGeometry(seamCurve, 10, 0.009, 8, false);
  disposables.geometries.push(seamGeo);
  const seamMesh = new THREE.Mesh(seamGeo, hasHeelTab ? upperMat : pipingMat);
  upperGroup.add(seamMesh);

  // Optional tiny lime heel tab (matching Pistache Polka Flat)
  if (hasHeelTab) {
    const tabGeo = new THREE.BoxGeometry(0.048, 0.024, 0.018);
    disposables.geometries.push(tabGeo);
    const tabMesh = new THREE.Mesh(tabGeo, upperMat);
    tabMesh.position.set(0, 0.212, -0.752);
    upperGroup.add(tabMesh);
  }

  shoe.add(upperGroup);
  explodables.push({ object: upperGroup, baseY: upperY, offsetY: 0.22 });

  // 5. Ruffle Frill (if Chantilly Ruffle Polka) & Signature Dainty Ballerina Bow
  const trimGroup = new THREE.Group();
  trimGroup.position.y = upperY;

  if (hasRuffle) {
    const ruffleFan = createPolkaRuffleFan(upperMat);
    trimGroup.add(ruffleFan);
  }

  const bow = createDaintyBalletBow(bowMat);
  bow.position.set(0, hasRuffle ? 0.188 : 0.172, hasRuffle ? 0.365 : 0.355);
  bow.rotation.x = 0.16;
  trimGroup.add(bow);

  shoe.add(trimGroup);
  explodables.push({ object: trimGroup, baseY: upperY, offsetY: 0.42 });

  return shoe;
}

export function buildShoePairModel(
  product: ShoeProduct,
  variant: FinishVariant,
  anisotropy: number
): BuiltShoeLayers {
  const root = new THREE.Group();
  const explodables: ExplodablePart[] = [];
  const disposables = {
    geometries: [] as THREE.BufferGeometry[],
    materials: [] as THREE.Material[],
    textures: [] as THREE.Texture[],
  };

  const leftShoe = buildSingleBalletFlat(product, variant, anisotropy, false, explodables, disposables);
  const rightShoe = buildSingleBalletFlat(product, variant, anisotropy, true, explodables, disposables);

  // Gracefully posed pair matching flat-lay botanical lookbooks
  leftShoe.position.set(-0.34, 0, -0.05);
  leftShoe.rotation.y = 0.22;

  rightShoe.position.set(0.34, 0, 0.08);
  rightShoe.rotation.y = -0.18;

  root.add(leftShoe, rightShoe);

  return {
    root,
    leftShoe,
    rightShoe,
    setExploded(amount: number) {
      for (const part of explodables) {
        part.object.position.y = part.baseY + part.offsetY * amount;
      }
    },
    dispose() {
      for (const g of disposables.geometries) g.dispose();
      for (const m of disposables.materials) m.dispose();
      for (const t of disposables.textures) t.dispose();
    },
  };
}
