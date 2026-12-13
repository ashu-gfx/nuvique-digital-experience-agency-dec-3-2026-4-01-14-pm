import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type SculptureFinish = 'chrome' | 'amber' | 'glass';

interface NuviqueHeroCanvasProps {
  finish: SculptureFinish;
  scrollProgressRef: React.MutableRefObject<number>;
}

// Pre-allocated scratch math helpers to avoid GC pressure inside animation tick
const _targetRot = new THREE.Euler();
const _mouseOffset = new THREE.Vector2();
const _instDummy = new THREE.Object3D();

const FINISH_PRESETS: Record<
  SculptureFinish,
  {
    label: string;
    coreColor: number;
    coreEmissive: number;
    coreEmissiveIntensity: number;
    metalness: number;
    roughness: number;
    clearcoat: number;
    iridescence: number;
    ringColor: number;
    ringSecondary: number;
    rimColor: number;
    transmission: number;
  }
> = {
  chrome: {
    label: 'Obsidian Chrome',
    coreColor: 0x1a1c22,
    coreEmissive: 0x090b10,
    coreEmissiveIntensity: 0.25,
    metalness: 0.96,
    roughness: 0.14,
    clearcoat: 1.0,
    iridescence: 0.45,
    ringColor: 0xc5c9d3,
    ringSecondary: 0xe09f3e,
    rimColor: 0xe09f3e,
    transmission: 0,
  },
  amber: {
    label: 'Amber Alloy',
    coreColor: 0xc9822b,
    coreEmissive: 0x2b1704,
    coreEmissiveIntensity: 0.35,
    metalness: 0.92,
    roughness: 0.18,
    clearcoat: 0.9,
    iridescence: 0.2,
    ringColor: 0xe6c28b,
    ringSecondary: 0x8f96a3,
    rimColor: 0xffc570,
    transmission: 0,
  },
  glass: {
    label: 'Optical Quartz',
    coreColor: 0xe6edf5,
    coreEmissive: 0x121824,
    coreEmissiveIntensity: 0.15,
    metalness: 0.08,
    roughness: 0.06,
    clearcoat: 1.0,
    iridescence: 0.7,
    ringColor: 0x9aa4b2,
    ringSecondary: 0xe09f3e,
    rimColor: 0x9ec5ff,
    transmission: 0.88,
  },
};

