import {
  createHmac,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from "node:crypto";
import argon2 from "argon2";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
const secret = () => {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32)
    throw new Error("AUTH_SECRET must be at least 32 characters.");
  return s;
};
export const hashPassword = (password: string) =>
  argon2.hash(password, { type: argon2.argon2id });
export const verifyPassword = (hash: string, password: string) =>
  argon2.verify(hash, password);
export const createOtp = () =>
  randomInt(0, 1_000_000).toString().padStart(6, "0");
export const hashOtp = (email: string, purpose: string, otp: string) =>
  createHmac("sha256", secret())
    .update(`${email.toLowerCase()}|${purpose}|${otp}`)
    .digest("hex");
export const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a),
    y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};
export const randomToken = () => randomBytes(32).toString("hex");
export const hashToken = (value: string) =>
  createHmac("sha256", secret()).update(value).digest("hex");
export async function rateLimit(
  key: string,
  action: string,
  max: number,
  windowMs: number,
) {
  const now = new Date(),
    cutoff = new Date(now.getTime() - windowMs);
  return db.$transaction(async (tx) => {
    const prior = await tx.rateLimit.findUnique({
      where: { key_action: { key, action } },
    });
    if (!prior || prior.windowStartedAt < cutoff) {
      await tx.rateLimit.upsert({
        where: { key_action: { key, action } },
        create: { key, action, count: 1, windowStartedAt: now },
        update: { count: 1, windowStartedAt: now },
      });
      return true;
    }
    if (prior.count >= max) return false;
    await tx.rateLimit.update({
      where: { id: prior.id },
      data: { count: { increment: 1 } },
    });
    return true;
  });
}
export async function currentUser() {
  const jar = await cookies(),
    token = jar.get("jli_session")?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { include: { profile: true } } },
  });
  if (!session || session.expiresAt < new Date()) {
    if (session) await db.session.delete({ where: { id: session.id } });
    return null;
  }
  if (!session.user.emailVerifiedAt || session.user.status !== "ACTIVE")
    return null;
  return session.user;
}
export function clientIp(req: Request) {
  const chain = req.headers
    .get("x-forwarded-for")
    ?.split(",")
    .map((v) => v.trim())
    .filter(Boolean);
  return chain?.at(-1) || req.headers.get("x-real-ip") || "unknown";
}
export function sameOriginRequest(req: Request) {
  if (req.headers.get("sec-fetch-site") === "cross-site") return false;
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return (
      new URL(origin).origin ===
      new URL(process.env.APP_URL || "http://localhost:3000").origin
    );
  } catch {
    return false;
  }
}
