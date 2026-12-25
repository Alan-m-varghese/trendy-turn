import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { isCloudinaryConfigured } from "@/lib/supabase/config";
import { requireAdminSession } from "@/lib/supabase/auth-guard";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import {
  ALLOWED_UPLOAD_MIME_TYPES,
  MAX_UPLOAD_SIZE_BYTES,
} from "@/lib/security/schemas";

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

function hasValidImageMagicBytes(buf: Buffer): boolean {
  if (buf.length < 12) return false;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
  // PNG: 89 50 4E 47
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  )
    return true;
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  )
    return true;
  // AVIF / HEIF: ....ftyp
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") return true;
  return false;
}

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`upload-sign:${ip}`, { limit: 20, windowMs: 60_000 });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Upload rate limit exceeded." },
      { status: 429, headers: rl.headers }
    );
  }

  const auth = await requireAdminSession();
  if (!auth.authorized) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status, headers: rl.headers }
    );
  }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      {
        error:
          "Cloudinary environment variables are not configured in .env.local.",
      },
      { status: 503, headers: rl.headers }
    );
  }

  configureCloudinary();

  const timestamp = Math.round(Date.now() / 1000);
  const folder = "trendy-turn/products";
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder },
    process.env.CLOUDINARY_API_SECRET!
  );

  return NextResponse.json(
    {
      timestamp,
      signature,
      folder,
      apiKey: process.env.CLOUDINARY_API_KEY,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    },
    { headers: rl.headers }
  );
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`upload-post:${ip}`, { limit: 20, windowMs: 60_000 });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Upload rate limit exceeded." },
      { status: 429, headers: rl.headers }
    );
  }

  const auth = await requireAdminSession();
  if (!auth.authorized) {
    return NextResponse.json(
      { error: auth.error },
      { status: auth.status, headers: rl.headers }
    );
  }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      {
        error:
          "Cloudinary is not configured yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to .env.local.",
      },
      { status: 503, headers: rl.headers }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided in 'file' field." },
        { status: 400, headers: rl.headers }
      );
    }

    if (!ALLOWED_UPLOAD_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Only JPEG, PNG, WebP, and AVIF images are allowed." },
        { status: 400, headers: rl.headers }
      );
    }

    if (file.size <= 0 || file.size > MAX_UPLOAD_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Image must be between 1 byte and 10MB." },
        { status: 400, headers: rl.headers }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!hasValidImageMagicBytes(buffer)) {
      return NextResponse.json(
        { error: "Invalid image file signature." },
        { status: 400, headers: rl.headers }
      );
    }

    configureCloudinary();

    const uploaded = await new Promise<{
      secure_url: string;
      public_id: string;
      width: number;
      height: number;
    }>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "trendy-turn/products",
          resource_type: "image",
          transformation: [{ quality: "auto", fetch_format: "auto" }],
        },
        (err, result) => {
          if (err || !result) {
            reject(err ?? new Error("Cloudinary upload failed"));
            return;
          }
          resolve({
            secure_url: result.secure_url,
            public_id: result.public_id,
            width: result.width,
            height: result.height,
          });
        }
      );
      uploadStream.end(buffer);
    });

    return NextResponse.json(
      {
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
        width: uploaded.width,
        height: uploaded.height,
      },
      { headers: rl.headers }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to upload image";
    return NextResponse.json(
      { error: message },
      { status: 500, headers: rl.headers }
    );
  }
}