export function NuviqueHeroCanvas({
  finish,
  scrollProgressRef,
}: NuviqueHeroCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const finishRef = useRef<SculptureFinish>(finish);
  const [contextLost, setContextLost] = useState(false);

  const materialsRef = useRef<{
    core: THREE.MeshPhysicalMaterial | null;
    ringPrimary: THREE.MeshPhysicalMaterial | null;
    ringSecondary: THREE.MeshPhysicalMaterial | null;
    rimLight: THREE.SpotLight | null;
    isSoftwareGl: boolean;
  }>({
    core: null,
    ringPrimary: null,
    ringSecondary: null,
    rimLight: null,
    isSoftwareGl: false,
  });

  // Update materials dynamically when finish switches without recreating WebGL scene
  useEffect(() => {
    finishRef.current = finish;
    const preset = FINISH_PRESETS[finish];
    const { core, ringPrimary, ringSecondary, rimLight, isSoftwareGl } =
      materialsRef.current;

    if (core) {
      core.color.setHex(preset.coreColor);
      core.emissive.setHex(preset.coreEmissive);
      core.emissiveIntensity = preset.coreEmissiveIntensity;
      core.metalness = preset.metalness;
      core.roughness = preset.roughness;
      core.clearcoat = preset.clearcoat;
      core.iridescence = preset.iridescence;
      if (preset.transmission > 0) {
        core.transmission = isSoftwareGl ? 0 : preset.transmission;
        core.transparent = true;
        core.opacity = isSoftwareGl ? 0.58 : 1.0;
        core.ior = 1.65;
        core.thickness = 1.4;
      } else {
        core.transmission = 0;
        core.transparent = false;
        core.opacity = 1.0;
      }
      core.needsUpdate = true;
    }
    if (ringPrimary) {
      ringPrimary.color.setHex(preset.ringColor);
      ringPrimary.needsUpdate = true;
    }
    if (ringSecondary) {
      ringSecondary.color.setHex(preset.ringSecondary);
      ringSecondary.needsUpdate = true;
    }
    if (rimLight) {
      rimLight.color.setHex(preset.rimColor);
    }
  }, [finish]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL (SwiftShader / llvmpipe / WARP) from GPU renderer string
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x08080a);
    scene.fog = new THREE.FogExp2(0x08080a, 0.055);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 7.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    // Procedural Studio Environment Reflection via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Warm / Cool Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xa3b8d9, 0x161419, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe8cc, 2.2);
    keyLight.position.set(5.5, 6.0, 5.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x6d89b8, 0.95);
    fillLight.position.set(-5.5, -2.5, 3.0);
    scene.add(fillLight);

    const rimLight = new THREE.SpotLight(0xe09f3e, 18, 22, Math.PI / 4, 0.65, 1.4);
    rimLight.position.set(-3.2, 3.8, -4.5);
    rimLight.lookAt(0, 0, 0);
    scene.add(rimLight);

    // --- Composite Multi-Part Sculptural Artifact (THREE.Group, 8+ distinct components) ---
    const sculptureGroup = new THREE.Group();
    // Offset slightly right on desktop so left editorial typography has clean breathing room
    const desktopOffsetX = width >= 1024 ? 1.55 : 0;
    sculptureGroup.position.set(desktopOffsetX, 0.08, 0);
    scene.add(sculptureGroup);

    const initialPreset = FINISH_PRESETS[finishRef.current];

    // Part 1: Twisted Mobius Torus-Knot Core with PBR + onBeforeCompile harmonic vertex ripple
    const coreGeo = new THREE.TorusKnotGeometry(1.12, 0.31, 180, 36, 2, 3);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: initialPreset.coreColor,
      emissive: initialPreset.coreEmissive,
      emissiveIntensity: initialPreset.coreEmissiveIntensity,
      metalness: initialPreset.metalness,
      roughness: initialPreset.roughness,
      clearcoat: initialPreset.clearcoat,
      clearcoatRoughness: 0.08,
      iridescence: initialPreset.iridescence,
      iridescenceIOR: 1.35,
      anisotropy: 0.6,
      envMapIntensity: 1.35,
    });

    coreMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = { value: 0 };
      shader.uniforms.uPointerEnergy = { value: 0 };
      coreMat.userData.shader = shader;

      shader.vertexShader =
        'uniform float uTime;\nuniform float uPointerEnergy;\n' +
        shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        float wave = sin(position.x * 3.4 + uTime * 1.4) * cos(position.y * 3.1 - uTime * 1.1);
        float amp = 0.032 + uPointerEnergy * 0.045;
        transformed += normal * (wave * amp);
        `,
      );
    };

    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.castShadow = !isSoftwareGl;
    coreMesh.receiveShadow = !isSoftwareGl;
    sculptureGroup.add(coreMesh);

    // Part 2: Inner Faceted Quartz Heart
    const innerGeo = new THREE.IcosahedronGeometry(0.46, 0);
    const innerMat = new THREE.MeshPhysicalMaterial({
      color: 0xe09f3e,
      emissive: 0x3a2205,
      emissiveIntensity: 0.55,
      metalness: 0.85,
      roughness: 0.22,
      clearcoat: 1.0,
    });
    const innerCore = new THREE.Mesh(innerGeo, innerMat);
    sculptureGroup.add(innerCore);

    // Part 3: Outer Precision Orbital Gimbal Ring (Brushed Titanium)
    const ringPrimaryGeo = new THREE.TorusGeometry(2.15, 0.022, 16, 128);
    const ringPrimaryMat = new THREE.MeshPhysicalMaterial({
      color: initialPreset.ringColor,
      metalness: 0.94,
      roughness: 0.26,
      anisotropy: 0.85,
      envMapIntensity: 1.4,
    });
    const ringPrimary = new THREE.Mesh(ringPrimaryGeo, ringPrimaryMat);
    ringPrimary.rotation.x = Math.PI * 0.34;
    ringPrimary.rotation.y = -Math.PI * 0.16;
    sculptureGroup.add(ringPrimary);

    // Part 4: Secondary Inner Gimbal Ring (Warm Champagne Bronze)
    const ringSecondaryGeo = new THREE.TorusGeometry(1.78, 0.016, 16, 112);
    const ringSecondaryMat = new THREE.MeshPhysicalMaterial({
      color: initialPreset.ringSecondary,
      metalness: 0.95,
      roughness: 0.16,
      clearcoat: 0.8,
      envMapIntensity: 1.5,
    });
    const ringSecondary = new THREE.Mesh(ringSecondaryGeo, ringSecondaryMat);
    ringSecondary.rotation.x = -Math.PI * 0.28;
    ringSecondary.rotation.z = Math.PI * 0.22;
    sculptureGroup.add(ringSecondary);

    // Part 5: Four Machined Architectural Lugs mounted on Outer Gimbal
    const lugGeo = new THREE.BoxGeometry(0.11, 0.055, 0.075);
    const lugMat = new THREE.MeshStandardMaterial({
      color: 0x22252e,
      metalness: 0.85,
      roughness: 0.42,
    });
    const lugGroup = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      const lug = new THREE.Mesh(lugGeo, lugMat);
      lug.position.set(Math.cos(angle) * 2.15, Math.sin(angle) * 2.15, 0);
      lug.rotation.z = angle;
      lugGroup.add(lug);
    }
    ringPrimary.add(lugGroup);

    // Part 6: Three Orbital Micro-Prism Satellites
    const satGeo = new THREE.OctahedronGeometry(0.068, 0);
    const satMat = new THREE.MeshStandardMaterial({
      color: 0xe09f3e,
      emissive: 0x553008,
      emissiveIntensity: 0.6,
      metalness: 0.9,
      roughness: 0.15,
    });
    const satellites: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const sat = new THREE.Mesh(satGeo, satMat);
      const a = (i * Math.PI * 2) / 3;
      sat.position.set(Math.cos(a) * 1.78, Math.sin(a) * 1.78, 0);
      ringSecondary.add(sat);
      satellites.push(sat);
    }

    // Part 7: Grounded Architectural Horizon Reference Ring (below sculpture)
    const horizonGeo = new THREE.RingGeometry(1.95, 1.985, 96);
    const horizonMat = new THREE.MeshBasicMaterial({
      color: 0xf3f1ec,
      transparent: true,
      opacity: 0.11,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const horizonRing = new THREE.Mesh(horizonGeo, horizonMat);
    horizonRing.rotation.x = -Math.PI / 2;
    horizonRing.position.set(desktopOffsetX, -2.35, 0);
    scene.add(horizonRing);

    // Part 8: Instanced Spatial Particle Constellation (90 micro-nodes)
    const particleCount = 90;
    const partGeo = new THREE.OctahedronGeometry(0.022, 0);
    const partMat = new THREE.MeshStandardMaterial({
      color: 0xd9d5cc,
      metalness: 0.7,
      roughness: 0.35,
    });
    const instancedParticles = new THREE.InstancedMesh(
      partGeo,
      partMat,
      particleCount,
    );
    const particleData: {
      radius: number;
      angle: number;
      y: number;
      speed: number;
      scale: number;
    }[] = [];

    for (let i = 0; i < particleCount; i++) {
      const radius = 2.6 + Math.random() * 4.4;
      const angle = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 4.8;
      const speed = 0.05 + Math.random() * 0.12;
      const scale = 0.65 + Math.random() * 0.9;
      particleData.push({ radius, angle, y, speed, scale });

      _instDummy.position.set(
        desktopOffsetX + Math.cos(angle) * radius,
        y,
        Math.sin(angle) * radius - 1.2,
      );
      _instDummy.scale.setScalar(scale);
      _instDummy.updateMatrix();
      instancedParticles.setMatrixAt(i, _instDummy.matrix);
    }
    instancedParticles.instanceMatrix.needsUpdate = true;
    instancedParticles.frustumCulled = false;
    scene.add(instancedParticles);

    materialsRef.current = {
      core: coreMat,
      ringPrimary: ringPrimaryMat,
      ringSecondary: ringSecondaryMat,
      rimLight,
      isSoftwareGl,
    };

    // Pre-warm shaders on hardware GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer interactivity & drag impulse
    let pointerX = 0;
    let pointerY = 0;
    let pointerVelocity = 0;
    let isDragging = false;
    let prevDragX = 0;
    let prevDragY = 0;
    let dragRotX = 0;
    let dragRotY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      const dx = nx - pointerX;
      const dy = ny - pointerY;
      pointerVelocity = Math.min(1, pointerVelocity + Math.hypot(dx, dy) * 1.8);
      pointerX = nx;
      pointerY = ny;

      if (isDragging) {
        dragRotY += (e.clientX - prevDragX) * 0.006;
        dragRotX += (e.clientY - prevDragY) * 0.006;
        prevDragX = e.clientX;
        prevDragY = e.clientY;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevDragX = e.clientX;
      prevDragY = e.clientY;
    };

    const handlePointerUp = () => {
      isDragging = false;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);

    // Resize handler
    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      const offsetX = width >= 1024 ? 1.55 : 0;
      sculptureGroup.position.x = offsetX;
      horizonRing.position.x = offsetX;
    };
    window.addEventListener('resize', handleResize);

    // WebGL context loss safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener(
      'webglcontextrestored',
      onContextRestored,
    );

    // Animation loop with Software WebGL afterDraw pacing
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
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

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const scrollNorm = scrollProgressRef.current;

      // Damped pointer drift
      _mouseOffset.x = THREE.MathUtils.damp(
        _mouseOffset.x,
        pointerX * 0.28,
        4.5,
        delta,
      );
      _mouseOffset.y = THREE.MathUtils.damp(
        _mouseOffset.y,
        pointerY * 0.2,
        4.5,
        delta,
      );
      pointerVelocity = THREE.MathUtils.damp(pointerVelocity, 0, 3.2, delta);

      // Update vertex shader uniforms
      if (coreMat.userData.shader) {
        coreMat.userData.shader.uniforms.uTime.value = prefersReducedMotion
          ? 0
          : elapsed;
        coreMat.userData.shader.uniforms.uPointerEnergy.value =
          prefersReducedMotion ? 0 : pointerVelocity;
      }

      if (!prefersReducedMotion) {
        _targetRot.set(
          elapsed * 0.16 + _mouseOffset.y * 0.9 + dragRotX + scrollNorm * 1.4,
          elapsed * 0.24 + _mouseOffset.x * 1.1 + dragRotY + scrollNorm * 2.1,
          elapsed * 0.08,
        );

        coreMesh.rotation.x = THREE.MathUtils.damp(
          coreMesh.rotation.x,
          _targetRot.x,
          5,
          delta,
        );
        coreMesh.rotation.y = THREE.MathUtils.damp(
          coreMesh.rotation.y,
          _targetRot.y,
          5,
          delta,
        );

        innerCore.rotation.y = -elapsed * 0.45;
        innerCore.rotation.x = elapsed * 0.3;

        ringPrimary.rotation.z = elapsed * 0.14;
        ringPrimary.rotation.x = Math.PI * 0.34 + _mouseOffset.y * 0.25;
        ringSecondary.rotation.y = -elapsed * 0.22;
        ringSecondary.rotation.z = Math.PI * 0.22 + scrollNorm * 0.8;

        for (let i = 0; i < satellites.length; i++) {
          satellites[i].rotation.x += delta * 1.1;
          satellites[i].rotation.y += delta * 0.8;
        }

        // Scroll depth zoom & elevation shift
        const targetPosY = 0.08 - scrollNorm * 1.45;
        const targetCamZ = 7.6 + scrollNorm * 1.8;
        sculptureGroup.position.y = THREE.MathUtils.damp(
          sculptureGroup.position.y,
          targetPosY,
          5,
          delta,
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          targetCamZ,
          5,
          delta,
        );

        const offsetX = width >= 1024 ? 1.55 : 0;
        for (let i = 0; i < particleCount; i++) {
          const p = particleData[i];
          const a = p.angle + elapsed * p.speed * 0.35;
          _instDummy.position.set(
            offsetX + Math.cos(a) * p.radius,
            p.y + Math.sin(elapsed * 0.6 + i) * 0.14,
            Math.sin(a) * p.radius - 1.2,
          );
          _instDummy.rotation.set(elapsed * 0.4 + i, elapsed * 0.3, 0);
          _instDummy.scale.setScalar(p.scale);
          _instDummy.updateMatrix();
          instancedParticles.setMatrixAt(i, _instDummy.matrix);
        }
        instancedParticles.instanceMatrix.needsUpdate = true;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        onContextLost,
      );
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        onContextRestored,
      );

      coreGeo.dispose();
      coreMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      ringPrimaryGeo.dispose();
      ringPrimaryMat.dispose();
      ringSecondaryGeo.dispose();
      ringSecondaryMat.dispose();
      lugGeo.dispose();
      lugMat.dispose();
      satGeo.dispose();
      satMat.dispose();
      horizonGeo.dispose();
      horizonMat.dispose();
      partGeo.dispose();
      partMat.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  return (
    <div
      className="relative w-full h-full select-none cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D Nuvique sculptural artifact"
    >
      <div ref={mountRef} className="w-full h-full" />
      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#08080A] text-[#9C9A95] text-sm">
          Restoring WebGL spatial context...
        </div>
      )}
    </div>
  );
}
