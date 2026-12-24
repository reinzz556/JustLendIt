import { NextResponse } from "next/server";
import { z } from "zod";
import { clientIp, sameOriginRequest } from "@/lib/security";
import {
  forgotPassword,
  login,
  logout,
  register,
  resendVerification,
  resetPassword,
  verifyOtp,
} from "@/lib/auth";
const schema = z.object({
  name: z.string().optional(),
  username: z.string().optional(),
  email: z.string().email().optional(),
  password: z.string().optional(),
  confirmPassword: z.string().optional(),
  terms: z.boolean().optional(),
  otp: z.string().optional(),
  remember: z.boolean().optional(),
});
export async function POST(
  req: Request,
  { params }: { params: Promise<{ action: string }> },
) {
  try {
    if (!sameOriginRequest(req))
      return NextResponse.json(
        { error: "Permintaan tidak diizinkan." },
        { status: 403 },
      );
    const length = Number(req.headers.get("content-length") || 0);
    if (length > 16000)
      return NextResponse.json(
        { error: "Permintaan terlalu besar." },
        { status: 413 },
      );
    const { action } = await params,
      raw = await req.json(),
      data = schema.parse(raw),
      ip = clientIp(req);
    switch (action) {
      case "register":
        await register({
          name: data.name || "",
          username: data.username || "",
          email: data.email || "",
          password: data.password || "",
          confirmPassword: data.confirmPassword || "",
          terms: !!data.terms,
          ip,
        });
        return NextResponse.json({
          ok: true,
          message: "Check your email for a verification code.",
        });
      case "verify":
        await verifyOtp(data.email || "", data.otp || "", "VERIFY_EMAIL", ip);
        return NextResponse.json({
          ok: true,
          message: "Email verified. You can now sign in.",
        });
      case "resend":
        await resendVerification(data.email || "", ip);
        return NextResponse.json({ ok: true, message: "A new code was sent." });
      case "login":
        await login(data.email || "", data.password || "", ip, !!data.remember);
        return NextResponse.json({ ok: true });
      case "logout":
        await logout();
        return NextResponse.json({ ok: true });
      case "forgot":
        await forgotPassword(data.email || "", ip);
        return NextResponse.json({
          ok: true,
          message:
            "If this account can reset its password, a code has been sent.",
        });
      case "reset":
        await resetPassword(
          data.email || "",
          data.otp || "",
          data.password || "",
          ip,
        );
        return NextResponse.json({
          ok: true,
          message: "Password updated. Please sign in.",
        });
      default:
        return NextResponse.json({ error: "Not found." }, { status: 404 });
    }
  } catch (e) {
    if (e instanceof z.ZodError)
      return NextResponse.json(
        { error: "Check the submitted details." },
        { status: 400 },
      );
    const safe = e instanceof Error ? e.message : "";
    if (safe.includes("Too many"))
      return NextResponse.json({ error: safe }, { status: 429 });
    if (safe.includes("wait 60 seconds"))
      return NextResponse.json({ error: safe }, { status: 429 });
    if (
      safe.includes("couldn’t send") ||
      safe.includes("not configured") ||
      safe.includes("Email delivery")
    )
      return NextResponse.json({ error: safe }, { status: 503 });
    if (
      [
        "Check your details and try again.",
        "Unable to create this account. Check the email and username, then try again.",
        "That code is invalid or expired. Request a new one.",
        "Email or password is incorrect.",
        "Verify your email before signing in.",
        "Password must be at least 8 characters.",
      ].includes(safe)
    )
      return NextResponse.json({ error: safe }, { status: 400 });
    return NextResponse.json(
      { error: "Terjadi kendala. Coba lagi sebentar." },
      { status: 500 },
    );
  }
}
