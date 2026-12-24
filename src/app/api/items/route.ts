import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/security";
const schema = z.object({
  name: z.string().trim().min(2).max(100),
  category: z.string().trim().min(2).max(60),
  description: z.string().trim().min(10).max(2000),
  condition: z.string().trim().min(2).max(80),
  radiusKm: z.number().min(1).max(25).default(5),
  minDays: z.number().int().min(1).max(90).default(1),
  maxDays: z.number().int().min(1).max(90).default(14),
  terms: z.string().max(1000).optional(),
});
export async function GET() {
  const u = await currentUser();
  if (!u)
    return NextResponse.json(
      { error: "Silakan masuk kembali." },
      { status: 401 },
    );
  const items = await db.item.findMany({
    where: { ownerId: u.id, status: { not: "ARCHIVED" } },
    include: {
      images: {
        orderBy: { position: "asc" },
        select: { id: true, position: true },
      },
    },
    orderBy: { updatedAt: "desc" },
    take: 50,
  });
  return NextResponse.json({
    items: items.map(({ latitude, longitude, ...i }) => ({
      ...i,
      locationSet: Number.isFinite(latitude) && Number.isFinite(longitude),
    })),
  });
}
export async function POST(req: Request) {
  const u = await currentUser();
  if (!u)
    return NextResponse.json(
      { error: "Silakan masuk kembali." },
      { status: 401 },
    );
  try {
    const d = schema.parse(await req.json()),
      profile = await db.profile.findUnique({
        where: { userId: u.id },
        select: { locationLatitude: true, locationLongitude: true },
      });
    if (profile?.locationLatitude == null || profile.locationLongitude == null)
      return NextResponse.json(
        { error: "Atur lokasi perkiraan di profil dulu." },
        { status: 400 },
      );
    const item = await db.item.create({
      data: {
        ...d,
        ownerId: u.id,
        latitude: profile.locationLatitude,
        longitude: profile.locationLongitude,
      },
    });
    return NextResponse.json(
      { item: { id: item.id, name: item.name, status: item.status } },
      { status: 201 },
    );
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof z.ZodError
            ? "Periksa data barang."
            : "Barang tidak dapat dibuat.",
      },
      { status: 400 },
    );
  }
}
