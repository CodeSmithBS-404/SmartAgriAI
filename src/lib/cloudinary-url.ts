/**
 * Injects Cloudinary delivery transforms (`f_auto,q_auto,w_<width>,c_<crop>`) for
 * `res.cloudinary.com` image URLs while leaving data URIs and other URLs intact.
 */
export function getOptimizedCloudinaryUrl(
  url: string,
  width = 960,
  crop: "limit" | "fill" = "limit",
  height?: number
): string {
  const trimmed = (url || "").trim();
  if (!trimmed || trimmed.startsWith("data:") || trimmed.startsWith("blob:")) {
    return trimmed;
  }

  if (
    trimmed.includes("res.cloudinary.com") &&
    trimmed.includes("/image/upload/")
  ) {
    const marker = "/image/upload/";
    const idx = trimmed.indexOf(marker);
    const prefix = trimmed.slice(0, idx + marker.length);
    const rest = trimmed.slice(idx + marker.length);
    if (rest.startsWith("f_auto")) {
      return trimmed;
    }
    const dimPart = height ? `w_${width},h_${height}` : `w_${width}`;
    return `${prefix}f_auto,q_auto,${dimPart},c_${crop}/${rest}`;
  }

  return trimmed;
}
