import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/security";
import {
  CHAT_OPEN_CLAIM_STATUSES,
  loadParticipantClaim,
  serializeMessage,
} from "@/lib/chat";
import { storeChatFile, type ChatFileKind } from "@/lib/chat-storage";

const textSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Tulis pesan dulu.")
    .max(2000, "Pesan terlalu panjang."),
});

export async function GET(
  _req: Request,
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
  const rows = await db.chatMessage.findMany({
    where: { claimId },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return NextResponse.json({
    messages: rows.reverse().map((m) => serializeMessage(m, u.id)),
  });
}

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
    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const rawKind = String(form.get("kind") || "");
      if (!["IMAGE", "AUDIO", "VIDEO", "DOCUMENT"].includes(rawKind)) {
        return NextResponse.json(
          { error: "Jenis berkas tidak dikenal." },
          { status: 400 },
        );
      }
      const file = form.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "Berkas tidak ditemukan." },
          { status: 400 },
        );
      }
      const durationRaw = Number(form.get("durationMs") || 0);
      const durationMs =
        rawKind === "AUDIO" &&
        Number.isFinite(durationRaw) &&
        durationRaw > 0 &&
        durationRaw <= 600_000
          ? Math.round(durationRaw)
          : null;
      const stored = await storeChatFile(file, rawKind as ChatFileKind);
      const msg = await db.chatMessage.create({
        data: {
          claimId,
          senderId: u.id,
          kind: stored.kind,
          filePath: stored.path,
          fileName: stored.fileName,
          mimeType: stored.mimeType,
          fileSize: stored.fileSize,
          durationMs,
        },
      });
      return NextResponse.json(
        { message: serializeMessage(msg, u.id) },
        { status: 201 },
      );
    }

    const parsed = textSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Pesan tidak valid." },
        { status: 400 },
      );
    }
    const msg = await db.chatMessage.create({
      data: { claimId, senderId: u.id, kind: "TEXT", body: parsed.data.body },
    });
    return NextResponse.json(
      { message: serializeMessage(msg, u.id) },
      { status: 201 },
    );
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof Error && e.message
            ? e.message
            : "Pesan tidak dapat dikirim.",
      },
      { status: 400 },
    );
  }
}
