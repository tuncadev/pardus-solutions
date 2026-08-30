"use server";

import { redirect } from "next/navigation";
import { studioContent } from "@/content/studio";
import { StudioAuthService } from "@/lib/studio-auth/service";
import {
  clearStudioSessionCookie,
  getStudioSessionToken,
  setStudioSessionCookie,
} from "@/lib/studio-auth/session";
import type { StudioFormState } from "./action-state";

function readField(formData: FormData, name: string, maximumLength = 256) {
  const value = formData.get(name);
  return typeof value === "string" ? value.slice(0, maximumLength) : "";
}

export async function loginAction(
  _previousState: StudioFormState,
  formData: FormData,
): Promise<StudioFormState> {
  const username = readField(formData, "username", 80).trim();
  const password = readField(formData, "password");

  if (!username || !password) {
    return { status: "error", message: studioContent.login.invalid };
  }

  const result = await new StudioAuthService().authenticate(username, password);
  if (!result.ok) {
    return {
      status: "error",
      message:
        result.reason === "throttled" ? studioContent.login.throttled : studioContent.login.invalid,
    };
  }

  await setStudioSessionCookie(result.token, result.expiresAt);
  redirect("/studio");
}

export async function logoutAction() {
  const token = await getStudioSessionToken();
  await new StudioAuthService().logout(token);
  await clearStudioSessionCookie();
  redirect("/studio/login");
}

export async function changePasswordAction(
  _previousState: StudioFormState,
  formData: FormData,
): Promise<StudioFormState> {
  const currentPassword = readField(formData, "currentPassword");
  const newPassword = readField(formData, "newPassword");
  const confirmPassword = readField(formData, "confirmPassword");

  if (newPassword.length < 8) {
    return { status: "error", message: studioContent.account.weak };
  }
  if (newPassword !== confirmPassword) {
    return { status: "error", message: studioContent.account.mismatch };
  }

  const result = await new StudioAuthService().changePassword(
    await getStudioSessionToken(),
    currentPassword,
    newPassword,
  );

  if (!result.ok) {
    return {
      status: "error",
      message:
        result.reason === "invalid_current"
          ? studioContent.account.invalidCurrent
          : studioContent.account.unauthorized,
    };
  }

  await setStudioSessionCookie(result.token, result.expiresAt);
  return { status: "success", message: studioContent.account.success };
}
