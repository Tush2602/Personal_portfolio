import * as THREE from "three";

/** Max device-pixel-ratio: 2 on desktop, 1.5 on mobile. */
export function cappedDpr(): number {
  if (typeof window === "undefined") return 1;
  const mobile = window.matchMedia("(max-width: 767px)").matches;
  return Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
}

export function isMobileViewport(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;
}

/** Creates a detached <canvas>; callers append it and remove it on cleanup. */
export function createCanvas(className?: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  if (className) canvas.className = className;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.display = "block";
  return canvas;
}

/** Creates a transparent renderer, or returns null when WebGL is unavailable. */
export function createRenderer(canvas: HTMLCanvasElement): THREE.WebGLRenderer | null {
  try {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false, // points are antialiased in the fragment shader
      powerPreference: "high-performance",
      premultipliedAlpha: true,
    });
    renderer.setPixelRatio(cappedDpr());
    renderer.setClearColor(0x000000, 0);
    return renderer;
  } catch {
    return null;
  }
}

/** Disposes every geometry / material / texture under `root`, then the renderer. */
export function disposeScene(root: THREE.Object3D, renderer?: THREE.WebGLRenderer | null) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    mesh.geometry?.dispose();
    const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
    const mats = Array.isArray(mat) ? mat : mat ? [mat] : [];
    for (const m of mats) {
      const uniforms = (m as THREE.ShaderMaterial).uniforms;
      if (uniforms) {
        for (const key of Object.keys(uniforms)) {
          const v = uniforms[key]?.value;
          if (v instanceof THREE.Texture) v.dispose();
        }
      }
      m.dispose();
    }
  });
  if (renderer) {
    renderer.dispose();
    renderer.forceContextLoss();
  }
}

/** Frame-rate independent exponential smoothing factor. */
export function damp(lambda: number, dt: number): number {
  return 1 - Math.exp(-lambda * dt);
}
