import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());
import { db } from "../src/lib/db";
import { hashPassword } from "../src/lib/security";
async function hiddenPrompt() {
  if (!process.stdin.isTTY)
    throw new Error(
      "Set ADMIN_BOOTSTRAP_PASSWORD in a private non-interactive environment.",
    );
  return new Promise<string>((resolve, reject) => {
    let value = "";
    process.stdout.write("Admin password (min 16 chars, input hidden): ");
    process.stdin.setRawMode(true);
    process.stdin.resume();
    const done = (error?: Error) => {
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdin.off("data", onData);
      process.stdout.write("\n");
      error ? reject(error) : resolve(value);
    };
    const onData = (chunk: Buffer) => {
      for (const c of chunk.toString("utf8")) {
        if (c === "\u0003") return done(new Error("Cancelled."));
        if (c === "\r" || c === "\n") return done();
        if (c === "\u007f") value = value.slice(0, -1);
        else value += c;
      }
    };
    process.stdin.on("data", onData);
  });
}
async function main() {
  const email = "official@ryuu-dev.my.id",
    password = process.env.ADMIN_BOOTSTRAP_PASSWORD || (await hiddenPrompt());
  if (password.length < 16)
    throw new Error("Admin password must be at least 16 characters.");
  const existing = await db.user.findUnique({ where: { email } });
  if (existing?.role === "ADMIN")
    throw new Error(
      "The bootstrap admin is already active. Use audited admin tools for later changes.",
    );
  if (existing) {
    await db.user.update({
      where: { id: existing.id },
      data: {
        role: "ADMIN",
        status: "ACTIVE",
        emailVerifiedAt: new Date(),
        passwordHash: await hashPassword(password),
      },
    });
  } else {
    await db.user.create({
      data: {
        email,
        username: "official",
        role: "ADMIN",
        status: "ACTIVE",
        emailVerifiedAt: new Date(),
        passwordHash: await hashPassword(password),
        profile: { create: { fullName: "Just Lend It Admin" } },
      },
    });
  }
  console.log(
    "Bootstrap admin activated. Sign in with the official mailbox email and this password.",
  );
}
main()
  .catch((error) => {
    console.error(
      error instanceof Error ? error.message : "Admin bootstrap failed.",
    );
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
