import { cookies } from "next/headers";
import { db } from "@/lib/db";
import {
  createOtp,
  hashOtp,
  hashPassword,
  hashToken,
  randomToken,
  rateLimit,
  safeEqual,
  verifyPassword,
} from "@/lib/security";
import { sendOtpEmail } from "@/lib/email";
import { LEGAL_VERSION } from "@/lib/legal";
const validEmail = (s: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length <= 254;
async function issueOtp(
  email: string,
  purpose: "VERIFY_EMAIL" | "RESET_PASSWORD",
  ip: string,
) {
  const allowed =
    (await rateLimit(`${email}:${ip}`, `otp:${purpose}`, 5, 60 * 60_000)) &&
    (await rateLimit(ip, `otp-ip:${purpose}`, 20, 60 * 60_000));
  if (!allowed) throw new Error("Too many code requests. Try again later.");
  const last = await db.otpVerification.findFirst({
    where: { email, purpose, createdAt: { gt: new Date(Date.now() - 60_000) } },
    orderBy: { createdAt: "desc" },
  });
  if (last)
    throw new Error("Please wait 60 seconds before requesting another code.");
  const otp = createOtp();
  await db.$transaction([
    db.otpVerification.updateMany({
      where: { email, purpose, consumedAt: null },
      data: { consumedAt: new Date() },
    }),
    db.otpVerification.create({
      data: {
        email,
        purpose,
        otpHash: hashOtp(email, purpose, otp),
        expiresAt: new Date(Date.now() + 300_000),
      },
    }),
  ]);
  try {
    await sendOtpEmail(email, otp, purpose);
  } catch {
    await db.otpVerification.updateMany({
      where: { email, purpose, consumedAt: null },
      data: { consumedAt: new Date() },
    });
    throw new Error(
      "We couldn’t send the email. Check SMTP configuration and try again.",
    );
  }
}
export async function register(input: {
  name: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
  ip: string;
}) {
  const name = input.name.trim(),
    username = input.username.trim().toLowerCase(),
    email = input.email.trim().toLowerCase();
  if (
    name.length < 2 ||
    name.length > 100 ||
    !/^[a-z0-9_]{3,24}$/.test(username) ||
    !validEmail(email) ||
    input.password.length < 8 ||
    input.password.length > 128 ||
    input.password !== input.confirmPassword ||
    !input.terms
  )
    throw new Error("Check your details and try again.");
  if (!(await rateLimit(input.ip, "register", 10, 60 * 60_000)))
    throw new Error("Too many signup attempts. Try again later.");
  const exists = await db.user.findFirst({
    where: { OR: [{ email }, { username }] },
  });
  if (exists)
    throw new Error(
      "Unable to create this account. Check the email and username, then try again.",
    );
  const user = await db.user.create({
    data: {
      email,
      username,
      passwordHash: await hashPassword(input.password),
      termsAcceptedAt: new Date(),
      termsVersion: LEGAL_VERSION,
      profile: { create: { fullName: name } },
    },
  });
  try {
    await issueOtp(email, "VERIFY_EMAIL", input.ip);
  } catch (e) {
    await db.user.delete({ where: { id: user.id } });
    throw e;
  }
}
export async function resendVerification(email: string, ip: string) {
  await issueOtp(email.toLowerCase(), "VERIFY_EMAIL", ip);
}
export async function verifyOtp(
  email: string,
  otp: string,
  purpose: "VERIFY_EMAIL" | "RESET_PASSWORD",
  ip: string,
) {
  email = email.toLowerCase();
  if (
    !(await rateLimit(
      `${email}:${ip}`,
      `verify:${purpose}`,
      10,
      15 * 60_000,
    )) ||
    !(await rateLimit(ip, `verify-ip:${purpose}`, 40, 15 * 60_000))
  )
    throw new Error("Too many attempts. Request a new code later.");
  const row = await db.otpVerification.findFirst({
    where: { email, purpose, consumedAt: null },
    orderBy: { createdAt: "desc" },
  });
  if (!row || row.expiresAt < new Date() || row.attempts >= 5) {
    if (row && row.attempts >= 5)
      await db.otpVerification.update({
        where: { id: row.id },
        data: { consumedAt: new Date() },
      });
    throw new Error("That code is invalid or expired. Request a new one.");
  }
  if (
    !/^\d{6}$/.test(otp) ||
    !safeEqual(row.otpHash, hashOtp(email, purpose, otp))
  ) {
    const update = await db.otpVerification.updateMany({
      where: { id: row.id, attempts: { lt: 5 }, consumedAt: null },
      data: { attempts: { increment: 1 } },
    });
    if (update.count === 0)
      throw new Error("That code is invalid or expired. Request a new one.");
    throw new Error("That code is invalid or expired. Request a new one.");
  }
  const used = await db.otpVerification.updateMany({
    where: {
      id: row.id,
      consumedAt: null,
      expiresAt: { gt: new Date() },
      attempts: { lt: 5 },
    },
    data: { consumedAt: new Date() },
  });
  if (!used.count)
    throw new Error("That code is invalid or expired. Request a new one.");
  if (purpose === "VERIFY_EMAIL")
    await db.user.update({
      where: { email },
      data: { emailVerifiedAt: new Date(), status: "ACTIVE" },
    });
}
export async function login(
  email: string,
  password: string,
  ip: string,
  remember: boolean,
) {
  email = email.toLowerCase().trim();
  if (
    !(await rateLimit(`${email}:${ip}`, "login", 10, 15 * 60_000)) ||
    !(await rateLimit(ip, "login-ip", 50, 15 * 60_000))
  )
    throw new Error("Too many login attempts. Try again later.");
  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(user.passwordHash, password)))
    throw new Error("Email or password is incorrect.");
  if (!user.emailVerifiedAt || user.status !== "ACTIVE")
    throw new Error("Verify your email before signing in.");
  const token = randomToken(),
    expiresAt = new Date(Date.now() + (remember ? 30 : 1) * 86400_000);
  await db.session.create({
    data: { userId: user.id, tokenHash: hashToken(token), expiresAt },
  });
  (await cookies()).set("jli_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}
export async function logout() {
  const jar = await cookies(),
    token = jar.get("jli_session")?.value;
  if (token)
    await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  jar.delete("jli_session");
}
export async function forgotPassword(email: string, ip: string) {
  email = email.trim().toLowerCase();
  if (
    !(await rateLimit(`${email}:${ip}`, "forgot", 5, 60 * 60_000)) ||
    !(await rateLimit(ip, "forgot-ip", 20, 60 * 60_000))
  )
    throw new Error("Too many requests. Try again later.");
  const user = await db.user.findUnique({ where: { email } });
  if (user?.emailVerifiedAt) await issueOtp(email, "RESET_PASSWORD", ip);
}
export async function resetPassword(
  email: string,
  otp: string,
  password: string,
  ip: string,
) {
  if (password.length < 8 || password.length > 128)
    throw new Error("Password must be at least 8 characters.");
  await verifyOtp(email, otp, "RESET_PASSWORD", ip);
  await db.user.update({
    where: { email: email.toLowerCase() },
    data: { passwordHash: await hashPassword(password) },
  });
  await db.session.deleteMany({
    where: { user: { email: email.toLowerCase() } },
  });
}
