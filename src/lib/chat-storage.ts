import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { storeImage, storageAbsolutePath } from "@/lib/storage";

const root = path.resolve(process.cwd(), "storage");

export type ChatFileKind = "IMAGE" | "AUDIO" | "VIDEO" | "DOCUMENT";

export const CHAT_LIMITS: Record<ChatFileKind, number> = {
  IMAGE: 5 * 1024 * 1024,
  AUDIO: 10 * 1024 * 1024,
  VIDEO: 30 * 1024 * 1024,
  DOCUMENT: 15 * 1024 * 1024,
};

export const CHAT_LABELS: Record<ChatFileKind, string> = {
  IMAGE: "Gambar",
  AUDIO: "Pesan suara",
  VIDEO: "Video",
  DOCUMENT: "Dokumen",
};

type Sniffed = { mime: string; ext: string; kind: ChatFileKind };

function safeName(name: string) {
  return (
    name
      .replace(/[\r\n"\\/]+/g, "_")
      .trim()
      .slice(0, 120) || "berkas"
  );
}

function extOf(name: string) {
  const m = /\.([a-zA-Z0-9]{1,8})$/.exec(name);
  return m ? m[1].toLowerCase() : "";
}

function sniff(
  bytes: Buffer,
  originalName: string,
  requested: ChatFileKind,
): Sniffed | null {
  if (bytes.length < 4) return null;
  const text4 = bytes.toString("ascii", 0, 4);
  const ext = extOf(originalName);

  if (requested === "DOCUMENT") {
    if (text4 === "%PDF")
      return { mime: "application/pdf", ext: "pdf", kind: "DOCUMENT" };
    if (
      bytes.length >= 4 &&
      bytes[0] === 0x50 &&
      bytes[1] === 0x4b &&
      bytes[2] === 0x03 &&
      bytes[3] === 0x04
    ) {
      if (ext === "docx")
        return {
          mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          ext: "docx",
          kind: "DOCUMENT",
        };
      if (ext === "xlsx")
        return {
          mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          ext: "xlsx",
          kind: "DOCUMENT",
        };
      if (ext === "pptx")
        return {
          mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
          ext: "pptx",
          kind: "DOCUMENT",
        };
      return { mime: "application/zip", ext: "zip", kind: "DOCUMENT" };
    }
    if (
      bytes.length >= 8 &&
      bytes
        .subarray(0, 8)
        .equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]))
    ) {
      if (ext === "doc")
        return { mime: "application/msword", ext: "doc", kind: "DOCUMENT" };
      if (ext === "xls")
        return {
          mime: "application/vnd.ms-excel",
          ext: "xls",
          kind: "DOCUMENT",
        };
      if (ext === "ppt")
        return {
          mime: "application/vnd.ms-powerpoint",
          ext: "ppt",
          kind: "DOCUMENT",
        };
      return { mime: "application/octet-stream", ext: "bin", kind: "DOCUMENT" };
    }
    if (["txt", "csv", "md"].includes(ext)) {
      const sample = bytes.subarray(0, Math.min(bytes.length, 4096));
      let printable = true;
      for (const b of sample) {
        if (b === 0 || b < 0x09 || (b > 0x0d && b < 0x20)) {
          printable = false;
          break;
        }
      }
      if (printable)
        return { mime: "text/plain; charset=utf-8", ext, kind: "DOCUMENT" };
    }
    return null;
  }

  if (requested === "IMAGE") {
    if (
      bytes.length >= 3 &&
      bytes[0] === 255 &&
      bytes[1] === 216 &&
      bytes[2] === 255
    )
      return { mime: "image/jpeg", ext: "jpg", kind: "IMAGE" };
    if (
      bytes.length >= 8 &&
      bytes
        .subarray(0, 8)
        .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    )
      return { mime: "image/png", ext: "png", kind: "IMAGE" };
    if (
      bytes.length >= 12 &&
      text4 === "RIFF" &&
      bytes.toString("ascii", 8, 12) === "WEBP"
    )
      return { mime: "image/webp", ext: "webp", kind: "IMAGE" };
    return null;
  }

  if (requested === "AUDIO" || requested === "VIDEO") {
    if (
      bytes[0] === 0x1a &&
      bytes[1] === 0x45 &&
      bytes[2] === 0xdf &&
      bytes[3] === 0xa3
    ) {
      return requested === "AUDIO"
        ? { mime: "audio/webm", ext: "webm", kind: "AUDIO" }
        : { mime: "video/webm", ext: "webm", kind: "VIDEO" };
    }
    if (bytes.length >= 8 && bytes.toString("ascii", 4, 8) === "ftyp") {
      const brand = bytes.toString("ascii", 8, 12).toLowerCase();
      if (brand.startsWith("qt")) {
        if (requested === "VIDEO")
          return { mime: "video/quicktime", ext: "mov", kind: "VIDEO" };
        return null;
      }
      return requested === "AUDIO"
        ? { mime: "audio/mp4", ext: "m4a", kind: "AUDIO" }
        : { mime: "video/mp4", ext: "mp4", kind: "VIDEO" };
    }
    if (bytes.toString("ascii", 0, 4) === "OggS") {
      return requested === "AUDIO"
        ? { mime: "audio/ogg", ext: "ogg", kind: "AUDIO" }
        : { mime: "video/ogg", ext: "ogv", kind: "VIDEO" };
    }
    if (requested === "AUDIO") {
      if (
        text4 === "RIFF" &&
        bytes.length >= 12 &&
        bytes.toString("ascii", 8, 12) === "WAVE"
      ) {
        return { mime: "audio/wav", ext: "wav", kind: "AUDIO" };
      }
      if (
        bytes.toString("ascii", 0, 3) === "ID3" ||
        (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)
      ) {
        return { mime: "audio/mpeg", ext: "mp3", kind: "AUDIO" };
      }
      if (text4 === "fLaC")
        return { mime: "audio/flac", ext: "flac", kind: "AUDIO" };
    }
    return null;
  }

  return null;
}

