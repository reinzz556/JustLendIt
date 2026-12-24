import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/security";
import { CHAT_OPEN_CLAIM_STATUSES, loadParticipantClaim } from "@/lib/chat";

const schema = z.object({
  action: z.enum(["PROPOSE", "AGREE"]),
  place: z
    .string()
    .trim()
    .min(3, "Tulis nama tempat atau patokan minimal 3 karakter.")
    .max(160)
    .optional(),
  note: z.string().trim().max(300).nullable().optional(),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ claimId: string }> },
) {
  const u = await currentUser();
  if (!u)
    return NextResponse.json(
      { error: "Silakan masuk kembali." },
      { status: 401 },
    );
  const { claimId } = await params;
  const found = await loadParticipantClaim(claimId, u.id);
  if (!found)
    return NextResponse.json(
      { error: "Obrolan tidak ditemukan." },
      { status: 404 },
    );
  if (!CHAT_OPEN_CLAIM_STATUSES.includes(found.claim.status)) {
    return NextResponse.json(
      { error: "Obrolan sudah ditutup." },
      { status: 409 },
    );
  }
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Data titik kumpul tidak valid.",
        },
        { status: 400 },
      );
    }
    const d = parsed.data;
    const otherId = found.isRequester
      ? found.claim.lenderId
      : found.claim.quest.requesterId;

    if (d.action === "PROPOSE") {
      if (!d.place)
        return NextResponse.json(
          { error: "Isi nama tempat atau patokan." },
          { status: 400 },
        );
      if ((d.latitude != null) !== (d.longitude != null)) {
        return NextResponse.json(
          { error: "Koordinat titik kumpul tidak lengkap." },
          { status: 400 },
        );
      }
      if (found.claim.meetingStatus === "AGREED") {
        return NextResponse.json(
          { error: "Titik kumpul sudah disepakati." },
          { status: 409 },
        );
      }
      const place = d.place;
      const note = d.note || null;
      await db.$transaction(async (tx) => {
        await tx.questClaim.update({
          where: { id: claimId },
          data: {
            meetingPlace: place,
            meetingNote: note,
            meetingLatitude: d.latitude ?? null,
            meetingLongitude: d.longitude ?? null,
            meetingProposedById: u.id,
            meetingStatus: "PROPOSED",
            meetingProposedAt: new Date(),
            meetingAgreedAt: null,
          },
        });
        await tx.chatMessage.create({
          data: {
            claimId,
            senderId: u.id,
            kind: "SYSTEM",
            body: `Usulan titik kumpul: ${place}${note ? ` — ${note}` : ""}`,
          },
        });
        await tx.notification.create({
          data: {
            userId: otherId,
            title: "Usulan titik kumpul",
            message: `Usulan titik kumpul: ${place}. Buka chat untuk menyetujui atau mengusulkan tempat lain.`,
            type: "MEETING_PROPOSED",
            link: `/chat/${claimId}`,
          },
        });
      });
      return NextResponse.json({ ok: true, meetingStatus: "PROPOSED" });
    }

    if (found.claim.meetingStatus !== "PROPOSED" || !found.claim.meetingPlace) {
      return NextResponse.json(
        { error: "Belum ada usulan titik kumpul." },
        { status: 409 },
      );
    }
    if (found.claim.meetingProposedById === u.id) {
      return NextResponse.json(
        { error: "Hanya pihak lain yang dapat menyetujui usulan ini." },
        { status: 403 },
      );
    }
    const place = found.claim.meetingPlace;
    await db.$transaction(async (tx) => {
      await tx.questClaim.update({
        where: { id: claimId },
        data: { meetingStatus: "AGREED", meetingAgreedAt: new Date() },
      });
      if (found.claim.status === "ACCEPTED") {
        await tx.transaction.updateMany({
          where: { questId: found.claim.questId, status: "ACCEPTED" },
          data: { status: "MEETING_SCHEDULED" },
        });
        await tx.quest.updateMany({
          where: { id: found.claim.questId, status: "ACCEPTED" },
          data: { status: "MEETING_SCHEDULED" },
        });
      }
      await tx.chatMessage.create({
        data: {
          claimId,
          senderId: u.id,
          kind: "SYSTEM",
          body: `Titik kumpul disepakati: ${place}`,
        },
      });
      await tx.notification.create({
        data: {
          userId: otherId,
          title: "Titik kumpul disepakati",
          message: `Titik kumpul disepakati di ${place}.`,
          type: "MEETING_AGREED",
          link: `/chat/${claimId}`,
        },
      });
    });
    return NextResponse.json({ ok: true, meetingStatus: "AGREED" });
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof Error && e.message
            ? e.message
            : "Titik kumpul tidak dapat disimpan.",
      },
      { status: 400 },
    );
  }
}
