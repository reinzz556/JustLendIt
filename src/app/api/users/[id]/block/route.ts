import { NextResponse } from "next/server";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
import { z } from "zod";
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const u = await currentUser();
  if (!u)
    return NextResponse.json(
      { error: "Silakan masuk kembali." },
      { status: 401 },
    );
  const { id } = await params;
  if (id === u.id)
    return NextResponse.json(
      { error: "Akun sendiri tidak dapat diblokir." },
      { status: 400 },
    );
  if (!(await db.user.findUnique({ where: { id }, select: { id: true } })))
    return NextResponse.json(
      { error: "Pengguna tidak ditemukan." },
      { status: 404 },
    );
  try {
    const { reason } = z
      .object({ reason: z.string().max(250).optional() })
      .parse(await req.json());
    await db.blockedUser.upsert({
      where: { blockerId_blockedId: { blockerId: u.id, blockedId: id } },
      create: { blockerId: u.id, blockedId: id, reason },
      update: { reason },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Permintaan tidak valid." },
      { status: 400 },
    );
  }
}
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const u = await currentUser();
  if (!u)
    return NextResponse.json(
      { error: "Silakan masuk kembali." },
      { status: 401 },
    );
  const { id } = await params;
  await db.blockedUser.deleteMany({
    where: { blockerId: u.id, blockedId: id },
  });
  return NextResponse.json({ ok: true });
}
