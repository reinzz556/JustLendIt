import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/security";
import { allowedRadii } from "@/lib/geo";
const text = (max: number) => z.string().trim().max(max).nullable().optional();
const input = z
  .object({
    fullName: z.string().trim().min(2).max(100).optional(),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9_]{3,24}$/)
      .optional(),
    bio: z.string().trim().max(280).nullable().optional(),
    publicLocation: text(80),
    addressLine: text(160),
    village: text(100),
    district: text(100),
    city: text(100),
    province: text(100),
    postalCode: z
      .string()
      .trim()
      .regex(/^[0-9]{5}$/, "Kode pos harus 5 digit angka.")
      .nullable()
      .optional(),
    latitude: z.number().min(-90).max(90).nullable().optional(),
    longitude: z.number().min(-180).max(180).nullable().optional(),
    searchRadiusKm: z
      .union([
        z.literal(1),
        z.literal(3),
        z.literal(5),
        z.literal(10),
        z.literal(15),
        z.literal(25),
      ])
      .optional(),
    showActivity: z.boolean().optional(),
  })
  .refine(
    (v) => (v.latitude === undefined) === (v.longitude === undefined),
    "Latitude and longitude must be provided together.",
  );
export async function GET() {
  const u = await currentUser();
  if (!u)
    return NextResponse.json(
      { error: "Silakan masuk kembali." },
      { status: 401 },
    );
  const p = u.profile;
  return NextResponse.json({
    id: u.id,
    username: u.username,
    fullName: p?.fullName,
    bio: p?.bio,
    publicLocation: p?.publicLocation,
    addressLine: p?.addressLine,
    village: p?.village,
    district: p?.district,
    city: p?.city,
    province: p?.province,
    postalCode: p?.postalCode,
    latitude: p?.locationLatitude ?? null,
    longitude: p?.locationLongitude ?? null,
    searchRadiusKm: p?.searchRadiusKm,
    showActivity: p?.showActivity,
    joinedAt: u.createdAt,
  });
}
export async function PATCH(req: Request) {
  const u = await currentUser();
  if (!u)
    return NextResponse.json(
      { error: "Silakan masuk kembali." },
      { status: 401 },
    );
  try {
    const d = input.parse(await req.json()),
      { fullName, username, latitude, longitude, ...p } = d;
    await db.$transaction(async (tx) => {
      if (username && username !== u.username) {
        const exists = await tx.user.findUnique({ where: { username } });
        if (exists) throw new Error("Username sudah digunakan.");
        await tx.user.update({ where: { id: u.id }, data: { username } });
      }
      await tx.profile.update({
        where: { userId: u.id },
        data: {
          ...(fullName !== undefined ? { fullName } : {}),
          ...p,
          ...(latitude !== undefined
            ? { locationLatitude: latitude, locationLongitude: longitude }
            : {}),
        },
      });
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof z.ZodError)
      return NextResponse.json(
        {
          error:
            e.issues[0]?.message && e.issues[0].path[0] === "postalCode"
              ? e.issues[0].message
              : "Periksa kembali data profil.",
        },
        { status: 400 },
      );
    return NextResponse.json(
      {
        error:
          e instanceof Error ? e.message : "Profil tidak dapat diperbarui.",
      },
      { status: 400 },
    );
  }
}
export async function DELETE() {
  const u = await currentUser();
  if (!u)
    return NextResponse.json(
      { error: "Silakan masuk kembali." },
      { status: 401 },
    );
  await db.profile.update({
    where: { userId: u.id },
    data: {
      locationLatitude: null,
      locationLongitude: null,
      publicLocation: null,
      addressLine: null,
      village: null,
      district: null,
      city: null,
      province: null,
      postalCode: null,
    },
  });
  return NextResponse.json({ ok: true });
}
