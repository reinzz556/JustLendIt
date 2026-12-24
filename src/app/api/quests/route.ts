import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/security";
import { distanceKm, roundedEstimate } from "@/lib/geo";
const createSchema = z.object({
  title: z.string().trim().min(3).max(120),
  itemName: z.string().trim().min(2).max(100),
  category: z.string().trim().min(2).max(60),
  description: z.string().trim().min(10).max(2000),
  reason: z.string().trim().min(3).max(500),
  startDate: z.coerce.date(),
  returnDate: z.coerce.date(),
  radiusKm: z.number().refine((v) => [1, 3, 5, 10, 15, 25].includes(v)),
});
export async function GET(req: Request) {
  const u = await currentUser();
  if (!u)
    return NextResponse.json(
      { error: "Silakan masuk kembali." },
      { status: 401 },
    );
  const profile = await db.profile.findUnique({
    where: { userId: u.id },
    select: {
      locationLatitude: true,
      locationLongitude: true,
      searchRadiusKm: true,
    },
  });
  if (profile?.locationLatitude == null || profile.locationLongitude == null)
    return NextResponse.json({ quests: [], needsLocation: true });
  const url = new URL(req.url),
    radius = Math.min(
      25,
      Math.max(
        1,
        Number(url.searchParams.get("radius")) || profile.searchRadiusKm,
      ),
    ),
    category = url.searchParams.get("category") || undefined,
    cursor = url.searchParams.get("cursor") || undefined;
  const rows = await db.quest.findMany({
    where: {
      status: "OPEN",
      expiresAt: { gt: new Date() },
      ...(category ? { category } : {}),
      requesterId: { not: u.id },
      requester: { blocking: { none: { blockedId: u.id } } },
    },
    include: { requester: { include: { profile: true } } },
    orderBy: { createdAt: "desc" },
    take: 51,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
  });
  const quests = rows
    .map((q) => ({
      id: q.id,
      title: q.title || q.itemName,
      itemName: q.itemName,
      category: q.category,
      description: q.description,
      reason: q.reason,
      startDate: q.startDate,
      returnDate: q.returnDate,
      status: q.status,
      requester: {
        username: q.requester.username,
        displayName: q.requester.profile?.fullName,
        trustScore: q.requester.profile?.trustScore,
        trustSample: q.requester.profile?.trustSample,
      },
      distanceKm: roundedEstimate(
        distanceKm(
          {
            latitude: profile.locationLatitude!,
            longitude: profile.locationLongitude!,
          },
          { latitude: q.latitude, longitude: q.longitude },
        ),
      ),
    }))
    .filter((q) => q.distanceKm <= radius)
    .slice(0, 20);
  return NextResponse.json({
    quests,
    nextCursor: rows.length > 50 ? rows[49].id : null,
    radiusKm: radius,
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
    const d = createSchema.parse(await req.json());
    if (
      d.returnDate <= d.startDate ||
      d.startDate < new Date(Date.now() - 60_000) ||
      d.returnDate.getTime() - d.startDate.getTime() > 90 * 86400_000
    )
      return NextResponse.json(
        { error: "Tanggal peminjaman tidak valid." },
        { status: 400 },
      );
    const p = await db.profile.findUnique({
      where: { userId: u.id },
      select: { locationLatitude: true, locationLongitude: true },
    });
    if (p?.locationLatitude == null || p.locationLongitude == null)
      return NextResponse.json(
        { error: "Atur lokasi perkiraan di profil dulu." },
        { status: 400 },
      );
    const quest = await db.quest.create({
      data: {
        ...d,
        requesterId: u.id,
        latitude: p.locationLatitude,
        longitude: p.locationLongitude,
        expiresAt: new Date(Date.now() + 7 * 86400_000),
      },
    });
    await db.notification.create({
      data: {
        userId: u.id,
        title: "Quest berhasil dibuat",
        message: `Quest ${quest.title} sudah dibagikan ke sekitar.`,
        type: "QUEST_CREATED",
      },
    });
    return NextResponse.json(
      { quest: { id: quest.id, status: quest.status, title: quest.title } },
      { status: 201 },
    );
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof z.ZodError
            ? "Periksa data Quest."
            : "Quest tidak dapat dibuat.",
      },
      { status: 400 },
    );
  }
}
