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
        status: z.enum(["ACTIVE", "SUSPENDED"]),
        reason: z.string().trim().min(5).max(500),
      })
      .parse(await req.json());
    if (id === admin.id && d.status === "SUSPENDED")
      return NextResponse.json(
        {
          error:
            "Admin tidak dapat menonaktifkan sesi akunnya sendiri di sini.",
        },
        { status: 400 },
      );
    const user = await db.user.findUnique({
      where: { id },
      select: { id: true, status: true },
    });
    if (!user)
      return NextResponse.json(
        { error: "Pengguna tidak ditemukan." },
        { status: 404 },
      );
    await db.$transaction(async (tx) => {
      await tx.user.update({ where: { id }, data: { status: d.status } });
      if (d.status === "SUSPENDED")
        await tx.session.deleteMany({ where: { userId: id } });
      await tx.auditLog.create({
        data: {
          adminId: admin.id,
          action: "USER_STATUS_CHANGED",
          reason: d.reason,
          targetType: "USER",
          targetId: id,
          changes: JSON.stringify({ before: user.status, after: d.status }),
        },
      });
    });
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
