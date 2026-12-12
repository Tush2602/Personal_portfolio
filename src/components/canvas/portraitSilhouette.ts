/**
 * Fallback studio portrait used until `/public/images/tushar-portrait.png`
 * exists. A monochrome head-and-shoulders silhouette with an amber rim light
 * on the right edge, fading into #050505 at the chest.
 *
 * The same SVG is used twice:
 *   1. As the server-rendered static <img> (instant first paint).
 *   2. Rasterised onto an offscreen <canvas> as the WebGL texture.
 */

const FIGURE =
  "M20 500 C30 420 90 385 150 372 C165 368 170 350 168 320 C140 300 128 250 130 200 " +
  "C132 130 165 95 200 95 C240 95 270 130 270 195 C272 250 258 298 232 318 " +
  "C230 345 236 366 252 372 C312 385 372 420 382 500 Z";

const HAIR =
  "M130 192 C124 120 165 84 205 85 C252 87 278 126 270 194 C262 150 242 127 205 125 " +
  "C170 125 146 146 130 192 Z";

export const PORTRAIT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="800" height="1000">
<defs>
<linearGradient id="s" x1="0" x2="1" y1="0" y2="0">
<stop offset="0" stop-color="#141413"/><stop offset=".5" stop-color="#55534e"/><stop offset="1" stop-color="#d8d5cc"/>
</linearGradient>
<radialGradient id="k" cx=".6" cy=".36" r=".42">
<stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
</radialGradient>
<linearGradient id="r" x1="0" x2="1" y1="0" y2="0">
<stop offset=".55" stop-color="#E85D2A" stop-opacity="0"/><stop offset=".85" stop-color="#E85D2A"/><stop offset="1" stop-color="#F59E0B"/>
</linearGradient>
<linearGradient id="f" x1="0" x2="0" y1="0" y2="1">
<stop offset=".6" stop-color="#050505" stop-opacity="0"/><stop offset=".97" stop-color="#050505" stop-opacity="1"/>
</linearGradient>
<filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
<clipPath id="c"><path d="${FIGURE}"/></clipPath>
</defs>
<path d="${FIGURE}" fill="url(#s)"/>
<path d="${FIGURE}" fill="url(#k)"/>
<path d="${HAIR}" fill="#0e0e0d"/>
<path d="${FIGURE}" fill="none" stroke="url(#r)" stroke-width="14" filter="url(#b)" opacity=".85"/>
<path d="${FIGURE}" fill="none" stroke="url(#r)" stroke-width="5" clip-path="url(#c)"/>
<rect width="400" height="500" fill="url(#f)"/>
</svg>`;

export const PORTRAIT_FALLBACK_SRC = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(PORTRAIT_SVG)}`;

/** Rasterises the fallback onto an offscreen canvas (800×1000). */
export function rasterizePortraitFallback(): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 800;
      canvas.height = 1000;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("2D context unavailable"));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas);
    };
    img.onerror = () => reject(new Error("Fallback portrait failed to rasterise"));
    img.src = PORTRAIT_FALLBACK_SRC;
  });
}
