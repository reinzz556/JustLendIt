import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser, rateLimit } from "@/lib/security";
import { db } from "@/lib/db";

const inputSchema = z.object({
  latitude: z.number().finite().min(-90).max(90),
  longitude: z.number().finite().min(-180).max(180),
});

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
  if (!(await rateLimit(u.id, "transaction-location", 30, 10 * 60_000))) {
    return NextResponse.json(
      { error: "Terlalu sering membagikan lokasi. Coba lagi nanti." },
      { status: 429 },
    );
  }
  const parsed = inputSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Koordinat lokasi tidak valid." },
      { status: 400 },
    );
  }
  const transaction = await db.transaction.findFirst({
    where: { id, borrowerId: u.id },
    select: { id: true, status: true },
  });
  if (!transaction) {
    return NextResponse.json(
      { error: "Transaksi tidak ditemukan." },
      { status: 404 },
    );
  }
  if (
    !["BORROWED", "RETURN_REQUESTED", "DISPUTED"].includes(transaction.status)
  ) {
    return NextResponse.json(
      {
        error:
          "Lokasi hanya dapat dibagikan selama barang dipinjam atau dalam permasalahan.",
      },
      { status: 409 },
    );
  }
  const now = new Date();
  await db.transaction.update({
    where: { id: transaction.id },
    data: {
      borrowerLastLatitude: parsed.data.latitude,
      borrowerLastLongitude: parsed.data.longitude,
      borrowerLastLocationAt: now,
    },
  });
  return NextResponse.json({ ok: true, at: now.toISOString() });
}
