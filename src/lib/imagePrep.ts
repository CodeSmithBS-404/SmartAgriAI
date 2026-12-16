export interface PreparedLeafImages {
  /** Resized max 1280px JPEG (<500 KB) safe for Gemini Vision & Cloudinary */
  analysisDataUrl: string;
  /** Raw base64 segment without data URI header */
  analysisBase64: string;
  /** Exact compressed byte length */
  compressedBytes: number;
  /** Target resized dimensions */
  width: number;
  height: number;
  /** Resized max 420px JPEG (~25-55 KB) for instant thumbnails & IndexedDB fallback */
  thumbnailDataUrl: string;
}

const ANALYSIS_MAX_DIM = 1280;
const ANALYSIS_MAX_BYTES = 480 * 1024;
const THUMB_MAX_DIM = 420;

export function formatBytesCompact(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  const kb = Math.max(1, Math.round(bytes / 1024));
  return `${kb} KB`;
}

function renderScaledJpeg(
  img: HTMLImageElement,
  maxDimension: number,
  initialQuality: number,
  maxBytes?: number
): { dataUrl: string; base64: string; bytes: number; width: number; height: number } {
  const origW = img.naturalWidth || img.width || 800;
  const origH = img.naturalHeight || img.height || 600;
  const longest = Math.max(origW, origH);
  const scale = longest > maxDimension ? maxDimension / longest : 1;

  const targetW = Math.max(1, Math.round(origW * scale));
  const targetH = Math.max(1, Math.round(origH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context unavailable.");
  }

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  let quality = initialQuality;
  let dataUrl = canvas.toDataURL("image/jpeg", quality);
  let base64 = dataUrl.split(",")[1] || "";

  if (maxBytes) {
    while (base64.length * 0.75 > maxBytes && quality > 0.36) {
      quality = Number((quality - 0.1).toFixed(2));
      dataUrl = canvas.toDataURL("image/jpeg", quality);
      base64 = dataUrl.split(",")[1] || "";
    }
  }

  return {
    dataUrl,
    base64,
    bytes: Math.round(base64.length * 0.75),
    width: targetW,
    height: targetH,
  };
}

export async function prepareLeafImages(
  sourceUrl: string
): Promise<PreparedLeafImages | null> {
  if (typeof window === "undefined" || !sourceUrl.trim()) return null;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const analysis = renderScaledJpeg(
          img,
          ANALYSIS_MAX_DIM,
          0.82,
          ANALYSIS_MAX_BYTES
        );
        const thumb = renderScaledJpeg(img, THUMB_MAX_DIM, 0.72, 70 * 1024);
        resolve({
          analysisDataUrl: analysis.dataUrl,
          analysisBase64: analysis.base64,
          compressedBytes: analysis.bytes,
          width: analysis.width,
          height: analysis.height,
          thumbnailDataUrl: thumb.dataUrl,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = sourceUrl;
  });
}
