import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import { db } from "@/lib/db";
import { imageAbsolutePath } from "@/lib/storage";
import { currentUser } from "@/lib/security";
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const u = await currentUser();
  if (!u) return new NextResponse(null, { status: 401 });
  const { id } = await params,
    image = await db.itemImage.findUnique({
      where: { id },
      include: { item: { select: { status: true, ownerId: true } } },
    });
  if (!image || image.item.status === "ARCHIVED")
    return new NextResponse(null, { status: 404 });
  try {
    const body = await readFile(imageAbsolutePath(image.path)),
      ext = image.path.split(".").pop(),
      type =
        ext === "jpg"
          ? "image/jpeg"
          : ext === "png"
            ? "image/png"
            : "image/webp";
    return new NextResponse(body, {
      headers: {
        "Content-Type": type,
        "Cache-Control": "private, max-age=300",
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": "inline",
      },
    });
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
