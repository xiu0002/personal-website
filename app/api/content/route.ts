import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import {
  ADMIN_SESSION_COOKIE,
  getAdminSessionValue,
  isAdminPasswordConfigured,
  isAuthorizedRequest,
  isPasswordCorrect
} from "@/lib/auth";
import { getSiteContent, getStorageMode, isContentKey, writeContentFile } from "@/lib/content-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (!isAuthorizedRequest(request)) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  const content = await getSiteContent();

  return NextResponse.json({
    content,
    storageMode: getStorageMode()
  });
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { action?: string; password?: string };

  if (body.action === "logout") {
    const response = NextResponse.json({ ok: true });
    response.cookies.set({
      name: ADMIN_SESSION_COOKIE,
      value: "",
      expires: new Date(0),
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production"
    });

    return response;
  }

  if (body.action !== "authenticate") {
    return NextResponse.json({ error: "不支援的操作。" }, { status: 400 });
  }

  if (!isAdminPasswordConfigured()) {
    return NextResponse.json({ error: "尚未設定 ADMIN_PASSWORD。" }, { status: 500 });
  }

  if (!isPasswordCorrect(body.password)) {
    return NextResponse.json({ error: "密碼錯誤。" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: ADMIN_SESSION_COOKIE,
    value: getAdminSessionValue(),
    httpOnly: true,
    maxAge: 60 * 60 * 8,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production"
  });

  return response;
}

export async function PUT(request: NextRequest) {
  if (!isAuthorizedRequest(request)) {
    return NextResponse.json({ error: "未授權" }, { status: 401 });
  }

  const body = (await request.json()) as { key?: string; value?: unknown };

  if (!body.key || !isContentKey(body.key)) {
    return NextResponse.json({ error: "找不到指定的內容類型。" }, { status: 400 });
  }

  try {
    await writeContentFile(body.key, body.value as never);
    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "內容儲存失敗。";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

