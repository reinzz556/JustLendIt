import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
const schema = z.object({
  targetType: z.enum(["USER", "ITEM", "QUEST", "TRANSACTION"]),
  targetId: z.string().min(1),
  reason: z.string().trim().min(3).max(80),
  description: z.string().trim().min(10).max(1500),
});
export async function POST(req: Request) {
  const u = await currentUser();
  if (!u)
    return NextResponse.json(
      { error: "Silakan masuk kembali." },
      { status: 401 },
    );
  try {
    const d = schema.parse(await req.json());
    if (
      (d.targetType === "ITEM" &&
        !(await db.item.findUnique({
          where: { id: d.targetId },
          select: { id: true },
        }))) ||
      (d.targetType === "QUEST" &&
        !(await db.quest.findUnique({
          where: { id: d.targetId },
          select: { id: true },
        }))) ||
      (d.targetType === "TRANSACTION" &&
        !(await db.transaction.findFirst({
          where: {
            id: d.targetId,
            OR: [{ borrowerId: u.id }, { lenderId: u.id }],
          },
          select: { id: true },
        })))
    )
      return NextResponse.json(
        { error: "Target laporan tidak ditemukan." },
        { status: 404 },
      );
    const report = await db.report.create({ data: { reporterId: u.id, ...d } });
    return NextResponse.json({ ok: true, id: report.id }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof z.ZodError
            ? "Periksa isi laporan."
            : "Laporan gagal disimpan.",
      },
      { status: 400 },
    );
  }
}
