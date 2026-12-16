import { v2 as cloudinary } from "cloudinary";
import { getOptimizedCloudinaryUrl } from "@/lib/cloudinary-url";

function configureCloudinary(): boolean {
  const cloudinaryUrl = process.env.CLOUDINARY_URL?.trim();
  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (cloudName && apiKey && apiSecret) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
    return true;
  }

  if (cloudinaryUrl) {
    cloudinary.config({ secure: true });
    return true;
  }

  return false;
}

export function isCloudinaryConfigured(): boolean {
  return configureCloudinary();
}

export interface CloudinaryUploadResult {
  secureUrl: string;
  thumbnailUrl: string;
  publicId: string;
}

/**
 * Uploads a base64/data-URI leaf photo to Cloudinary under `smartagri/leaf-scans`
 * and returns `{ secureUrl, thumbnailUrl, publicId }`. Returns `null` if Cloudinary
 * credentials are missing or the upload fails so DB persistence is never aborted.
 */
export async function uploadLeafScanWithMeta(
  imageDataUri: string,
  scanId: string
): Promise<CloudinaryUploadResult | null> {
  if (!imageDataUri.trim()) return null;
  if (!configureCloudinary()) {
    console.warn(
      "[cloudinary] CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET (or CLOUDINARY_URL) not configured; using inline fallback."
    );
    return null;
  }

  try {
    const normalizedInput = imageDataUri.startsWith("data:")
      ? imageDataUri
      : imageDataUri.startsWith("http")
        ? imageDataUri
        : `data:image/jpeg;base64,${imageDataUri}`;

    const result = await cloudinary.uploader.upload(normalizedInput, {
      folder: "smartagri/leaf-scans",
      public_id: scanId,
      resource_type: "image",
      overwrite: true,
      timeout: 12000,
    });
    if (!result.secure_url) return null;
    return {
      secureUrl: result.secure_url,
      thumbnailUrl: getOptimizedCloudinaryUrl(result.secure_url, 480),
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

export async function deleteFromCloudinary(
  publicId?: string | null
): Promise<boolean> {
  const cleanId = publicId?.trim();
  if (!cleanId) return false;
  if (!configureCloudinary()) return false;

  try {
    const res = (await cloudinary.uploader.destroy(cleanId, {
      resource_type: "image",
      invalidate: true,
    })) as { result?: string };
    return res?.result === "ok" || res?.result === "not found";
  } catch (err) {
    console.warn("[cloudinary] Delete failed:", {
      publicId: cleanId,
      error: err instanceof Error ? err.message : String(err),
    });
    return false;
  }
}

export async function uploadAvatarToCloudinary(
  imageDataUri: string,
  userId: string
): Promise<{ secureUrl: string; publicId: string } | null> {
  if (!imageDataUri.trim()) return null;
  if (!configureCloudinary()) {
    return null;
  }

  try {
    const result = await cloudinary.uploader.upload(imageDataUri, {
      folder: "smartagri/avatars",
      public_id: `avatar-${userId}`,
      resource_type: "image",
      overwrite: true,
      invalidate: true,
      transformation: [
        {
          width: 400,
          height: 400,
          crop: "fill",
          gravity: "face",
          quality: "auto",
          fetch_format: "auto",
        },
      ],
      timeout: 12000,
    });
    if (!result.secure_url) return null;
    return {
      secureUrl: result.secure_url,
      publicId: result.public_id || `smartagri/avatars/avatar-${userId}`,
    };
  } catch (err) {
    console.error("[cloudinary] Avatar upload failed:", {
      userId,
      error: err instanceof Error ? err.message : String(err),
    });
    return null;
  }
}
