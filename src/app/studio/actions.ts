"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { studioContent } from "@/content/studio";
import type { AppLocale } from "@/i18n/routing";
import { StudioAuthService } from "@/lib/studio-auth/service";
import {
  clearStudioSessionCookie,
  getStudioSessionToken,
  setStudioSessionCookie,
} from "@/lib/studio-auth/session";
import { StudioContentError, StudioContentRepository } from "@/lib/studio-content/repository";
import { getStudioContentResource } from "@/lib/studio-content/resources";
import type { StudioContentSaveState, StudioFormState } from "./action-state";

const editableLocales: AppLocale[] = ["en", "uk", "tr", "uk-ru"];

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

export async function saveStudioContentAction(
  _previousState: StudioContentSaveState,
  formData: FormData,
): Promise<StudioContentSaveState> {
  const token = await getStudioSessionToken();
  const user = await new StudioAuthService().userCan(token, "manage_content");
  if (!user) return { status: "error", message: studioContent.editor.unauthorized };

  const resourceId = readField(formData, "resourceId", 100);
  const localeValue = readField(formData, "locale", 10);
  const revision = readField(formData, "revision", 100);
  const locale = editableLocales.find((candidate) => candidate === localeValue);
  const resource = getStudioContentResource(resourceId);

  if (!resource || !locale || !revision) {
    return { status: "error", message: studioContent.editor.invalid };
  }

  const values = new Map<string, string>();
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("field:") && typeof value === "string") values.set(key, value);
  }

  try {
    const result = await new StudioContentRepository().saveLocale(
      resourceId,
      locale,
      revision,
      values,
    );

    revalidatePath(`/studio/content/${resourceId}`);
    revalidatePath("/studio/content");
    revalidatePath(resource.previewPath.replace(/^\/en(?=\/|$)/, `/${locale}`));

    return {
      status: "success",
      message: studioContent.editor.saved,
      savedAt: new Date().toISOString(),
      revision: result.revision,
    };
  } catch (error) {
    if (!(error instanceof StudioContentError)) {
      return { status: "error", message: studioContent.editor.invalid };
    }

    const messages = {
      not_found: studioContent.editor.invalid,
      invalid: error.message,
      conflict: studioContent.editor.conflict,
      validation_failed: studioContent.editor.validationFailed,
    };
    return { status: "error", message: messages[error.code] };
  }
}
