"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createCanvas, createRenderer, cappedDpr, disposeScene, isMobileViewport } from "./webgl";
import { rasterizePortraitFallback } from "./portraitSilhouette";
import { portraitFragment, portraitVertex } from "./shaders/portrait";
import styles from "./HeroPortrait.module.scss";

/**
 * Canvas overflow around the 4:5 portrait frame (fractions of frame size) so
 * dispersing dots can travel beyond the photo without clipping.
 */
export const PORTRAIT_PAD = { x: 0.35, top: 0.6, bottom: 0.06 } as const;

const FRAME_W = 0.8; // world units (4:5)
const FRAME_H = 1.0;
const FRAME_ASPECT = FRAME_W / FRAME_H;

interface Props {
  src: string | null; // null → generated silhouette
  imageRef: RefObject<HTMLElement | null>;
}

export default function HeroPortraitShader({ src, imageRef }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    // Fresh canvas per effect run: React Strict Mode mounts twice in dev and a
    // canvas whose context was force-lost can't produce a new WebGL context.
    const canvas = createCanvas(styles.canvas);
    wrap.appendChild(canvas);
    const renderer = createRenderer(canvas);
    if (!renderer) {
      canvas.remove();
      return; // no WebGL → static image remains
    }

    let disposed = false;
    let kickRef: () => void = () => {};
    let raf = 0;
    let lastCleared = false;

    // ---- Scene / camera ----------------------------------------------------
    const scene = new THREE.Scene();
    const halfW = FRAME_W / 2 + PORTRAIT_PAD.x * FRAME_W;
    const camera = new THREE.OrthographicCamera(
      -halfW,
      halfW,
      FRAME_H / 2 + PORTRAIT_PAD.top * FRAME_H,
      -FRAME_H / 2 - PORTRAIT_PAD.bottom * FRAME_H,
      -10,
      10,
    );
    camera.position.z = 2;

    // ---- Point lattice -----------------------------------------------------
    const mobile = isMobileViewport();
    const cols = mobile ? 76 : 130;
    const rows = mobile ? 94 : 160;
    const count = cols * rows;
    const positions = new Float32Array(count * 3);
    const uvs = new Float32Array(count * 2);
    const rands = new Float32Array(count);
    let i = 0;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const u = (x + 0.5) / cols;
        const v = (y + 0.5) / rows;
        positions[i * 3] = (u - 0.5) * FRAME_W;
        positions[i * 3 + 1] = (v - 0.5) * FRAME_H;
        positions[i * 3 + 2] = 0;
        uvs[i * 2] = u;
        uvs[i * 2 + 1] = v;
        rands[i] = Math.random();
        i++;
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aUv", new THREE.BufferAttribute(uvs, 2));
    geometry.setAttribute("aRand", new THREE.BufferAttribute(rands, 1));

    const material = new THREE.ShaderMaterial({
      vertexShader: portraitVertex,
      fragmentShader: portraitFragment,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uTex: { value: null as THREE.Texture | null },
        uProgress: { value: 0 },
        uTime: { value: 0 },
        uPointSize: { value: 3 },
        uPixelRatio: { value: cappedDpr() },
        uUvScale: { value: new THREE.Vector2(1, 1) },
        uUvOffset: { value: new THREE.Vector2(0, 0) },
        uKeepColor: { value: src ? 0 : 1 },
        uAccent: { value: new THREE.Color("#E85D2A") },
        uGold: { value: new THREE.Color("#F59E0B") },
        uIvory: { value: new THREE.Color("#F4F3EE") },
      },
    });
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    scene.add(points);

    // ---- Texture (photo or generated silhouette) ---------------------------
    const applyTexture = (tex: THREE.Texture, w: number, h: number) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      // object-fit: cover, centered
      const texAspect = w / h;
      const scale = material.uniforms.uUvScale.value as THREE.Vector2;
      const offset = material.uniforms.uUvOffset.value as THREE.Vector2;
      if (texAspect > FRAME_ASPECT) {
        scale.set(FRAME_ASPECT / texAspect, 1);
        offset.set((1 - scale.x) / 2, 0);
      } else {
        scale.set(1, texAspect / FRAME_ASPECT);
        offset.set(0, (1 - scale.y) / 2);
      }
      material.uniforms.uTex.value = tex;
    };

    if (src) {
      // The lattice samples at most 130×160 cells, so a 384px-wide optimised
      // copy (served by Next's image optimiser, ~30 KB) is plenty — no need to
      // download the full-resolution original a second time.
      const optimised = `/_next/image?url=${encodeURIComponent(src)}&w=384&q=75`;
      const onLoad = (tex: THREE.Texture) => {
        const img = tex.image as HTMLImageElement;
        applyTexture(tex, img.naturalWidth || img.width, img.naturalHeight || img.height);
        kickRef();
      };
      // Fall back to the original file if the optimiser is unavailable.
      new THREE.TextureLoader().load(optimised, onLoad, undefined, () => new THREE.TextureLoader().load(src, onLoad));
    } else {
      rasterizePortraitFallback()
        .then((c) => {
          applyTexture(new THREE.CanvasTexture(c), c.width, c.height);
          kickRef();
        })
        .catch(() => {
          /* static image stays visible */
        });
    }

    // ---- Sizing ------------------------------------------------------------
    const resize = () => {
      const { width, height } = wrap.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setPixelRatio(cappedDpr());
      renderer.setSize(width, height, false);
      material.uniforms.uPixelRatio.value = renderer.getPixelRatio();
      const frameWidthPx = width / (1 + PORTRAIT_PAD.x * 2);
      material.uniforms.uPointSize.value = (frameWidthPx / cols) * 1.18;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    // ---- Visibility ------------------------------------------------------------
    // ---- Loop state — declared BEFORE the observers below, because GSAP can
    //      fire onUpdate synchronously while the ScrollTrigger is being created.
    const t0 = performance.now();
    let visible = true;
    let progress = 0;
    let running = false;

    const shouldRun = () => !disposed && visible && progress > 0.001 && Boolean(material.uniforms.uTex.value);

    const frame = () => {
      if (!shouldRun()) {
        running = false;
        if (!lastCleared) {
          renderer.clear(); // at rest the static photo is shown
          lastCleared = true;
        }
        return;
      }
      lastCleared = false;
      material.uniforms.uProgress.value = progress;
      material.uniforms.uTime.value = (performance.now() - t0) / 1000;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };

    // Starts the loop only while visible AND scrolled into the effect.
    const kick = () => {
      if (running || !shouldRun()) return;
      running = true;
      raf = requestAnimationFrame(frame);
    };
    kickRef = kick;

    const setImageOpacity = (p: number) => {
      const img = imageRef.current;
      if (!img) return;
      const k = Math.min(1, Math.max(0, p / 0.24));
      img.style.opacity = String(1 - k * k * (3 - 2 * k));
    };

    // ---- Visibility ------------------------------------------------------------
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        kick();
      },
      { rootMargin: "0px" },
    );
    io.observe(wrap);

    // ---- Scroll progress (GSAP ScrollTrigger, scrub) -----------------------
    const hero = wrap.closest<HTMLElement>("[data-hero]") ?? wrap;
    const st = ScrollTrigger.create({
      trigger: hero,
      start: "top top",
      end: "bottom top",
      scrub: true,
      // Opacity only changes when the scroll position does — not every frame.
      onUpdate: (self) => {
        progress = self.progress;
        setImageOpacity(progress);
        kick();
      },
    });
    progress = st.progress;
    setImageOpacity(progress);
    kick();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      st.kill();
      if (imageRef.current) imageRef.current.style.opacity = "";
      disposeScene(scene, renderer);
      canvas.remove();
    };
  }, [src, imageRef]);

  return (
    <div
      ref={wrapRef}
      className={styles.canvasWrap}
      style={{
        left: `${-PORTRAIT_PAD.x * 100}%`,
        right: `${-PORTRAIT_PAD.x * 100}%`,
        top: `${-PORTRAIT_PAD.top * 100}%`,
        bottom: `${-PORTRAIT_PAD.bottom * 100}%`,
      }}
      aria-hidden="true"
    />
  );
}