export async function storeChatFile(file: File, requested: ChatFileKind) {
  if (!file || file.size < 1) throw new Error("Berkas kosong.");
  if (file.size > CHAT_LIMITS[requested]) {
    throw new Error(
      `Ukuran ${CHAT_LABELS[requested].toLowerCase()} melebihi batas ${Math.round(CHAT_LIMITS[requested] / (1024 * 1024))} MB.`,
    );
  }
  const originalName = safeName(
    file.name ||
      `${requested.toLowerCase()}.${requested === "IMAGE" ? "jpg" : "bin"}`,
  );

  if (requested === "IMAGE") {
    const stored = await storeImage(file, "chat");
    return {
      kind: "IMAGE" as const,
      path: stored.path,
      fileName: originalName,
      mimeType: "image/webp",
      fileSize: file.size,
    };
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const type = sniff(bytes, originalName, requested);
  if (!type) {
    throw new Error(
      requested === "AUDIO"
        ? "Format pesan suara tidak didukung. Gunakan rekaman dari browser ini."
        : requested === "VIDEO"
          ? "Format video tidak didukung. Gunakan MP4, WebM, atau MOV."
          : "Format dokumen tidak didukung. Gunakan PDF, Word, Excel, PowerPoint, TXT, CSV, atau ZIP.",
    );
  }
  const dir = path.join(root, "chat");
  await mkdir(dir, { recursive: true, mode: 0o750 });
  const filename = `${randomUUID()}.${type.ext}`;
  const abs = path.join(dir, filename);
  if (!abs.startsWith(dir + path.sep)) throw new Error("Invalid file path.");
  await writeFile(abs, bytes, { flag: "wx", mode: 0o640 });
  return {
    kind: type.kind,
    path: `chat/${filename}`,
    fileName: originalName,
    mimeType: type.mime,
    fileSize: bytes.length,
  };
}

export function chatAbsolutePath(pathname: string) {
  if (!pathname.startsWith("chat/")) throw new Error("Invalid storage key.");
  return storageAbsolutePath(pathname);
}

export function kindFromMime(mime: string): ChatFileKind {
  if (mime.startsWith("image/")) return "IMAGE";
  if (mime.startsWith("audio/")) return "AUDIO";
  if (mime.startsWith("video/")) return "VIDEO";
  return "DOCUMENT";
}
