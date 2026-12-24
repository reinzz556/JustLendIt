import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/security";
import { distanceKm, roundedEstimate } from "@/lib/geo";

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
  const q = await db.quest.findUnique({
    where: { id },
    include: {
      requester: {
        include: {
          profile: true,
          blocking: { where: { blockedId: u.id }, select: { id: true } },
        },
      },
      claims: {
        orderBy: { claimedAt: "desc" },
        take: 1,
        include: { item: { select: { id: true, name: true } } },
      },
      transaction: { select: { id: true, status: true } },
    },
  });
  if (!q)
    return NextResponse.json(
      { error: "Quest tidak ditemukan." },
      { status: 404 },
    );
  const p = await db.profile.findUnique({
    where: { userId: u.id },
    select: { locationLatitude: true, locationLongitude: true },
  });
  const blocked = q.requester.blocking.length > 0;
  if (blocked)
    return NextResponse.json(
      { error: "Quest tidak tersedia." },
      { status: 404 },
    );
  const isRequester = q.requesterId === u.id;
  const latest = q.claims[0] ?? null;
  const canSeeClaim = Boolean(
    latest && (isRequester || latest.lenderId === u.id),
  );
  return NextResponse.json({
    quest: {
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
      distanceKm:
        !isRequester &&
        p?.locationLatitude != null &&
        p.locationLongitude != null
          ? roundedEstimate(
              distanceKm(
                {
                  latitude: p.locationLatitude,
                  longitude: p.locationLongitude,
                },
                { latitude: q.latitude, longitude: q.longitude },
              ),
            )
          : null,
      claim:
        canSeeClaim && latest
          ? {
              id: latest.id,
              lenderId: latest.lenderId,
              item: latest.item,
              status: latest.status,
              rejectionReason: latest.rejectionReason,
              meetingStatus: latest.meetingStatus,
              meetingPlace: latest.meetingPlace,
            }
          : undefined,
      claimId: canSeeClaim && latest ? latest.id : undefined,
      transactionId: canSeeClaim ? q.transaction?.id : undefined,
      isRequester,
      isLender: latest?.lenderId === u.id,
    },
  });
}

export async function PATCH(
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
  const q = await db.quest.findFirst({
    where: { id, requesterId: u.id, status: { in: ["OPEN", "CLAIMED"] } },
    include: {
      claims: {
        where: { status: "PENDING" },
        orderBy: { claimedAt: "desc" },
        take: 1,
      },
    },
  });
  if (!q)
    return NextResponse.json(
      { error: "Quest tidak dapat dibatalkan." },
      { status: 409 },
    );
  const pendingClaim = q.claims[0];
  await db.$transaction(async (tx) => {
    await tx.quest.update({ where: { id }, data: { status: "CANCELLED" } });
    if (pendingClaim) {
      await tx.item.updateMany({
        where: { id: pendingClaim.itemId, status: "RESERVED" },
        data: { status: "AVAILABLE" },
      });
      await tx.questClaim.update({
        where: { id: pendingClaim.id },
        data: { status: "RELEASED" },
      });
      await tx.chatMessage.create({
        data: {
          claimId: pendingClaim.id,
          senderId: u.id,
          kind: "SYSTEM",
          body: "Quest dibatalkan oleh peminta. Obrolan ini ditutup.",
        },
      });
    }
  });
  return NextResponse.json({ ok: true, status: "CANCELLED" });
}
