"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { PerspectiveMode } from "@/data/profile";
import { useMotion } from "@/context/MotionContext";
import { useInView } from "@/hooks/useInView";
import { cappedDpr, createCanvas, createRenderer, damp, disposeScene } from "./webgl";
import {
  PARTICLE_COUNT,
  constellationFormation,
  constellationLinks,
  extraFlags,
  ripplesFormation,
  structuresFormation,
} from "./formations";
import { perspectiveFragment, perspectiveVertex } from "./shaders/perspective";
import styles from "./PerspectiveCanvas.module.scss";

const MODE_INDEX: Record<PerspectiveMode, 0 | 1 | 2> = {
  STRUCTURES: 0,
  RIPPLES: 1,
  CONSTELLATION: 2,
};

const STATIC_TIME = 1.35; // frozen frame time when motion is off

interface SceneApi {
  setMode: (mode: PerspectiveMode, immediate: boolean) => void;
  renderStatic: () => void;
  start: () => void;
  stop: () => void;
  setInteractive: (on: boolean) => void;
}

interface Props {
  mode: PerspectiveMode;
  onUnsupported?: () => void;
}

export default function PerspectiveScene({ mode, onUnsupported }: Props) {
  const { motionEnabled } = useMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<SceneApi | null>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const inView = useInView(wrapRef);

  // ---- Build scene once ------------------------------------------------------
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    // Fresh canvas per effect run (safe under React Strict Mode double-mount).
    const canvas = createCanvas(styles.canvas);
    wrap.appendChild(canvas);
    const renderer = createRenderer(canvas);
    if (!renderer) {
      canvas.remove();
      onUnsupported?.();
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
    camera.position.set(0, 1.35, 3.75);
    camera.lookAt(0, -0.1, 0);

    // Geometry with three morph targets
    const posA = structuresFormation();
    const posB = ripplesFormation();
    const posC = constellationFormation();
    const rand = new Float32Array(PARTICLE_COUNT);
    for (let i = 0; i < PARTICLE_COUNT; i++) rand[i] = Math.random();

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(posA, 3));
    geometry.setAttribute("aPosB", new THREE.BufferAttribute(posB, 3));
    geometry.setAttribute("aPosC", new THREE.BufferAttribute(posC, 3));
    geometry.setAttribute("aRand", new THREE.BufferAttribute(rand, 1));
    geometry.setAttribute("aExtra", new THREE.BufferAttribute(extraFlags(), 1));

    const initial = MODE_INDEX[modeRef.current];
    const mix = new THREE.Vector3(initial === 0 ? 1 : 0, initial === 1 ? 1 : 0, initial === 2 ? 1 : 0);
    const targetMix = mix.clone();

    const uniforms = {
      uTime: { value: STATIC_TIME },
      uSize: { value: 2.4 },
      uPixelRatio: { value: cappedDpr() },
      uRot: { value: STATIC_TIME * 0.16 },
      uHover: { value: 0 },
      uMix: { value: mix },
      uMouse: { value: new THREE.Vector3(99, 0, 99) },
      uBase: { value: new THREE.Color("#F4F3EE") },
      uAccent: { value: new THREE.Color("#E85D2A") },
      uGold: { value: new THREE.Color("#F59E0B") },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: perspectiveVertex,
      fragmentShader: perspectiveFragment,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    scene.add(points);

    // Constellation network lines (fade in with the constellation weight)
    const linesGeom = new THREE.BufferGeometry();
    linesGeom.setAttribute("position", new THREE.BufferAttribute(constellationLinks(posC), 3));
    const linesMat = new THREE.LineBasicMaterial({
      color: 0xf4f3ee,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const lines = new THREE.LineSegments(linesGeom, linesMat);
    lines.frustumCulled = false;
    scene.add(lines);

    // ---- Pointer → raycast onto y=0 plane ------------------------------------
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hit = new THREE.Vector3();
    const mouseTarget = new THREE.Vector3(99, 0, 99);
    let hoverTarget = 0;
    let interactive = false;

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive) return;
      const rect = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(plane, hit)) {
        mouseTarget.copy(hit);
        hoverTarget = 1;
      }
    };
    const onPointerLeave = () => {
      hoverTarget = 0;
    };
    wrap.addEventListener("pointermove", onPointerMove);
    wrap.addEventListener("pointerleave", onPointerLeave);

    // ---- Sizing ---------------------------------------------------------------
    const resize = () => {
      const { width, height } = wrap.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setPixelRatio(cappedDpr());
      renderer.setSize(width, height, false);
      uniforms.uPixelRatio.value = renderer.getPixelRatio();
      camera.aspect = width / height;
      // Keep the formation framed on narrow (portrait) canvases.
      camera.fov = camera.aspect < 1 ? 36 / Math.max(camera.aspect, 0.6) : 36;
      camera.updateProjectionMatrix();
      uniforms.uSize.value = Math.min(2.8, Math.max(1.8, width / 230));
      if (!running) draw();
    };

    const draw = () => {
      linesMat.opacity = mix.z * 0.14;
      lines.rotation.y = uniforms.uRot.value;
      renderer.render(scene, camera);
    };

    // ---- Loop -----------------------------------------------------------------
    let running = false;
    let raf = 0;
    let last = performance.now();
    let elapsed = STATIC_TIME;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;
      uniforms.uTime.value = elapsed;
      uniforms.uRot.value = elapsed * 0.16;
      mix.lerp(targetMix, damp(3.2, dt));
      uniforms.uMouse.value.lerp(mouseTarget, damp(8, dt));
      uniforms.uHover.value += (hoverTarget - uniforms.uHover.value) * damp(4, dt);
      draw();
    };

    apiRef.current = {
      setMode(next, immediate) {
        const idx = MODE_INDEX[next];
        targetMix.set(idx === 0 ? 1 : 0, idx === 1 ? 1 : 0, idx === 2 ? 1 : 0);
        if (immediate) {
          mix.copy(targetMix);
          draw();
        }
      },
      renderStatic() {
        uniforms.uTime.value = STATIC_TIME;
        uniforms.uRot.value = STATIC_TIME * 0.16;
        uniforms.uHover.value = 0;
        mix.copy(targetMix);
        draw();
      },
      start() {
        if (running) return;
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(tick);
      },
      stop() {
        running = false;
        cancelAnimationFrame(raf);
      },
      setInteractive(on) {
        interactive = on;
        if (!on) hoverTarget = 0;
      },
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    return () => {
      cancelAnimationFrame(raf);
      running = false;
      ro.disconnect();
      wrap.removeEventListener("pointermove", onPointerMove);
      wrap.removeEventListener("pointerleave", onPointerLeave);
      apiRef.current = null;
      disposeScene(scene, renderer);
      canvas.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Mode changes: morph (motion on) or snap (motion off) -----------------
  useEffect(() => {
    apiRef.current?.setMode(mode, !motionEnabled);
  }, [mode, motionEnabled]);

  // ---- Run loop only when visible AND motion on -----------------------------
  useEffect(() => {
    const api = apiRef.current;
    if (!api) return;
    const run = motionEnabled && inView;
    api.setInteractive(run);
    if (run) api.start();
    else {
      api.stop();
      if (!motionEnabled) api.renderStatic();
    }
  }, [motionEnabled, inView]);

  return (
    <div ref={wrapRef} className={styles.scene} />
  );
}
