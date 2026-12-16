export interface PreparedLeafPreview {
  previewBlob: Blob;
  compressedBytes: number;
  width: number;
  height: number;
}

export interface PreparedLeafImages {
  /** Resized max 1280px JPEG (<480 KB) safe for Gemini Vision & Cloudinary */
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
const ANALYSIS_MAX_BYTES = 460 * 1024;
const THUMB_MAX_DIM = 420;

export function formatBytesCompact(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  const kb = Math.max(1, Math.round(bytes / 1024));
  return `${kb} KB`;
}

function yieldPaintFrame(): Promise<void> {
  if (typeof window === "undefined" || typeof requestAnimationFrame !== "function") {
    return Promise.resolve();
  }
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

function canvasToBlobAsync(
  canvas: HTMLCanvasElement,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/jpeg", quality);
  });
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Failed to read image blob."));
    };
    reader.onerror = () => reject(new Error("Failed to read image blob."));
    reader.readAsDataURL(blob);
  });
}

function loadImageElement(sourceUrl: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = sourceUrl;
  });
}

async function renderScaledJpegBlob(
  img: HTMLImageElement,
  maxDimension: number,
  initialQuality: number,
  maxBytes?: number
): Promise<{ blob: Blob; width: number; height: number } | null> {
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
  if (!ctx) return null;

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  let quality = initialQuality;
  let blob = await canvasToBlobAsync(canvas, quality);
  if (!blob) return null;

  if (maxBytes) {
    while (blob.size > maxBytes && quality > 0.36) {
      quality = Number((quality - 0.1).toFixed(2));
      const nextBlob = await canvasToBlobAsync(canvas, quality);
      if (!nextBlob) break;
      blob = nextBlob;
    }
  }

  return { blob, width: targetW, height: targetH };
}

/** Non-blocking compression to a Blob for ObjectURL previews (zero base64 in React state). */
export async function prepareLeafPreviewBlob(
  sourceUrl: string
): Promise<PreparedLeafPreview | null> {
  if (typeof window === "undefined" || !sourceUrl.trim()) return null;
  await yieldPaintFrame();
  const img = await loadImageElement(sourceUrl);
  if (!img) return null;
  await yieldPaintFrame();
  const scaled = await renderScaledJpegBlob(
    img,
    ANALYSIS_MAX_DIM,
    0.82,
    ANALYSIS_MAX_BYTES
  );
  if (!scaled) return null;
  return {
    previewBlob: scaled.blob,
    compressedBytes: scaled.blob.size,
    width: scaled.width,
    height: scaled.height,
  };
}

/** Full base64 payload encoding used strictly inside `runDiagnosis()` right before API fetch. */
export async function prepareLeafImages(
  sourceUrl: string
): Promise<PreparedLeafImages | null> {
  if (typeof window === "undefined" || !sourceUrl.trim()) return null;

  await yieldPaintFrame();
  const img = await loadImageElement(sourceUrl);
  if (!img) return null;

  await yieldPaintFrame();
  const analysis = await renderScaledJpegBlob(
    img,
    ANALYSIS_MAX_DIM,
    0.82,
    ANALYSIS_MAX_BYTES
  );
  const thumb = await renderScaledJpegBlob(img, THUMB_MAX_DIM, 0.72, 70 * 1024);
  if (!analysis || !thumb) return null;

  const [analysisDataUrl, thumbnailDataUrl] = await Promise.all([
    blobToDataUrl(analysis.blob),
    blobToDataUrl(thumb.blob),
  ]);
  const analysisBase64 = analysisDataUrl.split(",")[1] || "";

  return {
    analysisDataUrl,
    analysisBase64,
    compressedBytes: analysis.blob.size,
    width: analysis.width,
    height: analysis.height,
    thumbnailDataUrl,
  };
}
