import { NextRequest, NextResponse } from "next/server";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  checkRateLimit,
  rateLimitResponse,
  verifyCsrfOrigin,
} from "@/lib/apiSecurity";
import {
  deleteFromCloudinary,
  isCloudinaryConfigured,
  uploadAvatarToCloudinary,
} from "@/lib/cloudinary";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";

const MAX_AVATAR_BYTES = 3 * 1024 * 1024; // 3 MB
const RATE_LIMIT_AVATAR = 10; // 10 req/min

function hasValidRasterSignature(buf: Uint8Array, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === "image/png") {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (mime === "image/webp") {
    return (
      buf[0] === 0x52 &&
      buf[1] === 0x49 &&
      buf[2] === 0x46 &&
      buf[3] === 0x46 &&
      buf[8] === 0x57 &&
      buf[9] === 0x45 &&
      buf[10] === 0x42 &&
      buf[11] === 0x50
    );
  }
  return false;
}

export async function POST(request: NextRequest) {
  const csrfErr = verifyCsrfOrigin(request);
  if (csrfErr) return csrfErr;

  const { user, supabase, errorResponse } = await requireAuthenticatedUser(request);
  if (errorResponse || !user || !supabase) {
    return (
      errorResponse ??
      NextResponse.json({ error: "Authentication required." }, { status: 401 })
    );
  }

  const rl = checkRateLimit(`profile:avatar:${user.id}`, RATE_LIMIT_AVATAR);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      { error: "Cloudinary image storage is not configured." },
      { status: 500 }
    );
  }

  let mimeType = "";
  let base64 = "";
  let rawBytes: Uint8Array | null = null;

  const contentType = request.headers.get("content-type")?.toLowerCase() || "";
  if (contentType.includes("multipart/form-data")) {
    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        { error: "Invalid multipart form upload." },
        { status: 400 }
      );
    }

    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Missing profile image file." },
        { status: 400 }
      );
    }

    mimeType = file.type.trim().toLowerCase();
    if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
      return NextResponse.json(
        { error: "Only JPEG, PNG, or WebP images are allowed." },
        { status: 400 }
      );
    }
    if (file.size <= 0 || file.size > MAX_AVATAR_BYTES) {
      return NextResponse.json(
        { error: "Profile photo must be under 3 MB." },
        { status: 413 }
      );
    }

    const arrayBuf = await file.arrayBuffer();
    rawBytes = new Uint8Array(arrayBuf);
    base64 = Buffer.from(rawBytes).toString("base64");
  } else {
    let body: { imageBase64?: unknown; mimeType?: unknown } = {};
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    mimeType =
      typeof body.mimeType === "string"
        ? body.mimeType.trim().toLowerCase()
        : "";
    if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) {
      return NextResponse.json(
        { error: "Only JPEG, PNG, or WebP images are allowed." },
        { status: 400 }
      );
    }

    if (typeof body.imageBase64 !== "string" || !body.imageBase64.trim()) {
      return NextResponse.json(
        { error: "Missing profile image data." },
        { status: 400 }
      );
    }

    const cleaned = body.imageBase64.replace(/^data:[^;]+;base64,/, "").replace(/\s+/g, "");
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(cleaned)) {
      return NextResponse.json(
        { error: "Invalid base64 image payload." },
        { status: 400 }
      );
    }

    const decoded = Buffer.from(cleaned, "base64");
    if (decoded.byteLength <= 0 || decoded.byteLength > MAX_AVATAR_BYTES) {
      return NextResponse.json(
        { error: "Profile photo must be under 3 MB." },
        { status: 413 }
      );
    }
    rawBytes = new Uint8Array(decoded);
    base64 = cleaned;
  }

  if (!rawBytes || !hasValidRasterSignature(rawBytes, mimeType)) {
    return NextResponse.json(
      { error: "Image file signature does not match JPEG, PNG, or WebP." },
      { status: 400 }
    );
  }

  const dataUri = `data:${mimeType};base64,${base64}`;
  const uploaded = await uploadAvatarToCloudinary(dataUri, user.id);
  if (!uploaded?.secureUrl) {
    return NextResponse.json(
      { error: "Failed to upload profile photo to Cloudinary." },
      { status: 502 }
    );
  }

  const [{ error: profileErr }, { error: authErr }] = await Promise.all([
    supabase.from("profiles").upsert({
      id: user.id,
      avatar_url: uploaded.secureUrl,
      updated_at: new Date().toISOString(),
    }),
    supabase.auth.updateUser({
      data: { avatar_url: uploaded.secureUrl },
    }),
  ]);

  if (profileErr) {
    console.error("[profile/avatar:POST] Supabase profile upsert error:", {
      userId: user.id,
      message: profileErr.message,
    });
    return NextResponse.json(
      { error: "Photo uploaded, but failed to save profile record." },
      { status: 500 }
    );
  }

  if (authErr) {
    console.warn("[profile/avatar:POST] auth metadata warning:", authErr.message);
  }

  return NextResponse.json(
    { avatarUrl: uploaded.secureUrl },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(request: NextRequest) {
  const csrfErr = verifyCsrfOrigin(request);
  if (csrfErr) return csrfErr;

  const { user, supabase, errorResponse } = await requireAuthenticatedUser(request);
  if (errorResponse || !user || !supabase) {
    return (
      errorResponse ??
      NextResponse.json({ error: "Authentication required." }, { status: 401 })
    );
  }

  const rl = checkRateLimit(`profile:avatar:${user.id}`, RATE_LIMIT_AVATAR);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  await deleteFromCloudinary(`smartagri/avatars/avatar-${user.id}`).catch(() => false);

  const [{ error: profileErr }, { error: authErr }] = await Promise.all([
    supabase
      .from("profiles")
      .upsert({
        id: user.id,
        avatar_url: null,
        updated_at: new Date().toISOString(),
      }),
    supabase.auth.updateUser({
      data: { avatar_url: null },
    }),
  ]);

  if (profileErr) {
    return NextResponse.json(
      { error: profileErr.message },
      { status: 500 }
    );
  }

  if (authErr) {
    console.warn("[profile/avatar:DELETE] auth metadata warning:", authErr.message);
  }

  return NextResponse.json(
    { avatarUrl: null },
    { headers: { "Cache-Control": "no-store" } }
  );
}
