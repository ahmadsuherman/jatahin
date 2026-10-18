import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
export const API_TOKEN_PREFIX = "jth_";
const TOKEN_PATTERN = /^jth_[A-Za-z0-9_-]{43}$/;
const HASH_PATTERN = /^[0-9a-f]{64}$/;
export function isApiTokenFormat(token: string): boolean {
  return TOKEN_PATTERN.test(token);
}
export function hashApiToken(token: string): string {
  if (!isApiTokenFormat(token)) throw new Error("Token API tidak valid.");
  return createHash("sha256").update(token, "utf8").digest("hex");
}
export function generateApiToken() {
  const token = API_TOKEN_PREFIX + randomBytes(32).toString("base64url");
  return { token, hash: hashApiToken(token), prefix: token.slice(0, 12) };
}
export function bearerToken(header: string | null): string | null {
  const match = /^Bearer[ ]+(\S+)[ ]*$/i.exec(header ?? "");
  return match && isApiTokenFormat(match[1]) ? match[1] : null;
}
export function apiTokenMatches(storedHash: string | null, token: string): boolean {
  if (!storedHash || !HASH_PATTERN.test(storedHash) || !isApiTokenFormat(token))
    return false;
  return timingSafeEqual(
    Buffer.from(storedHash, "hex"),
    Buffer.from(hashApiToken(token), "hex"),
  );
}
