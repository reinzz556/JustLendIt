import { db } from "@/lib/db";

export const CHAT_OPEN_CLAIM_STATUSES = ["PENDING", "ACCEPTED"];

export type MessageLike = {
  id: string;
  senderId: string;
  kind: string;
  body: string | null;
  fileName: string | null;
  mimeType: string | null;
  fileSize: number | null;
  durationMs: number | null;
  filePath: string | null;
  createdAt: Date;
};

export function serializeMessage(m: MessageLike, userId: string) {
  return {
    id: m.id,
    kind: m.kind,
    body: m.body,
    fileName: m.fileName,
    mimeType: m.mimeType,
    fileSize: m.fileSize,
    durationMs: m.durationMs,
    createdAt: m.createdAt.toISOString(),
    isMine: m.senderId === userId,
    fileUrl: m.filePath ? `/api/chat/messages/${m.id}/file` : null,
  };
}

export type ChatMessageDto = ReturnType<typeof serializeMessage>;

export async function loadParticipantClaim(claimId: string, userId: string) {
  const claim = await db.questClaim.findUnique({
    where: { id: claimId },
    include: {
      quest: {
        include: {
          requester: {
            select: {
              id: true,
              username: true,
              profile: { select: { fullName: true } },
            },
          },
        },
      },
      item: { select: { id: true, name: true } },
    },
  });
  if (!claim) return null;
  const isRequester = claim.quest.requesterId === userId;
  const isLender = claim.lenderId === userId;
  if (!isRequester && !isLender) return null;
  const lender = isRequester
    ? await db.user.findUnique({
        where: { id: claim.lenderId },
        select: {
          id: true,
          username: true,
          profile: { select: { fullName: true } },
        },
      })
    : null;
  return { claim, isRequester, isLender, lender };
}
