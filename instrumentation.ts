export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32)
    throw new Error(
      "Startup configuration error: AUTH_SECRET must be set to a random value of at least 32 characters.",
    );
  if (
    process.env.NODE_ENV === "production" &&
    process.env.PORT &&
    process.env.PORT !== "5066"
  )
    throw new Error(
      "Startup configuration error: production PORT must be 5066.",
    );
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl?.startsWith("file:"))
    throw new Error(
      "Startup configuration error: DATABASE_URL must point to a local SQLite file.",
    );
  if (
    process.env.APP_URL !== "https://justlendit.ryuu-dev.my.id" &&
    process.env.NODE_ENV === "production"
  )
    throw new Error(
      "Startup configuration error: APP_URL must match the configured production domain.",
    );
}
