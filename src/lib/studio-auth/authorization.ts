import type { StudioPermission, StudioRole } from "./types";

const rolePermissions: Record<StudioRole, ReadonlySet<StudioPermission>> = {
  sudo: new Set(["access_studio", "manage_content", "manage_users", "manage_settings"]),
  editor: new Set(["access_studio", "manage_content"]),
  viewer: new Set(["access_studio"]),
};

export function roleCan(role: StudioRole, permission: StudioPermission) {
  return rolePermissions[role].has(permission);
}
