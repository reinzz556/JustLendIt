import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/security";
import { chatAbsolutePath } from "@/lib/chat-storage";

function safeHeaderName(name: string) {
  return (
    name
      .replace(/[^\x20-\x7e]/g, "_")
      .replace(/["\\\r\n]/g, "_")
      .slice(0, 120) || "berkas"
  );
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const u = await currentUser();
  if (!u) return new NextResponse(null, { status: 401 });
  const { id } = await params;
  const msg = await db.chatMessage.findUnique({
    where: { id },
    select: {
      kind: true,
      filePath: true,
      fileName: true,
      mimeType: true,
      claim: {
        select: { lenderId: true, quest: { select: { requesterId: true } } },
      },
    },
  });
  if (!msg || !msg.filePath) return new NextResponse(null, { status: 404 });
  if (msg.claim.lenderId !== u.id && msg.claim.quest.requesterId !== u.id) {
    return new NextResponse(null, { status: 403 });
  }
  try {
    const bytes = await readFile(chatAbsolutePath(msg.filePath));
    const inline = ["IMAGE", "AUDIO", "VIDEO"].includes(msg.kind);
    const name = msg.fileName || "berkas";
    const disposition = `${inline ? "inline" : "attachment"}; filename="${safeHeaderName(name)}"; filename*=UTF-8''${encodeURIComponent(name)}`;
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": msg.mimeType || "application/octet-stream",
        "Content-Length": String(bytes.length),
        "Content-Disposition": disposition,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
