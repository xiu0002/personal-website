import crypto from "node:crypto";

import type { NextRequest } from "next/server";

export const ADMIN_SESSION_COOKIE = "portfolio-admin-session";

function getAdminPassword() {
  return process.env.ADMIN_PASSWORD?.trim();
}

function getSessionSignature() {
  const password = getAdminPassword();

  if (!password) {
    return "";
  }

  return crypto.createHash("sha256").update(`portfolio-admin:${password}`).digest("hex");
}

export function isAdminPasswordConfigured() {
  return Boolean(getAdminPassword());
}

export function isPasswordCorrect(password?: string | null) {
  return Boolean(password) && password === getAdminPassword();
}

export function getAdminSessionValue() {
  return getSessionSignature();
}

export function isAuthorizedRequest(request: NextRequest) {
  const passwordFromHeader = request.headers.get("x-admin-password");
  const sessionCookie = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const sessionSignature = getSessionSignature();

  if (!sessionSignature) {
    return false;
  }

  return passwordFromHeader === getAdminPassword() || sessionCookie === sessionSignature;
}

