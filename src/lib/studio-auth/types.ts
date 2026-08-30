export const studioRoles = ["sudo", "editor", "viewer"] as const;

export type StudioRole = (typeof studioRoles)[number];

export const studioPermissions = [
  "access_studio",
  "manage_content",
  "manage_users",
  "manage_settings",
] as const;

export type StudioPermission = (typeof studioPermissions)[number];

export type StudioUserRecord = {
  id: string;
  username: string;
  role: StudioRole;
  passwordHash: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type StudioUser = Pick<StudioUserRecord, "id" | "username" | "role">;

export type StudioSessionRecord = {
  id: string;
  userId: string;
  tokenHash: string;
  createdAt: string;
  expiresAt: string;
};

export function isStudioRole(value: string): value is StudioRole {
  return studioRoles.some((role) => role === value);
}
