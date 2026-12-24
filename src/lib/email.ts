import nodemailer from "nodemailer";
function mailer() {
  const host = process.env.SMTP_HOST,
    port = Number(process.env.SMTP_PORT),
    user = process.env.SMTP_USER,
    password = process.env.SMTP_PASSWORD,
    secure = process.env.SMTP_SECURE;
  if (
    !host ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    !user ||
    !password ||
    !["true", "false"].includes(secure || "")
  )
    throw new Error(
      "Email delivery is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, and SMTP_SECURE.",
    );
  return nodemailer.createTransport({
    host,
    port,
    secure: secure === "true",
    auth: { user, pass: password },
  });
}
export async function sendOtpEmail(
  to: string,
  otp: string,
  purpose: "VERIFY_EMAIL" | "RESET_PASSWORD",
) {
  const from = process.env.SMTP_FROM;
  if (!from) throw new Error("Email sender is not configured. Set SMTP_FROM.");
  const subject =
      purpose === "VERIFY_EMAIL"
        ? "Verify your Just Lend It account"
        : "Reset your Just Lend It password",
    action =
      purpose === "VERIFY_EMAIL"
        ? "verify your email address"
        : "reset your password";
  const html = `<!doctype html><html><body style="margin:0;background:#f3f6fa;font-family:Arial,sans-serif;color:#172b45"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 12px"><tr><td align="center"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:540px;background:#fff;border-radius:18px;padding:36px"><tr><td><div style="font-size:20px;font-weight:bold;color:#172b45">🔵 Just Lend It</div><h1 style="font-size:25px;margin:28px 0 10px">Let’s ${action}</h1><p style="line-height:1.6;color:#718096">Enter this one-time code in the Just Lend It app. It expires in 5 minutes.</p><div style="margin:26px 0;padding:18px;background:#f3f6fa;border-radius:12px;text-align:center;font-size:32px;font-weight:bold;letter-spacing:8px;color:#3989e8">${otp}</div><p style="font-size:13px;color:#718096">If you didn’t request this, you can safely ignore this email. Never share your code.</p><hr style="border:0;border-top:1px solid #e9eef4;margin:28px 0"><p style="font-size:12px;color:#9aa5b4">Borrow Nearby. Share Freely.<br>Just Lend It · justlendit.ryuu-dev.my.id</p></td></tr></table></td></tr></table></body></html>`;
  await mailer().sendMail({
    from,
    to,
    subject,
    html,
    text: `${subject}\n\nYour one-time code is ${otp}. It expires in 5 minutes. If you did not request this, ignore this email.`,
  });
}
