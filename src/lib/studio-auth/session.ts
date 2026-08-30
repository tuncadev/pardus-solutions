import { cookies } from "next/headers";
import { StudioAuthService } from "./service";
import { studioSessionDurationSeconds } from "./session-repository";
import type { StudioPermission } from "./types";

const studioSessionCookie = "pardus_studio_session";

export async function getStudioSessionToken() {
  return (await cookies()).get(studioSessionCookie)?.value;
}

export async function setStudioSessionCookie(token: string, expiresAt: Date) {
  (await cookies()).set(studioSessionCookie, token, {
    httpOnly: true,
    secure: process.env.STUDIO_COOKIE_SECURE !== "false",
    sameSite: "lax",
    path: "/studio",
    expires: expiresAt,
    maxAge: studioSessionDurationSeconds,
    priority: "high",
  });
}

export async function clearStudioSessionCookie() {
  (await cookies()).delete(studioSessionCookie);
}

export async function getCurrentStudioUser() {
  return new StudioAuthService().getUserForToken(await getStudioSessionToken());
}

export async function getAuthorizedStudioUser(permission: StudioPermission) {
  return new StudioAuthService().userCan(await getStudioSessionToken(), permission);
}
