import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/security";
import { storeImage } from "@/lib/storage";
export async function POST(req: Request) {
  const u = await currentUser();
  if (!u)
    return NextResponse.json(
      { error: "Silakan masuk kembali." },
      { status: 401 },
    );
  try {
    const form = await req.formData(),
      itemId = String(form.get("itemId") || ""),
      files = form.getAll("files").filter((v) => v instanceof File) as File[];
    if (!itemId || files.length < 1 || files.length > 4)
      return NextResponse.json(
        { error: "Pilih 1–4 foto untuk barang." },
        { status: 400 },
      );
    const item = await db.item.findFirst({
      where: { id: itemId, ownerId: u.id },
    });
    if (!item)
      return NextResponse.json(
        { error: "Barang tidak ditemukan." },
        { status: 404 },
      );
    if ((await db.itemImage.count({ where: { itemId } })) + files.length > 4)
      return NextResponse.json(
        { error: "Maksimal 4 foto per barang." },
        { status: 400 },
      );
    const saved = [];
    try {
      for (const file of files) saved.push(await storeImage(file, "items"));
      await db.$transaction(
        saved.map((f, i) =>
          db.itemImage.create({ data: { itemId, path: f.path, position: i } }),
        ),
      );
      return NextResponse.json(
        { ok: true, count: saved.length },
        { status: 201 },
      );
    } catch (e) {
      const { removeStored } = await import("@/lib/storage");
      await Promise.all(saved.map((f) => removeStored(f.path)));
      throw e;
    }
  } catch (e) {
    return NextResponse.json(
      {
        error:
          (e instanceof Error && e.message.includes("Image")) ||
          (e instanceof Error && e.message.includes("Upload"))
            ? e.message
            : "Foto tidak dapat diunggah.",
      },
      { status: 400 },
    );
  }
}
