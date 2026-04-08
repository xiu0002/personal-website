import { list, put } from "@vercel/blob";
import { promises as fs } from "node:fs";
import path from "node:path";

import type { ContentKey, SiteContent, StorageMode } from "@/lib/types";

const CONTENT_FILE_MAP = {
  about: "about.json",
  experience: "experience.json",
  certifications: "certifications.json",
  skills: "skills.json",
  contact: "contact.json"
} as const satisfies Record<ContentKey, string>;

const CONTENT_KEYS = Object.keys(CONTENT_FILE_MAP) as ContentKey[];
const CONTENT_DIRECTORY = path.join(process.cwd(), "content");
const UPLOAD_DIRECTORY = path.join(process.cwd(), "public", "uploads");

function isBlobEnabled() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export function getStorageMode(): StorageMode {
  if (isBlobEnabled()) {
    return "blob";
  }

  if (process.env.VERCEL) {
    return "vercel-readonly";
  }

  return "filesystem";
}

export function isContentKey(value: string): value is ContentKey {
  return CONTENT_KEYS.includes(value as ContentKey);
}

export async function getSiteContent(): Promise<SiteContent> {
  const [about, experience, certifications, skills, contact] = await Promise.all([
    readContentFile("about"),
    readContentFile("experience"),
    readContentFile("certifications"),
    readContentFile("skills"),
    readContentFile("contact")
  ]);

  return {
    about,
    experience,
    certifications,
    skills,
    contact
  };
}

export async function readContentFile<K extends ContentKey>(key: K): Promise<SiteContent[K]> {
  const blobValue = await readBlobContent<K>(key);

  if (blobValue) {
    return blobValue;
  }

  const filePath = path.join(CONTENT_DIRECTORY, CONTENT_FILE_MAP[key]);
  const rawContent = await fs.readFile(filePath, "utf8");

  return JSON.parse(rawContent) as SiteContent[K];
}

export async function writeContentFile<K extends ContentKey>(key: K, value: SiteContent[K]) {
  const storageMode = getStorageMode();

  if (storageMode === "vercel-readonly") {
    throw new Error("Vercel 環境需要設定 BLOB_READ_WRITE_TOKEN，後台內容與圖片才能持久化儲存。");
  }

  const serialized = `${JSON.stringify(value, null, 2)}\n`;

  if (storageMode === "blob") {
    const versionedPath = `content/${key}/${createTimestampSlug()}.json`;

    await put(versionedPath, serialized, {
      access: "public",
      addRandomSuffix: false,
      cacheControlMaxAge: 60,
      contentType: "application/json; charset=utf-8"
    });

    return;
  }

  await fs.mkdir(CONTENT_DIRECTORY, { recursive: true });
  await fs.writeFile(path.join(CONTENT_DIRECTORY, CONTENT_FILE_MAP[key]), serialized, "utf8");
}

interface UploadAssetInput {
  buffer: Buffer;
  filename: string;
  folder?: string;
  contentType?: string | null;
}

export async function saveUploadedAsset({
  buffer,
  filename,
  folder = "general",
  contentType
}: UploadAssetInput) {
  const storageMode = getStorageMode();

  if (storageMode === "vercel-readonly") {
    throw new Error("Vercel 環境需要設定 BLOB_READ_WRITE_TOKEN，圖片上傳才會被保留下來。");
  }

  const safeFolder = sanitizePathSegment(folder);
  const uniqueFilename = buildUniqueFilename(filename);

  if (storageMode === "blob") {
    const blob = await put(`uploads/${safeFolder}/${uniqueFilename}`, buffer, {
      access: "public",
      addRandomSuffix: false,
      cacheControlMaxAge: 31_536_000,
      contentType: contentType ?? undefined
    });

    return blob.url;
  }

  const targetDirectory = path.join(UPLOAD_DIRECTORY, safeFolder);
  const targetPath = path.join(targetDirectory, uniqueFilename);

  await fs.mkdir(targetDirectory, { recursive: true });
  await fs.writeFile(targetPath, buffer);

  return `/uploads/${safeFolder}/${uniqueFilename}`;
}

async function readBlobContent<K extends ContentKey>(key: K): Promise<SiteContent[K] | null> {
  if (!isBlobEnabled()) {
    return null;
  }

  const { blobs } = await list({
    prefix: `content/${key}/`,
    limit: 1000
  });

  if (!blobs.length) {
    return null;
  }

  const latestBlob = [...blobs].sort((left, right) => left.pathname.localeCompare(right.pathname)).at(-1);

  if (!latestBlob?.url) {
    return null;
  }

  const response = await fetch(latestBlob.url, {
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`無法讀取 ${key} 的遠端內容。`);
  }

  return (await response.json()) as SiteContent[K];
}

function buildUniqueFilename(filename: string) {
  const parsed = path.parse(filename || "upload.png");
  const safeBase = sanitizePathSegment(parsed.name || "upload");
  const safeExtension = (parsed.ext || ".png").replace(/[^.a-zA-Z0-9]/g, "").toLowerCase() || ".png";

  return `${createTimestampSlug()}-${safeBase}${safeExtension}`;
}

function sanitizePathSegment(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "") || "item";
}

function createTimestampSlug() {
  return new Date().toISOString().replace(/[:.]/g, "-");
}

