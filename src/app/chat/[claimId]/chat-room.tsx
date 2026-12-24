"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import {
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  MapPin,
  Mic,
  Send,
  Video,
} from "lucide-react";
import StatusBadge from "@/components/StatusBadge";
import MapLinks from "@/components/MapLinks";
import type { ChatMessageDto } from "@/lib/chat";

type MeetingState = {
  place: string | null;
  note: string | null;
  latitude: number | null;
  longitude: number | null;
  status: string;
  proposedById: string | null;
  proposedByName: string | null;
  proposedAt: string | null;
  agreedAt: string | null;
};

type ClaimInfo = {
  id: string;
  status: string;
  rejectionReason: string | null;
  isRequester: boolean;
  transactionId: string | null;
  transactionStatus: string | null;
  item: {
    id: string;
    name: string;
    category: string;
    condition: string;
    description: string;
  };
  quest: {
    id: string;
    title: string;
    itemName: string;
    status: string;
    startDate: string;
    returnDate: string;
  };
};

const OPEN_STATUSES = ["PENDING", "ACCEPTED"];
const LIMITS = { IMAGE: 5, AUDIO: 10, VIDEO: 30, DOCUMENT: 15 } as const;
const MAX_RECORD_MS = 120_000;
const QUICK_REASONS = [
  "Barang tidak sesuai deskripsi",
  "Kondisi barang tidak sesuai",
  "Jarak atau titik kumpul sulit",
  "Jadwal tidak cocok",
];

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDuration(ms: number) {
  const total = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(total / 60);
  const s = String(total % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

export default function ChatRoom({
  claim,
  meeting: initialMeeting,
  currentUserId,
  currentName,
  initialMessages,
}: {
  claim: ClaimInfo;
  meeting: MeetingState;
  currentUserId: string;
  currentName: string;
  initialMessages: ChatMessageDto[];
}) {
  const [messages, setMessages] = useState<ChatMessageDto[]>(initialMessages);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [decisionBusy, setDecisionBusy] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [meeting, setMeeting] = useState<MeetingState>(initialMeeting);
  const [meetingForm, setMeetingForm] = useState({
    place: initialMeeting.place || "",
    note: initialMeeting.note || "",
    latitude: initialMeeting.latitude,
    longitude: initialMeeting.longitude,
  });
  const [showMeetingForm, setShowMeetingForm] = useState(false);
  const [meetingBusy, setMeetingBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  const [recording, setRecording] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);

  const scrollRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);
  const cancelledRef = useRef(false);

  const isOpen = OPEN_STATUSES.includes(claim.status);
  const agreed = meeting.status === "AGREED";

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const r = await fetch(`/api/chat/${claim.id}/messages`, {
          cache: "no-store",
        });
        if (!r.ok) return;
        const j = await r.json();
        if (cancelled || !Array.isArray(j.messages)) return;
        setMessages((prev) => {
          const next: ChatMessageDto[] = j.messages;
          if (
            next.length === prev.length &&
            next[next.length - 1]?.id === prev[prev.length - 1]?.id
          )
            return prev;
          if (next.length < prev.length) return prev;
          return next;
        });
      } catch {
        // Polling gagal sementara tidak perlu mengganggu obrolan.
      }
    };
    const timer = window.setInterval(load, 2500);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [claim.id]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const lastMine = messages[messages.length - 1]?.isMine;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 180;
    if (nearBottom || lastMine) el.scrollTop = el.scrollHeight;
  }, [messages]);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      if (timerRef.current) clearInterval(timerRef.current);
      const rec = recorderRef.current;
      if (rec && rec.state !== "inactive") rec.stop();
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  async function sendText(e?: FormEvent) {
    e?.preventDefault();
    const body = text.trim();
    if (!body || sending || uploading) return;
    setSending(true);
    setError("");
    try {
      const r = await fetch(`/api/chat/${claim.id}/messages`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Pesan gagal dikirim.");
      setMessages((prev) =>
        prev.some((m) => m.id === j.message.id) ? prev : [...prev, j.message],
      );
      setText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Pesan gagal dikirim.");
    } finally {
      setSending(false);
    }
  }

  async function upload(
    file: File,
    kind: "IMAGE" | "AUDIO" | "VIDEO" | "DOCUMENT",
    durationMs?: number,
  ) {
    if (uploading) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.set("kind", kind);
      fd.set("file", file);
      if (durationMs) fd.set("durationMs", String(Math.round(durationMs)));
      const r = await fetch(`/api/chat/${claim.id}/messages`, {
        method: "POST",
        body: fd,
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Berkas gagal dikirim.");
      setMessages((prev) =>
        prev.some((m) => m.id === j.message.id) ? prev : [...prev, j.message],
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Berkas gagal dikirim.");
    } finally {
      setUploading(false);
    }
  }

  function pickFile(
    e: ChangeEvent<HTMLInputElement>,
    kind: "IMAGE" | "VIDEO" | "DOCUMENT",
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > LIMITS[kind] * 1024 * 1024) {
      const label =
        kind === "IMAGE" ? "Gambar" : kind === "VIDEO" ? "Video" : "Dokumen";
      setError(
        `Ukuran ${label.toLowerCase()} melebihi batas ${LIMITS[kind]} MB.`,
      );
      return;
    }
    void upload(file, kind);
  }

  async function startRecording() {
    if (recording || uploading) return;
    setError("");
    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setError("Browser ini belum mendukung rekaman suara.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const candidates = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg;codecs=opus",
      ];
      const mimeType = candidates.find((t) => MediaRecorder.isTypeSupported(t));
      const rec = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      chunksRef.current = [];
      cancelledRef.current = false;
      streamRef.current = stream;
      recorderRef.current = rec;
      startedAtRef.current = Date.now();
      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      rec.onstop = () => {
        const elapsed = Date.now() - startedAtRef.current;
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        recorderRef.current = null;
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setRecording(false);
        setElapsedMs(0);
        if (cancelledRef.current) {
          chunksRef.current = [];
          return;
        }
        const type = rec.mimeType || chunksRef.current[0]?.type || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        chunksRef.current = [];
        if (!blob.size) {
          setError("Rekaman kosong. Coba lagi.");
          return;
        }
        const ext = type.includes("mp4")
          ? "m4a"
          : type.includes("ogg")
            ? "ogg"
            : "webm";
        void upload(
          new File([blob], `voice-${Date.now()}.${ext}`, { type }),
          "AUDIO",
          elapsed,
        );
      };
      rec.start();
      setRecording(true);
      setElapsedMs(0);
      timerRef.current = window.setInterval(() => {
        const ms = Date.now() - startedAtRef.current;
        setElapsedMs(ms);
        if (ms >= MAX_RECORD_MS && recorderRef.current?.state === "recording") {
          recorderRef.current.stop();
        }
      }, 250);
    } catch {
      setError("Izin mikrofon ditolak atau mikrofon tidak tersedia.");
    }
  }

  function stopRecording(send: boolean) {
    cancelledRef.current = !send;
    const rec = recorderRef.current;
    if (rec && rec.state !== "inactive") rec.stop();
  }

  async function decide(decision: "ACCEPT" | "REJECT", reason?: string) {
    if (decisionBusy) return;
    if (decision === "REJECT" && (reason || "").trim().length < 5) {
      setError("Tulis alasan penolakan minimal 5 karakter.");
      return;
    }
    if (
      decision === "ACCEPT" &&
      !confirm("Setujui tawaran barang ini? Transaksi akan dibuat.")
    )
      return;
    if (
      decision === "REJECT" &&
      !confirm(
        "Tolak tawaran ini? Quest akan kembali muncul sebagai Quest publik.",
      )
    )
      return;
    setDecisionBusy(true);
    setError("");
    try {
      const r = await fetch(`/api/quests/${claim.quest.id}/decision`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ decision, ...(reason ? { reason } : {}) }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Keputusan gagal disimpan.");
      window.location.reload();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Keputusan gagal disimpan.",
      );
      setDecisionBusy(false);
    }
  }

  async function submitMeeting(e: FormEvent) {
    e.preventDefault();
    if (meetingBusy) return;
    const place = meetingForm.place.trim();
    if (place.length < 3) {
      setError("Tulis nama tempat atau patokan minimal 3 karakter.");
      return;
    }
    setMeetingBusy(true);
    setError("");
    try {
      const r = await fetch(`/api/chat/${claim.id}/meeting`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "PROPOSE",
          place,
          note: meetingForm.note.trim() || null,
          latitude: meetingForm.latitude,
          longitude: meetingForm.longitude,
        }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Titik kumpul gagal disimpan.");
      setMeeting((prev) => ({
        ...prev,
        place,
        note: meetingForm.note.trim() || null,
        latitude: meetingForm.latitude,
        longitude: meetingForm.longitude,
        status: "PROPOSED",
        proposedById: currentUserId,
        proposedByName: currentName,
        proposedAt: new Date().toISOString(),
        agreedAt: null,
      }));
      setShowMeetingForm(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Titik kumpul gagal disimpan.",
      );
    } finally {
      setMeetingBusy(false);
    }
  }

  async function agreeMeeting() {
    if (meetingBusy) return;
    setMeetingBusy(true);
    setError("");
    try {
      const r = await fetch(`/api/chat/${claim.id}/meeting`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "AGREE" }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Titik kumpul gagal disetujui.");
      setMeeting((prev) => ({
        ...prev,
        status: "AGREED",
        agreedAt: new Date().toISOString(),
      }));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Titik kumpul gagal disetujui.",
      );
    } finally {
      setMeetingBusy(false);
    }
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setError("Perangkat ini tidak menyediakan lokasi.");
      return;
    }
    setLocating(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMeetingForm((f) => ({
          ...f,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        }));
        setLocating(false);
      },
      () => {
        setLocating(false);
        setError("Lokasi tidak dapat diambil. Pastikan izin lokasi aktif.");
      },
      { enableHighAccuracy: false, timeout: 10000 },
    );
  }

  return (
    <div className="chat-room">
      <div className="chat-info">
        <section className="chat-card chat-offer" aria-label="Tawaran barang">
          <div className="chat-offer-head">
            <div>
              <span className="eyebrow">Tawaran barang</span>
              <h2>{claim.item.name}</h2>
              <p className="sub">
                Untuk Quest:{" "}
                <Link className="link" href={`/quests/${claim.quest.id}`}>
                  {claim.quest.title}
                </Link>
              </p>
            </div>
            <StatusBadge status={claim.status} kind="claim" />
          </div>
          {claim.status === "PENDING" &&
            (claim.isRequester ? (
              <div className="chat-offer-actions">
                <p className="small">
                  Periksa kecocokan barang lewat chat. Setujui jika sesuai, atau
                  tolak dengan alasan agar Quest kembali terbuka untuk umum.
                </p>
                <div className="chat-action-buttons">
                  <button
                    type="button"
                    className="btn"
                    disabled={decisionBusy}
                    aria-busy={decisionBusy}
                    onClick={() => decide("ACCEPT")}
                  >
                    <CheckCircle2 size={16} aria-hidden="true" />
                    {decisionBusy ? "Memproses…" : "Setujui barang"}
                  </button>
                  <button
                    type="button"
                    className="btn coral"
                    disabled={decisionBusy}
                    aria-expanded={showReject}
                    onClick={() => setShowReject((s) => !s)}
                  >
                    {showReject ? "Tutup form penolakan" : "Tolak tawaran"}
                  </button>
                </div>
                {showReject && (
                  <form
                    className="chat-reject"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void decide("REJECT", rejectReason);
                    }}
                  >
                    <label className="select-inline">
                      <span className="small">Alasan penolakan (wajib)</span>
                      <textarea
                        className="input"
                        rows={3}
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Contoh: kondisi barang tidak sesuai dengan deskripsi"
                        maxLength={500}
                        required
                      />
                    </label>
                    <div
                      className="chat-reason-chips"
                      role="group"
                      aria-label="Alasan cepat"
                    >
                      {QUICK_REASONS.map((r) => (
                        <button
                          key={r}
                          type="button"
                          className="chipbtn"
                          onClick={() => setRejectReason(r)}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                    <p className="small">
                      Setelah ditolak, Quest kembali muncul di daftar Quest
                      publik.
                    </p>
                    <button
                      type="submit"
                      className="btn coral block"
                      disabled={decisionBusy}
                    >
                      {decisionBusy ? "Memproses…" : "Kirim penolakan"}
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <p className="small">
                Menunggu jawaban peminta. Diskusikan barang dan tentukan titik
                kumpul di chat.
              </p>
            ))}
          {claim.status === "REJECTED" && (
            <div className="chat-rejected" role="status">
              <strong>Tawaran ditolak.</strong>
              {claim.rejectionReason ? (
                <span>Alasan: {claim.rejectionReason}</span>
              ) : null}
              <span className="small">
                Quest sudah kembali muncul di daftar Quest publik.
              </span>
            </div>
          )}
          {claim.status === "ACCEPTED" && claim.transactionId && (
            <div className="chat-action-buttons">
              <Link
                className="btn secondary"
                href={`/transactions/${claim.transactionId}`}
              >
                Buka transaksi
              </Link>
            </div>
          )}
          {claim.status === "RELEASED" && (
            <p className="small">
              Tawaran ini dilepas karena Quest dibatalkan.
            </p>
          )}
        </section>

        <section className="chat-card chat-meeting" aria-label="Titik kumpul">
          <div className="chat-meeting-head">
            <h2 className="card-title">
              <MapPin size={17} aria-hidden="true" />
              Titik kumpul
            </h2>
            {meeting.status === "AGREED" ? (
              <span className="badge badge-green">
                <CheckCircle2 size={13} aria-hidden="true" />
                Disepakati
              </span>
            ) : meeting.status === "PROPOSED" ? (
              <span className="badge badge-amber">Menunggu persetujuan</span>
            ) : null}
          </div>
          {meeting.status === "NONE" && (
            <p className="small">
              Belum ada titik kumpul. Usulkan tempat atau patokan yang aman dan
              mudah dijangkau.
            </p>
          )}
          {meeting.status !== "NONE" && meeting.place && (
            <div className="meeting-box">
              <strong>{meeting.place}</strong>
              {meeting.note && <span className="small">{meeting.note}</span>}
              <span className="small">
                {meeting.status === "AGREED"
                  ? "Disepakati oleh kedua pihak."
                  : `Diusulkan oleh ${meeting.proposedByName || "pihak lain"}.`}
              </span>
              {meeting.latitude != null && meeting.longitude != null && (
                <MapLinks
                  latitude={meeting.latitude}
                  longitude={meeting.longitude}
                  label="titik kumpul"
                />
              )}
            </div>
          )}
          {isOpen &&
            meeting.status === "PROPOSED" &&
            meeting.proposedById !== currentUserId && (
              <button
                type="button"
                className="btn block"
                disabled={meetingBusy}
                onClick={() => void agreeMeeting()}
              >
                {meetingBusy ? "Memproses…" : "Setujui titik kumpul"}
              </button>
            )}
          {isOpen && meeting.status !== "AGREED" && (
            <>
              {showMeetingForm || meeting.status === "NONE" ? (
                <form
                  className="chat-meeting-form"
                  onSubmit={(e) => void submitMeeting(e)}
                >
                  <label className="select-inline">
                    <span className="small">Tempat atau patokan</span>
                    <input
                      className="input"
                      value={meetingForm.place}
                      onChange={(e) =>
                        setMeetingForm((f) => ({ ...f, place: e.target.value }))
                      }
                      placeholder="Contoh: Pos ronda RW 05, dekat masjid"
                      minLength={3}
                      maxLength={160}
                      required
                    />
                  </label>
                  <label className="select-inline">
                    <span className="small">Catatan (opsional)</span>
                    <input
                      className="input"
                      value={meetingForm.note}
                      onChange={(e) =>
                        setMeetingForm((f) => ({ ...f, note: e.target.value }))
                      }
                      placeholder="Jam, ciri tempat, atau patokan tambahan"
                      maxLength={300}
                    />
                  </label>
                  <div className="chat-meeting-loc">
                    <button
                      type="button"
                      className="btn secondary"
                      disabled={locating}
                      onClick={useMyLocation}
                    >
                      <MapPin size={15} aria-hidden="true" />
                      {locating ? "Mengambil lokasi…" : "Pakai lokasi saya"}
                    </button>
                    {meetingForm.latitude != null &&
                      meetingForm.longitude != null && (
                        <button
                          type="button"
                          className="textbutton"
                          onClick={() =>
                            setMeetingForm((f) => ({
                              ...f,
                              latitude: null,
                              longitude: null,
                            }))
                          }
                        >
                          Hapus koordinat
                        </button>
                      )}
                  </div>
                  {meetingForm.latitude != null &&
                    meetingForm.longitude != null && (
                      <p className="small">
                        Koordinat lokasi dilampirkan pada usulan ini.
                      </p>
                    )}
                  <div className="chat-action-buttons">
                    <button
                      type="submit"
                      className="btn"
                      disabled={meetingBusy}
                    >
                      {meetingBusy ? "Menyimpan…" : "Usulkan titik kumpul"}
                    </button>
                    {meeting.status === "PROPOSED" && (
                      <button
                        type="button"
                        className="btn ghost"
                        onClick={() => setShowMeetingForm(false)}
                      >
                        Batal
                      </button>
                    )}
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  className="btn secondary block"
                  onClick={() => {
                    setMeetingForm({
                      place: meeting.place || "",
                      note: meeting.note || "",
                      latitude: meeting.latitude,
                      longitude: meeting.longitude,
                    });
                    setShowMeetingForm(true);
                  }}
                >
                  {meeting.proposedById === currentUserId
                    ? "Ubah usulan"
                    : "Usulkan tempat lain"}
                </button>
              )}
            </>
          )}
        </section>
      </div>

      {error && (
        <p className="formerror chat-error" role="alert" aria-live="assertive">
          {error}
        </p>
      )}

      <div
        className="chat-messages"
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-label="Riwayat pesan"
      >
        {messages.length === 0 && (
          <p className="chat-empty">
            Belum ada pesan. Mulai diskusi barang dan titik kumpul di sini.
          </p>
        )}
        {messages.map((m) =>
          m.kind === "SYSTEM" ? (
            <div className="chat-system" key={m.id}>
              <span>{m.body}</span>
              <time dateTime={m.createdAt}>{formatTime(m.createdAt)}</time>
            </div>
          ) : (
            <div
              className={`chat-row ${m.isMine ? "mine" : "other"}`}
              key={m.id}
            >
              <div className="chat-bubble">
                {m.kind === "TEXT" && m.body && (
                  <p className="chat-text">{m.body}</p>
                )}
                {m.kind === "IMAGE" && m.fileUrl && (
                  <a
                    href={m.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="chat-image-link"
                    aria-label={`Buka gambar ${m.fileName || ""}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={m.fileUrl}
                      alt={m.fileName || "Gambar dari chat"}
                      className="chat-image"
                      loading="lazy"
                      decoding="async"
                    />
                  </a>
                )}
                {m.kind === "VIDEO" && m.fileUrl && (
                  <video
                    className="chat-video"
                    controls
                    preload="metadata"
                    src={m.fileUrl}
                    aria-label={`Video ${m.fileName || ""}`}
                  />
                )}
                {m.kind === "AUDIO" && m.fileUrl && (
                  <div className="chat-audio">
                    <Mic size={16} aria-hidden="true" />
                    <audio
                      controls
                      preload="metadata"
                      src={m.fileUrl}
                      aria-label={`Pesan suara ${m.durationMs ? formatDuration(m.durationMs) : ""}`}
                    />
                    {m.durationMs ? (
                      <span className="small mono">
                        {formatDuration(m.durationMs)}
                      </span>
                    ) : null}
                  </div>
                )}
                {m.kind === "DOCUMENT" && m.fileUrl && (
                  <a
                    className="chat-doc"
                    href={m.fileUrl}
                    download={m.fileName || undefined}
                  >
                    <FileText size={20} aria-hidden="true" />
                    <span className="chat-doc-info">
                      <strong>{m.fileName || "Dokumen"}</strong>
                      {m.fileSize ? (
                        <span className="small mono">
                          {formatSize(m.fileSize)}
                        </span>
                      ) : null}
                    </span>
                  </a>
                )}
                <span className="chat-meta">
                  <time dateTime={m.createdAt}>{formatTime(m.createdAt)}</time>
                  {m.isMine ? <span className="chat-own">Terkirim</span> : null}
                </span>
              </div>
            </div>
          ),
        )}
      </div>

      {isOpen ? (
        recording ? (
          <div className="chat-composer chat-recording">
            <span className="chat-rec-dot" aria-hidden="true" />
            <span className="mono" role="status">
              Merekam… {formatDuration(elapsedMs)}
            </span>
            <div className="chat-rec-actions">
              <button
                type="button"
                className="btn coral"
                onClick={() => stopRecording(false)}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => stopRecording(true)}
                disabled={uploading}
              >
                Berhenti &amp; kirim
              </button>
            </div>
          </div>
        ) : (
          <form className="chat-composer" onSubmit={sendText}>
            <div
              className="chat-tools"
              role="group"
              aria-label="Lampirkan berkas"
            >
              <button
                type="button"
                className="iconbtn chat-tool"
                aria-label="Kirim gambar"
                title="Gambar (maks. 5 MB)"
                disabled={uploading || sending}
                onClick={() => imageInputRef.current?.click()}
              >
                <ImageIcon size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="iconbtn chat-tool"
                aria-label="Kirim video"
                title="Video (maks. 30 MB)"
                disabled={uploading || sending}
                onClick={() => videoInputRef.current?.click()}
              >
                <Video size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="iconbtn chat-tool"
                aria-label="Kirim dokumen"
                title="Dokumen (maks. 15 MB)"
                disabled={uploading || sending}
                onClick={() => docInputRef.current?.click()}
              >
                <FileText size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="iconbtn chat-tool"
                aria-label="Rekam pesan suara"
                title="Pesan suara (maks. 2 menit)"
                disabled={uploading || sending}
                onClick={() => void startRecording()}
              >
                <Mic size={20} aria-hidden="true" />
              </button>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="chat-file-input"
                tabIndex={-1}
                aria-hidden="true"
                onChange={(e) => pickFile(e, "IMAGE")}
              />
              <input
                ref={videoInputRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                className="chat-file-input"
                tabIndex={-1}
                aria-hidden="true"
                onChange={(e) => pickFile(e, "VIDEO")}
              />
              <input
                ref={docInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip"
                className="chat-file-input"
                tabIndex={-1}
                aria-hidden="true"
                onChange={(e) => pickFile(e, "DOCUMENT")}
              />
            </div>
            <label htmlFor="chat-message" className="sr-only">
              Tulis pesan
            </label>
            <textarea
              id="chat-message"
              className="chat-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={1}
              placeholder={uploading ? "Mengunggah berkas…" : "Tulis pesan…"}
              maxLength={2000}
              disabled={sending || uploading}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void sendText();
                }
              }}
            />
            <button
              type="submit"
              className="btn chat-send"
              disabled={!text.trim() || sending || uploading}
              aria-label="Kirim pesan"
            >
              {sending || uploading ? (
                <span className="btn-spinner" aria-hidden="true" />
              ) : (
                <Send size={17} aria-hidden="true" />
              )}
              <span className="chat-send-text">
                {uploading ? "Mengunggah…" : "Kirim"}
              </span>
            </button>
          </form>
        )
      ) : (
        <div className="chat-closed" role="status">
          Obrolan ini sudah ditutup karena tawaran selesai. Riwayat pesan tetap
          bisa dibaca.
        </div>
      )}
    </div>
  );
}
