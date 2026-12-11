"use client";

import { MutableRefObject, useEffect, useRef } from "react";
import * as THREE from "three";

export interface PointerTracker {
  x: number;
  y: number;
  targetCard: HTMLElement | null;
}

export type WaveMode = "silk" | "wire" | "prism";
export type ThemeMode = "aizome" | "urushi";

interface Props {
  theme: ThemeMode;
  ecoMode: boolean;
  inspect3D: boolean;
  waveMode: WaveMode;
  turbulence: number;
  elevation: number;
  shockwaveSignal: { nx: number; ny: number; seq: number };
  pointerRef: MutableRefObject<PointerTracker>;
  onAutoEco: () => void;
}

export function BackgroundCanvas3D({
  theme,
  ecoMode,
  inspect3D,
  waveMode,
  turbulence,
  elevation,
  shockwaveSignal,
  pointerRef,
  onAutoEco,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const stateRef = useRef({
    theme,
    ecoMode,
    inspect3D,
    waveMode,
    turbulence,
    elevation,
    shockX: 0,
    shockZ: 0,
    shockTime: -99,
    orbitX: 0,
    orbitY: 0.35,
    zoom: 16,
  });

  const threeRefs = useRef<{
    scene?: THREE.Scene;
    silkMat?: THREE.MeshStandardMaterial;
    wireMat?: THREE.MeshBasicMaterial;
    shardMatA?: THREE.MeshStandardMaterial;
    shardMatB?: THREE.MeshStandardMaterial;
    streamMat?: THREE.LineBasicMaterial;
    accentLight?: THREE.PointLight;
    goldLight?: THREE.PointLight;
    silkMesh?: THREE.Mesh;
    shardGroup?: THREE.Group;
  }>({});

  const onAutoEcoRef = useRef(onAutoEco);
  onAutoEcoRef.current = onAutoEco;

  // Keep reactive props synced into animation loop ref
  useEffect(() => {
    stateRef.current.theme = theme;
    const refs = threeRefs.current;
    if (refs.scene && refs.silkMat && refs.wireMat && refs.shardMatA && refs.shardMatB && refs.streamMat && refs.accentLight && refs.goldLight) {
      const isU = theme === "urushi";
      if (refs.scene.fog instanceof THREE.FogExp2) {
        refs.scene.fog.color.setHex(isU ? 0x08070d : 0x060811);
      }
      refs.silkMat.color.setHex(isU ? 0x161124 : 0x101a34);
      refs.wireMat.color.setHex(isU ? 0xec8b6f : 0xddb66b);
      refs.shardMatA.color.setHex(isU ? 0x3ed8a8 : 0xea4c3d);
      refs.shardMatB.color.setHex(isU ? 0xec8b6f : 0xddb66b);
      refs.streamMat.color.setHex(isU ? 0x3ed8a8 : 0xea4c3d);
      refs.accentLight.color.setHex(isU ? 0x3ed8a8 : 0xea4c3d);
      refs.goldLight.color.setHex(isU ? 0xec8b6f : 0xddb66b);
    }
  }, [theme]);

  useEffect(() => {
    stateRef.current.ecoMode = ecoMode;
  }, [ecoMode]);

  useEffect(() => {
    stateRef.current.inspect3D = inspect3D;
  }, [inspect3D]);

  useEffect(() => {
    stateRef.current.waveMode = waveMode;
    const refs = threeRefs.current;
    if (refs.silkMesh && refs.wireMat && refs.shardGroup) {
      refs.silkMesh.visible = waveMode !== "wire";
      refs.wireMat.opacity = waveMode === "wire" ? 0.45 : waveMode === "prism" ? 0.12 : 0.2;
      refs.shardGroup.scale.setScalar(waveMode === "prism" ? 1.55 : 1.0);
    }
  }, [waveMode]);

  useEffect(() => {
    stateRef.current.turbulence = turbulence;
  }, [turbulence]);

  useEffect(() => {
    stateRef.current.elevation = elevation;
  }, [elevation]);

  useEffect(() => {
    if (shockwaveSignal.seq === 0) return;
    stateRef.current.shockX = shockwaveSignal.nx * 16;
    stateRef.current.shockZ = shockwaveSignal.ny * 12;
    stateRef.current.shockTime = 0;
  }, [shockwaveSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(
      stateRef.current.theme === "urushi" ? 0x08070d : 0x060811,
      0.028
    );

    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      120
    );
    camera.position.set(0, 7.5, stateRef.current.zoom);
    camera.lookAt(0, -1, 0);

    scene.add(new THREE.AmbientLight(0xdce6ff, 1.35));
    const dirLight = new THREE.DirectionalLight(0xf3f0ea, 2.8);
    dirLight.position.set(8, 14, 6);
    scene.add(dirLight);

    const isInitialUrushi = stateRef.current.theme === "urushi";
    const accentLight = new THREE.PointLight(
      isInitialUrushi ? 0x3ed8a8 : 0xea4c3d,
      4.5,
      42,
      0
    );
    accentLight.position.set(-10, 4, 4);
    scene.add(accentLight);

    const goldLight = new THREE.PointLight(
      isInitialUrushi ? 0xec8b6f : 0xddb66b,
      3.6,
      40,
      0
    );
    goldLight.position.set(10, 5, -4);
    scene.add(goldLight);

    const world = new THREE.Group();
    scene.add(world);

    const planeGeo = new THREE.PlaneGeometry(46, 32, 52, 36);
    planeGeo.rotateX(-Math.PI / 2);
    const basePos = Float32Array.from(planeGeo.attributes.position.array);

    const silkMat = new THREE.MeshStandardMaterial({
      color: isInitialUrushi ? 0x161124 : 0x101a34,
      emissive: 0x091126,
      metalness: 0.72,
      roughness: 0.28,
      side: THREE.DoubleSide,
      flatShading: true,
      transparent: true,
      opacity: 0.82,
    });
    const silkMesh = new THREE.Mesh(planeGeo, silkMat);
    silkMesh.position.y = -3.4;
    silkMesh.visible = stateRef.current.waveMode !== "wire";
    world.add(silkMesh);

    const wireMat = new THREE.MeshBasicMaterial({
      color: isInitialUrushi ? 0xec8b6f : 0xddb66b,
      wireframe: true,
      transparent: true,
      opacity: stateRef.current.waveMode === "wire" ? 0.45 : 0.2,
    });
    const wireMesh = new THREE.Mesh(planeGeo, wireMat);
    wireMesh.position.y = -3.37;
    world.add(wireMesh);

    const shardGroup = new THREE.Group();
    const shardMatA = new THREE.MeshStandardMaterial({
      color: isInitialUrushi ? 0x3ed8a8 : 0xea4c3d,
      metalness: 0.65,
      roughness: 0.25,
      transparent: true,
      opacity: 0.72,
    });
    const shardMatB = new THREE.MeshStandardMaterial({
      color: isInitialUrushi ? 0xec8b6f : 0xddb66b,
      metalness: 0.8,
      roughness: 0.2,
      transparent: true,
      opacity: 0.65,
    });
    const shardGeo = new THREE.TetrahedronGeometry(0.28, 0);
    const shards: THREE.Mesh[] = [];

    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(shardGeo, i % 3 === 0 ? shardMatA : shardMatB);
      m.scale.setScalar(0.75 + Math.random() * 0.7);
      m.userData = {
        bx: (Math.random() - 0.5) * 30,
        by: -1.5 + Math.random() * 8,
        bz: (Math.random() - 0.5) * 18,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.75,
      };
      m.position.set(m.userData.bx, m.userData.by, m.userData.bz);
      shardGroup.add(m);
      shards.push(m);
    }
    world.add(shardGroup);

    const streamGroup = new THREE.Group();
    const streamMat = new THREE.LineBasicMaterial({
      color: isInitialUrushi ? 0x3ed8a8 : 0xea4c3d,
      transparent: true,
      opacity: 0.34,
    });
    const streamGeos: THREE.BufferGeometry[] = [];
    const streamlines: THREE.Line[] = [];

    for (let s = 0; s < 8; s++) {
      const pts: THREE.Vector3[] = [];
      const zOff = (s - 3.5) * 2.6;
      for (let j = 0; j < 24; j++) {
        pts.push(new THREE.Vector3((j - 11.5) * 1.6, -1.2, zOff));
      }
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      streamGeos.push(lineGeo);
      const line = new THREE.Line(lineGeo, streamMat);
      line.userData = { zOff, phase: s * 0.7 };
      streamGroup.add(line);
      streamlines.push(line);
    }
    world.add(streamGroup);

    threeRefs.current = {
      scene,
      silkMat,
      wireMat,
      shardMatA,
      shardMatB,
      streamMat,
      accentLight,
      goldLight,
      silkMesh,
      shardGroup,
    };

    const handleDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.closest(
          "button, a, input, textarea, .lg-panel, .kuro-drawer, .kuro-agent, .mono-drawer"
        )
      ) {
        return;
      }
      stateRef.current.shockX = ((e.clientX / window.innerWidth) * 2 - 1) * 16;
      stateRef.current.shockZ = ((e.clientY / window.innerHeight) * 2 - 1) * 12;
      stateRef.current.shockTime = 0;
    };
    document.addEventListener("click", handleDocClick);

    let dragging = false;
    let px = 0;
    let py = 0;

    const handleMouseDown = (e: MouseEvent) => {
      if (!stateRef.current.inspect3D) return;
      dragging = true;
      px = e.clientX;
      py = e.clientY;
    };
    const handleMouseUp = () => {
      dragging = false;
    };
    const handleMouseMove = (e: MouseEvent) => {
      if (!dragging || !stateRef.current.inspect3D) return;
      stateRef.current.orbitX += (e.clientX - px) * 0.007;
      stateRef.current.orbitY = Math.max(
        0.1,
        Math.min(1.2, stateRef.current.orbitY + (e.clientY - py) * 0.006)
      );
      px = e.clientX;
      py = e.clientY;
    };
    const handleWheel = (e: WheelEvent) => {
      if (!stateRef.current.inspect3D) return;
      e.preventDefault();
      stateRef.current.zoom = Math.max(
        8,
        Math.min(26, stateRef.current.zoom + e.deltaY * 0.01)
      );
    };

    canvas.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    canvas.addEventListener("wheel", handleWheel, { passive: false });

    const resize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    };
    window.addEventListener("resize", resize);
    resize();

    let paused = document.hidden;
    const handleVisibility = () => {
      paused = document.hidden;
    };
    document.addEventListener("visibilitychange", handleVisibility);

    let rafId = 0;
    let frames = 0;
    let lowFpsTicks = 0;
    let lastFpsCheck = performance.now();
    let last3DFrame = 0;
    let prevNow = performance.now();
    const startNow = prevNow;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (paused) {
        prevNow = now;
        return;
      }

      frames++;
      if (now - lastFpsCheck >= 1000) {
        const fps = frames;
        frames = 0;
        lastFpsCheck = now;
        if (!stateRef.current.ecoMode && fps < 32) {
          lowFpsTicks++;
          if (lowFpsTicks >= 2) {
            onAutoEcoRef.current();
          }
        } else {
          lowFpsTicks = 0;
        }
      }

      if (stateRef.current.ecoMode && now - last3DFrame < 33) return;
      last3DFrame = now;

      const ptr = pointerRef.current;
      const mx = (ptr.x / window.innerWidth) * 2 - 1;
      const my = (ptr.y / window.innerHeight) * 2 - 1;

      if (ptr.targetCard && !stateRef.current.ecoMode) {
        const r = ptr.targetCard.getBoundingClientRect();
        ptr.targetCard.style.setProperty("--mx", `${ptr.x - r.left}px`);
        ptr.targetCard.style.setProperty("--my", `${ptr.y - r.top}px`);
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - prevNow) / 1000));
      prevNow = now;
      const t = (now - startNow) / 1000;

      if (stateRef.current.shockTime >= 0) {
        stateRef.current.shockTime += dt * 11;
      }

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const sp = Math.min(1, window.scrollY / maxScroll);

      const pos = planeGeo.attributes.position as THREE.BufferAttribute;
      const mWorldX = mx * 16;
      const mWorldZ = my * 12;
      const turb = stateRef.current.turbulence * (0.85 + sp * 0.55);
      const elev = stateRef.current.elevation;

      for (let i = 0; i < pos.count; i++) {
        const bx = basePos[i * 3];
        const bz = basePos[i * 3 + 2];
        let y =
          (Math.sin(bx * 0.24 + t * 0.85) * Math.cos(bz * 0.26 + t * 0.65) * 1.15 +
            Math.sin((bx + bz) * 0.16 - t * 0.5) * 0.65) *
          turb *
          elev;

        const md = Math.hypot(bx - mWorldX, bz - mWorldZ);
        if (md < 8.5) {
          y += Math.cos((md / 8.5) * Math.PI * 0.5) * 1.65 * elev;
        }

        if (stateRef.current.shockTime >= 0 && stateRef.current.shockTime < 34) {
          const sd = Math.hypot(
            bx - stateRef.current.shockX,
            bz - stateRef.current.shockZ
          );
          const diff = Math.abs(sd - stateRef.current.shockTime);
          if (diff < 2.6) {
            y +=
              Math.cos((diff / 2.6) * Math.PI * 0.5) *
              2.2 *
              Math.max(0, 1 - stateRef.current.shockTime / 34);
          }
        }
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
      planeGeo.computeVertexNormals();

      for (let i = 0; i < shards.length; i++) {
        const m = shards[i];
        const d = m.userData;
        m.position.y = d.by + Math.sin(t * d.speed + d.phase) * 0.85 + sp * 1.6;
        m.rotation.x += 0.006 * d.speed;
        m.rotation.y += 0.008 * d.speed;
      }

      for (let s = 0; s < streamlines.length; s++) {
        const line = streamlines[s];
        const lp = line.geometry.attributes.position as THREE.BufferAttribute;
        const z0 = line.userData.zOff as number;
        for (let j = 0; j < lp.count; j++) {
          const x = lp.getX(j);
          const md = Math.hypot(x - mWorldX, z0 - mWorldZ);
          lp.setY(
            j,
            -1.1 +
              Math.sin(x * 0.22 + t * 1.3 + (line.userData.phase as number)) * 0.75 +
              (md < 9 ? Math.cos((md / 9) * Math.PI * 0.5) * 1.45 : 0)
          );
        }
        lp.needsUpdate = true;
      }

      if (stateRef.current.inspect3D) {
        const r = stateRef.current.zoom;
        camera.position.x = Math.sin(stateRef.current.orbitX) * r;
        camera.position.z = Math.cos(stateRef.current.orbitX) * r;
        camera.position.y = 2.5 + stateRef.current.orbitY * 12;
      } else {
        camera.position.x += (mx * 1.8 - camera.position.x) * 0.04;
        camera.position.y += (7.2 - sp * 2.4 - my * 0.8 - camera.position.y) * 0.04;
        camera.position.z += (16 - sp * 3.2 - camera.position.z) * 0.04;
      }
      camera.lookAt(0, -1.8, 0);
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("click", handleDocClick);
      document.removeEventListener("visibilitychange", handleVisibility);
      canvas.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("wheel", handleWheel);
      window.removeEventListener("resize", resize);
      planeGeo.dispose();
      shardGeo.dispose();
      silkMat.dispose();
      wireMat.dispose();
      shardMatA.dispose();
      shardMatB.dispose();
      streamMat.dispose();
      streamGeos.forEach((g) => g.dispose());
      renderer.dispose();
    };
  }, [pointerRef]);

  return <canvas ref={canvasRef} id="bg-3d-canvas" aria-hidden="true" />;
}
