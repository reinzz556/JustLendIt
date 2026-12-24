import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { currentUser } from "@/lib/security";
import { db } from "@/lib/db";
import AppHeader from "@/components/AppHeader";
import StatusBadge from "@/components/StatusBadge";
import { serializeMessage } from "@/lib/chat";
import ChatRoom from "@/app/chat/[claimId]/chat-room";

function initialOf(name: string) {
  return (name.trim()[0] || "?").toUpperCase();
}

export default async function ChatRoomPage({
  params,
}: {
  params: Promise<{ claimId: string }>;
}) {
  const u = await currentUser();
  if (!u) redirect("/login");
  const { claimId } = await params;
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
      item: {
        select: {
          id: true,
          name: true,
          category: true,
          condition: true,
          description: true,
        },
      },
      messages: { orderBy: { createdAt: "desc" }, take: 200 },
    },
  });
  if (!claim) notFound();
  const isRequester = claim.quest.requesterId === u.id;
  const isLender = claim.lenderId === u.id;
  if (!isRequester && !isLender) notFound();
  const transaction = await db.transaction.findUnique({
    where: { questId: claim.questId },
    select: { id: true, status: true },
  });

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
  const requesterName =
    claim.quest.requester.profile?.fullName || claim.quest.requester.username;
  const lenderName =
    lender?.profile?.fullName ||
    lender?.username ||
    u.profile?.fullName ||
    u.username;
  const otherName = isRequester ? lenderName : requesterName;
  const otherRole = isRequester ? "Pemilik barang" : "Peminjam";
  const currentName = isRequester ? requesterName : lenderName;
  const proposedByName =
    claim.meetingProposedById == null
      ? null
      : claim.meetingProposedById === claim.quest.requesterId
        ? requesterName
        : claim.meetingProposedById === claim.lenderId
          ? lenderName
          : null;

  return (
    <>
      <AppHeader active="chat" role={u.role} />
      <main className="shell chat-shell">
        <Link className="link chat-back" href="/chat">
          <ArrowLeft size={15} aria-hidden="true" />
          Semua chat
        </Link>
        <section
          className="chat-panel"
          aria-label={`Obrolan dengan ${otherName}`}
        >
          <header className="chat-head">
            <span className="chat-avatar" aria-hidden="true">
              {initialOf(otherName)}
            </span>
            <div className="chat-head-info">
              <h1>{otherName}</h1>
              <p className="sub">
                {otherRole} · Quest: {claim.quest.title || claim.quest.itemName}
              </p>
            </div>
            <StatusBadge status={claim.status} kind="claim" />
          </header>
          <ChatRoom
            claim={{
              id: claim.id,
              status: claim.status,
              rejectionReason: claim.rejectionReason,
              isRequester,
              transactionId: transaction?.id ?? null,
              transactionStatus: transaction?.status ?? null,
              item: claim.item,
              quest: {
                id: claim.quest.id,
                title: claim.quest.title || claim.quest.itemName,
                itemName: claim.quest.itemName,
                status: claim.quest.status,
                startDate: claim.quest.startDate.toISOString(),
                returnDate: claim.quest.returnDate.toISOString(),
              },
            }}
            meeting={{
              place: claim.meetingPlace,
              note: claim.meetingNote,
              latitude: claim.meetingLatitude,
              longitude: claim.meetingLongitude,
              status: claim.meetingStatus,
              proposedById: claim.meetingProposedById,
              proposedByName,
              proposedAt: claim.meetingProposedAt?.toISOString() ?? null,
              agreedAt: claim.meetingAgreedAt?.toISOString() ?? null,
            }}
            currentUserId={u.id}
            currentName={currentName}
            initialMessages={claim.messages
              .reverse()
              .map((m) => serializeMessage(m, u.id))}
          />
        </section>
      </main>
    </>
  );
}
