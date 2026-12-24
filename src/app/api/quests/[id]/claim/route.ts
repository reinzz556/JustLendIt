import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/security";
import { distanceKm } from "@/lib/geo";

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
  try {
    const { itemId } = z
      .object({ itemId: z.string().min(1) })
      .parse(await req.json());
    const quest = await db.quest.findUnique({ where: { id } });
    const item = await db.item.findFirst({
      where: {
        id: itemId,
        ownerId: u.id,
        status: "AVAILABLE",
        availability: true,
      },
    });
    if (!quest || !item)
      return NextResponse.json(
        { error: "Quest atau barang tidak tersedia." },
        { status: 404 },
      );
    if (quest.requesterId === u.id)
      return NextResponse.json(
        { error: "Quest milik sendiri tidak dapat diambil." },
        { status: 403 },
      );
    const days = Math.ceil(
      (quest.returnDate.getTime() - quest.startDate.getTime()) / 86400000,
    );
    const distance = distanceKm(
      { latitude: quest.latitude, longitude: quest.longitude },
      { latitude: item.latitude, longitude: item.longitude },
    );
    if (
      days < item.minDays ||
      days > item.maxDays ||
      distance > Math.min(quest.radiusKm, item.radiusKm) ||
      item.category.toLowerCase() !== quest.category.toLowerCase()
    ) {
      return NextResponse.json(
        {
          error:
            "Barang tidak cocok dengan jarak, kategori, atau durasi Quest.",
        },
        { status: 409 },
      );
    }
    let claimId = "";
    try {
      await db.$transaction(async (tx) => {
        const q = await tx.quest.updateMany({
          where: { id, status: "OPEN", expiresAt: { gt: new Date() } },
          data: { status: "CLAIMED" },
        });
        if (!q.count) throw new Error("CLAIMED");
        const i = await tx.item.updateMany({
          where: {
            id: itemId,
            ownerId: u.id,
            status: "AVAILABLE",
            availability: true,
          },
          data: { status: "RESERVED" },
        });
        if (!i.count) throw new Error("ITEM_TAKEN");
        const claim = await tx.questClaim.create({
          data: { questId: id, itemId, lenderId: u.id, status: "PENDING" },
        });
        claimId = claim.id;
        await tx.chatMessage.create({
          data: {
            claimId: claim.id,
            senderId: u.id,
            kind: "SYSTEM",
            body: `Penawaran barang "${item.name}" dikirim. Diskusikan kecocokan barang dan tentukan titik kumpul di sini.`,
          },
        });
        await tx.notification.create({
          data: {
            userId: quest.requesterId,
            title: "Ada tawaran barang untuk Quest-mu",
            message: `Seseorang menawarkan "${item.name}". Buka chat untuk berdiskusi, menentukan titik kumpul, lalu setujui atau tolak tawaran.`,
            type: "QUEST_CLAIMED",
            link: `/chat/${claim.id}`,
          },
        });
      });
    } catch (e) {
      return NextResponse.json(
        {
          error:
            e instanceof Error && e.message === "ITEM_TAKEN"
              ? "Barang sudah tidak tersedia."
              : "Quest sudah diambil orang lain atau tidak lagi aktif.",
        },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { ok: true, status: "CLAIMED", claimId, chatUrl: `/chat/${claimId}` },
      { status: 201 },
    );
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof z.ZodError
            ? "Periksa data tawaran."
            : "Tawaran tidak dapat dikirim.",
      },
      { status: 400 },
    );
  }
}
