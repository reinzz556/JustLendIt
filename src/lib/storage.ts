import { randomUUID } from "node:crypto";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
const root = path.resolve(process.cwd(), "storage");
export async function storeImage(
  file: File,
  kind: "items" | "profiles" | "chat",
) {
  if (file.size < 1 || file.size > 5 * 1024 * 1024)
    throw new Error("Image must be between 1 byte and 5 MB.");
  const bytes = Buffer.from(await file.arrayBuffer()),
    type = sniff(bytes);
  if (!type) throw new Error("Upload a valid JPEG, PNG, or WebP image.");
  let optimized: Buffer;
  try {
    optimized = await sharp(bytes, {
      limitInputPixels: 40_000_000,
      failOn: "error",
    })
      .rotate()
      .resize({
        width: 1600,
        height: 1600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82, effort: 4 })
      .toBuffer();
  } catch {
    throw new Error("Image file is damaged or unsupported.");
  }
  const dir = path.join(root, kind);
  await mkdir(dir, { recursive: true, mode: 0o750 });
  const filename = `${randomUUID()}.webp`,
    abs = path.join(dir, filename);
  if (!abs.startsWith(dir + path.sep)) throw new Error("Invalid file path.");
  await writeFile(abs, optimized, { flag: "wx", mode: 0o640 });
  return { path: `${kind}/${filename}`, mime: "image/webp", absolutePath: abs };
}
function sniff(b: Buffer): { ext: string; mime: string } | null {
  if (b.length >= 3 && b[0] === 255 && b[1] === 216 && b[2] === 255)
    return { ext: "jpg", mime: "image/jpeg" };
  if (
    b.length >= 8 &&
    b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  )
    return { ext: "png", mime: "image/png" };
  if (
    b.length >= 12 &&
    b.toString("ascii", 0, 4) === "RIFF" &&
    b.toString("ascii", 8, 12) === "WEBP"
  )
    return { ext: "webp", mime: "image/webp" };
  return null;
}
export async function removeStored(pathname: string) {
  if (pathname.includes("..") || path.isAbsolute(pathname))
    throw new Error("Invalid storage key.");
  const abs = path.resolve(root, pathname);
  if (!abs.startsWith(root + path.sep)) throw new Error("Invalid storage key.");
  await unlink(abs).catch(() => undefined);
}
export function storageAbsolutePath(pathname: string) {
  if (pathname.includes("..") || path.isAbsolute(pathname))
    throw new Error("Invalid storage key.");
  const abs = path.resolve(root, pathname);
  if (!abs.startsWith(root + path.sep)) throw new Error("Invalid storage key.");
  return abs;
}
export function imageAbsolutePath(pathname: string) {
  return storageAbsolutePath(pathname);
}
