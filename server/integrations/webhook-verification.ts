import crypto from "crypto";

/**
 * Verify Meta/Facebook webhook signature
 * @param payload Raw request body as string or buffer
 * @param signature X-Hub-Signature-256 header value
 * @param secret META_APP_SECRET
 */
export function verifyMetaSignature(
  payload: string | Buffer,
  signature: string,
  secret: string
): boolean {
  if (!signature || !signature.startsWith("sha256=")) {
    return false;
  }

  const expectedHash = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  const receivedHash = signature.replace("sha256=", "");
  
  return crypto.timingSafeEqual(
    Buffer.from(expectedHash),
    Buffer.from(receivedHash)
  );
}

/**
 * Verify TikTok webhook signature
 * @param payload Raw request body as string
 * @param signature X-Tt-Signature header value
 * @param secret TIKTOK_APP_SECRET
 */
export function verifyTikTokSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  if (!signature) {
    return false;
  }

  const expectedHash = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(expectedHash),
    Buffer.from(signature)
  );
}

/**
 * Verify LinkedIn webhook signature (if using webhooks)
 * LinkedIn uses HMAC-SHA256 with a shared secret
 */
export function verifyLinkedInSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  if (!signature) {
    return false;
  }

  const expectedHash = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64");

  return crypto.timingSafeEqual(
    Buffer.from(expectedHash),
    Buffer.from(signature)
  );
}
