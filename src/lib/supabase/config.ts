export function getSupabaseUrl(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
}

export function getSupabaseAnonKey(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
}

export function getSupabaseServiceRoleKey(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
}

export function isSupabaseConfigured(): boolean {
  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey();
  return (
    Boolean(url) &&
    Boolean(key) &&
    url.startsWith("https://") &&
    !url.includes("your-project-id") &&
    !key.includes("your-supabase-anon-key")
  );
}

export function isCloudinaryConfigured(): boolean {
  const name = process.env.CLOUDINARY_CLOUD_NAME ?? "";
  const key = process.env.CLOUDINARY_API_KEY ?? "";
  const secret = process.env.CLOUDINARY_API_SECRET ?? "";
  return (
    Boolean(name) &&
    Boolean(key) &&
    Boolean(secret) &&
    !name.includes("your-cloud-name")
  );
}

export function getRazorpayKeyId(): string {
  return (
    process.env.RAZORPAY_KEY_ID ??
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ??
    ""
  );
}

export function getRazorpayKeySecret(): string {
  return process.env.RAZORPAY_KEY_SECRET ?? "";
}

export function getRazorpayWebhookSecret(): string {
  return process.env.RAZORPAY_WEBHOOK_SECRET ?? "";
}

export function isRazorpayConfigured(): boolean {
  const keyId = getRazorpayKeyId();
  const keySecret = getRazorpayKeySecret();
  return (
    Boolean(keyId) &&
    Boolean(keySecret) &&
    !keyId.includes("your_key_id") &&
    !keySecret.includes("your_razorpay_key_secret")
  );
}

export function getGmailUser(): string {
  return (process.env.GMAIL_USER ?? "").trim();
}

export function getGmailAppPassword(): string {
  return (process.env.GMAIL_APP_PASSWORD ?? "").replace(/\s+/g, "");
}

export function isGmailSmtpConfigured(): boolean {
  const user = getGmailUser();
  const pass = getGmailAppPassword();
  return (
    Boolean(user) &&
    Boolean(pass) &&
    !user.includes("your-gmail") &&
    !pass.includes("your_16_char")
  );
}

export function isResendConfigured(): boolean {
  const apiKey = process.env.RESEND_API_KEY ?? "";
  return Boolean(apiKey) && !apiKey.includes("your_resend_api_key");
}

export function getResendFromEmail(): string {
  return (
    process.env.RESEND_FROM_EMAIL ?? "Trendy Turn <orders@trendyturn.in>"
  );
}

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.URL ??
    "https://trendyturn.in";
  return raw.replace(/\/+$/, "");
}
