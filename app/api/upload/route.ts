import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";

import formidable, { type Fields, type Files, type File, type Part } from "formidable";
import { NextRequest, NextResponse } from "next/server";

import { isAuthorizedRequest } from "@/lib/auth";
import { saveUploadedAsset } from "@/lib/content-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (!isAuthorizedRequest(request)) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  try {
    const { file, folder } = await parseMultipartRequest(request);

    const buffer = await fs.readFile(file.filepath);
    const url = await saveUploadedAsset({
      buffer,
      contentType: file.mimetype,
      filename: file.originalFilename ?? "upload.png",
      folder
    });

    await fs.unlink(file.filepath).catch(() => undefined);

    return NextResponse.json({ ok: true, url });
  } catch (error) {
    const message = error instanceof Error ? error.message : "圖片上傳失敗。";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function parseMultipartRequest(request: NextRequest) {
  const temporaryDirectory = path.join(os.tmpdir(), "portfolio-admin-uploads");
  await fs.mkdir(temporaryDirectory, { recursive: true });

  const form = formidable({
    uploadDir: temporaryDirectory,
    keepExtensions: true,
    maxFiles: 1,
    maxFileSize: 5 * 1024 * 1024,
    filter(part: Part) {
      return Boolean(part.mimetype?.startsWith("image/"));
    }
  });

  const nodeRequest = Readable.fromWeb(request.body as never) as Readable & {
    headers: Record<string, string>;
    method?: string;
    url?: string;
  };

  nodeRequest.headers = Object.fromEntries(request.headers.entries());
  nodeRequest.method = request.method;
  nodeRequest.url = request.nextUrl.pathname;

  return new Promise<{
    file: File;
    folder: string;
  }>((resolve, reject) => {
    form.parse(nodeRequest as never, (error: Error | null, fields: Fields, files: Files) => {
      if (error) {
        reject(error);
        return;
      }

      const uploaded = files.file;
      const file = Array.isArray(uploaded) ? uploaded[0] : uploaded;
      const folderField = fields.folder;
      const folder = Array.isArray(folderField) ? folderField[0] : folderField;

      if (!file) {
        reject(new Error("沒有收到任何圖片檔案。"));
        return;
      }

      resolve({
        file,
        folder: folder || "general"
      });
    });
  });
}
