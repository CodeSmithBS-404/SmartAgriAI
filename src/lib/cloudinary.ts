import { v2 as cloudinary } from "cloudinary";

let configured = false;

function ensureCloudinaryConfigured(): boolean {
  if (configured) return true;

  const cloudinaryUrl = process.env.CLOUDINARY_URL?.trim();
  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (cloudinaryUrl) {
    cloudinary.config({ secure: true });
    configured = true;
    return true;
  }

  if (cloudName && apiKey && apiSecret) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
    configured = true;
    return true;
  }

  return false;
}

export function isCloudinaryConfigured(): boolean {
  return ensureCloudinaryConfigured();
}

export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
}

/**
 * Uploads a base64/data-URI leaf photo to Cloudinary under `smartagri/leaf-scans`
 * and returns `{ secureUrl, publicId }`. Returns `null` if Cloudinary credentials
 * are missing or the upload fails so DB persistence is never aborted.
 */
export async function uploadLeafScanWithMeta(
  imageDataUri: string,
  scanId: string
): Promise<CloudinaryUploadResult | null> {
  if (!imageDataUri.trim()) return null;
  if (!ensureCloudinaryConfigured()) {
    console.warn(
      "[cloudinary] CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET (or CLOUDINARY_URL) not configured; using inline fallback."
    );
    return null;
  }

  try {
    const result = await cloudinary.uploader.upload(imageDataUri, {
      folder: "smartagri/leaf-scans",
      public_id: scanId,
      resource_type: "image",
      overwrite: true,
      timeout: 10000,
    });
    if (!result.secure_url) return null;
    return {
      secureUrl: result.secure_url,
      publicId: result.public_id || `smartagri/leaf-scans/${scanId}`,
    };
  } catch (err) {
    console.error("[cloudinary] Leaf scan upload failed:", {
      scanId,
      error: err instanceof Error ? err.message : String(err),
    });
    return null;
  }
}

export async function uploadLeafScanToCloudinary(
  imageDataUri: string,
  scanId: string
): Promise<string | null> {
  const res = await uploadLeafScanWithMeta(imageDataUri, scanId);
  return res?.secureUrl ?? null;
}
