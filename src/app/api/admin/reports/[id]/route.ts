import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await currentUser();
  if (!admin || admin.role !== "ADMIN")
    return NextResponse.json({ error: "Tidak diizinkan." }, { status: 403 });
  const { id } = await params;
  try {
    const d = z
        .object({
          status: z.enum(["REVIEWING", "RESOLVED", "DISMISSED"]),
          reason: z.string().trim().min(5).max(500),
        })
        .parse(await req.json()),
      report = await db.report.findUnique({ where: { id } });
    if (!report)
      return NextResponse.json(
        { error: "Laporan tidak ditemukan." },
        { status: 404 },
      );
    await db.$transaction([
      db.report.update({ where: { id }, data: { status: d.status } }),
      db.auditLog.create({
        data: {
          adminId: admin.id,
          action: "REPORT_REVIEWED",
          reason: d.reason,
          targetType: "REPORT",
          targetId: id,
          changes: JSON.stringify({ before: report.status, after: d.status }),
        },
      }),
    ]);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof z.ZodError
            ? "Tindakan perlu alasan yang valid."
            : "Tindakan admin gagal.",
      },
      { status: 400 },
    );
  }
}
