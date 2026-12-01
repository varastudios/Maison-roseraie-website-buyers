import * as THREE from 'three';

export interface GlitterField {
  points: THREE.Points;
  update: (elapsed: number) => void;
  triggerBurst: () => void;
  setIntensity: (level: number) => void;
  dispose: () => void;
}

export function createGlitterField(count = 260): GlitterField {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const sizes = new Float32Array(count);
  const speeds = new Float32Array(count);

  const palette = [
    new THREE.Color('#FFE87C'), // Sparkling champagne yellow
    new THREE.Color('#F5C842'), // Warm yellow gold glitter
    new THREE.Color('#FFF6C4'), // Luminous starlight gold
    new THREE.Color('#F7CFD8'), // Soft blush pink glint
    new THREE.Color('#C4D17A'), // Subtle sage gold glint
  ];

  for (let i = 0; i < count; i++) {
    const isHalo = i < count * 0.72;
    const radius = isHalo ? 1.15 + Math.random() * 2.15 : 0.4 + Math.random() * 1.1;
    const angle = Math.random() * Math.PI * 2;
    const height = isHalo ? -0.35 + Math.random() * 2.45 : 0.1 + Math.random() * 1.6;

    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = height;
    positions[i * 3 + 2] = Math.sin(angle) * radius;

    // 80% yellow-gold glitter, 20% blush/sage shimmer
    const colorPick =
      Math.random() < 0.8
        ? palette[Math.floor(Math.random() * 3)]
        : palette[3 + Math.floor(Math.random() * 2)];
    colors[i * 3] = colorPick.r;
    colors[i * 3 + 1] = colorPick.g;
    colors[i * 3 + 2] = colorPick.b;

    phases[i] = Math.random() * Math.PI * 2;
    sizes[i] = 16 + Math.random() * 26;
    speeds[i] = 1.6 + Math.random() * 3.0;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBurst: { value: 0 },
      uIntensity: { value: 1.0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    },
    vertexShader: `
      attribute float aPhase;
      attribute float aSize;
      attribute float aSpeed;
      attribute vec3 color;

      uniform float uTime;
      uniform float uBurst;
      uniform float uIntensity;
      uniform float uPixelRatio;

      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        vColor = color;
        vec3 pos = position;

        // Gentle orbital drift + soft float
        float angle = uTime * 0.14 + aPhase * 0.25;
        float cosA = cos(angle * 0.25);
        float sinA = sin(angle * 0.25);
        vec2 rotated = vec2(pos.x * cosA - pos.z * sinA, pos.x * sinA + pos.z * cosA);
        pos.x = rotated.x;
        pos.z = rotated.y;
        pos.y += sin(uTime * 0.9 + aPhase) * 0.11;

        // Interactive sparkle burst expansion
        vec3 outward = normalize(vec3(pos.x, pos.y * 0.5 + 0.15, pos.z));
        pos += outward * uBurst * 0.42;

        float wave = 0.5 + 0.5 * sin(uTime * aSpeed + aPhase);
        vTwinkle = pow(wave, 2.2) * uIntensity + uBurst * 0.75;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = aSize * uPixelRatio * (0.55 + vTwinkle * 0.85) * (1.0 / max(1.0, -mvPosition.z));
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float dist = length(uv);
        if (dist > 0.5) discard;

        // 4-point diamond star glint + soft gold core
        float crossH = exp(-abs(uv.y) * 18.0) * exp(-abs(uv.x) * 5.0);
        float crossV = exp(-abs(uv.x) * 18.0) * exp(-abs(uv.y) * 5.0);
        float core = exp(-dist * 7.5);
        float alpha = clamp((core * 0.9 + (crossH + crossV) * 0.75) * vTwinkle, 0.0, 1.0);

        gl_FragColor = vec4(vColor * (1.15 + vTwinkle * 0.35), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  let burstLevel = 0;

  return {
    points,
    update(elapsed: number) {
      material.uniforms.uTime.value = elapsed;
      if (burstLevel > 0.001) {
        burstLevel *= 0.93;
        material.uniforms.uBurst.value = burstLevel;
      } else if (material.uniforms.uBurst.value !== 0) {
        material.uniforms.uBurst.value = 0;
      }
    },
    triggerBurst() {
      burstLevel = 1.0;
      material.uniforms.uBurst.value = 1.0;
    },
    setIntensity(level: number) {
      material.uniforms.uIntensity.value = level;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
