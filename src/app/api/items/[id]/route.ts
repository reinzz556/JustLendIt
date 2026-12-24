import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/security";
const schema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  category: z.string().trim().min(2).max(60).optional(),
  description: z.string().trim().min(10).max(2000).optional(),
  condition: z.string().trim().min(2).max(80).optional(),
  radiusKm: z.number().min(1).max(25).optional(),
  minDays: z.number().int().min(1).max(90).optional(),
  maxDays: z.number().int().min(1).max(90).optional(),
  terms: z.string().max(1000).nullable().optional(),
  status: z.enum(["AVAILABLE", "UNAVAILABLE", "ARCHIVED"]).optional(),
});
export async function GET(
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
  const item = await db.item.findUnique({
    where: { id },
    include: {
      owner: {
        select: {
          username: true,
          profile: {
            select: { fullName: true, trustScore: true, trustSample: true },
          },
        },
      },
      images: {
        orderBy: { position: "asc" },
        select: { id: true, position: true },
      },
    },
  });
  if (!item || item.status === "ARCHIVED")
    return NextResponse.json(
      { error: "Barang tidak ditemukan." },
      { status: 404 },
    );
  const { latitude, longitude, ...safe } = item;
  return NextResponse.json({
    item: {
      ...safe,
      locationSet: latitude !== null && longitude !== null,
      isOwner: item.ownerId === u.id,
    },
  });
}
export async function PATCH(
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
  try {
    const d = schema.parse(await req.json()),
      item = await db.item.findFirst({ where: { id, ownerId: u.id } });
    if (!item)
      return NextResponse.json(
        { error: "Barang tidak ditemukan." },
        { status: 404 },
      );
    if (
      (d.status === "ARCHIVED" || d.status === "UNAVAILABLE") &&
      (await db.transaction.count({
        where: {
          itemId: id,
          status: {
            in: [
              "ACCEPTED",
              "MEETING_SCHEDULED",
              "BORROWED",
              "RETURN_REQUESTED",
            ],
          },
        },
      }))
    )
      return NextResponse.json(
        { error: "Barang masih terlibat dalam transaksi aktif." },
        { status: 409 },
      );
    const updated = await db.item.update({ where: { id }, data: d });
    return NextResponse.json({
      item: { id: updated.id, status: updated.status },
    });
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof z.ZodError
            ? "Periksa data barang."
            : "Barang tidak dapat diperbarui.",
      },
      { status: 400 },
    );
  }
}
