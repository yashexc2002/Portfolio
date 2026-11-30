"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import * as THREE from "three";
import HeroSceneFallback from "@/components/HeroSceneFallback";

const subscribeMotion = (onStoreChange: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
};

const getMotionSnapshot = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const getMotionServerSnapshot = () => false;

/**
 * Bespoke floating architectural kinetic sculpture using pure vanilla Three.js.
 * - Loaded via `next/dynamic(..., { ssr: false })` to stay React 19 / Next 16 safe.
 * - Desktop: smooth cursor-reactive orbital tilt + calibrated lighting.
 * - Mobile: gentle auto-orbit with capped pixel ratio and lighter geometry.
 * - Reduced motion or missing WebGL: crisp architectural static SVG fallback.
 */
export default function HeroScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeMotion,
    getMotionSnapshot,
    getMotionServerSnapshot,
  );
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || reducedMotion) return;

    const isMobile = window.innerWidth < 768;
    const width = container.clientWidth || 340;
    const height = container.clientHeight || 340;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: isMobile ? "low-power" : "high-performance",
      });
    } catch {
      const id = window.requestAnimationFrame(() => setWebglUnavailable(true));
      return () => window.cancelAnimationFrame(id);
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0, 6.4);

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    /* ── Architectural Studio Lighting ── */
    const ambientLight = new THREE.AmbientLight(0xf2efe9, 0.75);
    const keyLight = new THREE.DirectionalLight(0xf2efe9, 2.2);
    keyLight.position.set(4, 5, 5);
    const rimLight = new THREE.PointLight(0xe85d2a, 4.5, 14);
    rimLight.position.set(-3.2, -1.8, 3.2);
    const coolFill = new THREE.DirectionalLight(0x9b978e, 0.8);
    coolFill.position.set(-4, 3, -3);
    scene.add(ambientLight, keyLight, rimLight, coolFill);

    /* ── Geometry Detail Budget ── */
    const radialSegs = isMobile ? 48 : 96;
    const tubularSegs = isMobile ? 10 : 18;

    /* ── Materials ── */
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a1e,
      metalness: 0.82,
      roughness: 0.28,
    });

    const vermilionMetalMat = new THREE.MeshStandardMaterial({
      color: 0xe85d2a,
      metalness: 0.55,
      roughness: 0.32,
      emissive: 0xe85d2a,
      emissiveIntensity: 0.18,
    });

    const wireBoneMat = new THREE.MeshBasicMaterial({
      color: 0xf2efe9,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    });

    const edgeBoneMat = new THREE.LineBasicMaterial({
      color: 0xf2efe9,
      transparent: true,
      opacity: 0.28,
    });

    const edgeVermilionMat = new THREE.LineBasicMaterial({
      color: 0xe85d2a,
      transparent: true,
      opacity: 0.75,
    });

    const disposables: Array<{ dispose: () => void }> = [
      darkMetalMat,
      vermilionMetalMat,
      wireBoneMat,
      edgeBoneMat,
      edgeVermilionMat,
    ];

    const sculpture = new THREE.Group();
    scene.add(sculpture);

    // 1. Outer wireframe datum ring (bone hairline)
    const outerRingGeo = new THREE.TorusGeometry(2.05, 0.012, 8, radialSegs);
    const outerRing = new THREE.Mesh(outerRingGeo, wireBoneMat);
    outerRing.rotation.set(0.45, 0.15, 0.22);
    disposables.push(outerRingGeo);

    // 2. Primary vermilion kinetic orbital ring
    const vermilionRingGeo = new THREE.TorusGeometry(1.62, 0.024, tubularSegs, radialSegs);
    const vermilionRing = new THREE.Mesh(vermilionRingGeo, vermilionMetalMat);
    vermilionRing.rotation.set(-0.72, 0.2, 0.85);
    disposables.push(vermilionRingGeo);

    // 3. Inner brushed metallic charcoal ring (#1A1A1E)
    const innerRingGeo = new THREE.TorusGeometry(1.18, 0.035, tubularSegs, Math.round(radialSegs * 0.8));
    const innerRing = new THREE.Mesh(innerRingGeo, darkMetalMat);
    innerRing.rotation.set(1.12, -0.45, 0.1);
    disposables.push(innerRingGeo);

    // 4. Layered geometric architectural slabs with precision edge lines
    const createArchitecturalSlab = (
      w: number,
      h: number,
      d: number,
      edgeMat: THREE.LineBasicMaterial,
    ) => {
      const boxGeo = new THREE.BoxGeometry(w, h, d);
      const edgesGeo = new THREE.EdgesGeometry(boxGeo);
      const mesh = new THREE.Mesh(boxGeo, darkMetalMat);
      const wireframe = new THREE.LineSegments(edgesGeo, edgeMat);
      mesh.add(wireframe);
      disposables.push(boxGeo, edgesGeo);
      return mesh;
    };

    const slabPrimary = createArchitecturalSlab(1.85, 0.045, 0.76, edgeBoneMat);
    slabPrimary.position.set(0.12, 0.28, 0.05);
    slabPrimary.rotation.set(0.18, -0.35, 0.14);

    const slabCantilever = createArchitecturalSlab(0.54, 0.036, 1.52, edgeVermilionMat);
    slabCantilever.position.set(-0.24, -0.26, 0.18);
    slabCantilever.rotation.set(-0.25, 0.42, -0.18);

    const slabVertical = createArchitecturalSlab(0.032, 1.44, 0.46, edgeBoneMat);
    slabVertical.position.set(0.28, -0.05, -0.22);
    slabVertical.rotation.set(0.1, 0.55, 0.22);

    // 5. Central vermilion core octahedron
    const coreGeo = new THREE.OctahedronGeometry(0.16, 0);
    const coreMesh = new THREE.Mesh(coreGeo, vermilionMetalMat);
    disposables.push(coreGeo);

    sculpture.add(
      outerRing,
      vermilionRing,
      innerRing,
      slabPrimary,
      slabCantilever,
      slabVertical,
      coreMesh,
    );

    /* ── Cursor Tracking & Animation Loop ── */
    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };

    const onPointerMove = (e: PointerEvent) => {
      if (isMobile) return;
      targetPointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      targetPointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    if (!isMobile) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    let frameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      currentPointer.x += (targetPointer.x - currentPointer.x) * 0.045;
      currentPointer.y += (targetPointer.y - currentPointer.y) * 0.045;

      sculpture.rotation.y = t * (isMobile ? 0.18 : 0.12) + currentPointer.x * 0.36;
      sculpture.rotation.x = Math.sin(t * 0.22) * 0.09 + currentPointer.y * 0.22;

      outerRing.rotation.z = 0.22 + Math.sin(t * 0.2) * 0.1;
      vermilionRing.rotation.y = 0.2 + t * 0.16;
      innerRing.rotation.x = 1.12 + Math.cos(t * 0.24) * 0.14;

      slabPrimary.position.y = 0.28 + Math.sin(t * 0.65) * 0.08;
      slabCantilever.position.y = -0.26 + Math.cos(t * 0.55) * 0.08;
      slabVertical.rotation.y = 0.55 + Math.sin(t * 0.3) * 0.12;

      coreMesh.rotation.y = -t * 0.45;
      coreMesh.rotation.x = t * 0.25;

      renderer.render(scene, camera);
    };

    animate();

    /* ── Responsive Resize ── */
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onPointerMove);
      resizeObserver.disconnect();
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  if (reducedMotion || webglUnavailable) {
    return <HeroSceneFallback />;
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full touch-pan-y"
      aria-hidden="true"
    />
  );
}
