import { roleCan } from "./authorization";
import { StudioLoginThrottle } from "./login-throttle";
import { consumePasswordVerificationTime, hashPassword, verifyPassword } from "./password";
import { StudioSessionRepository } from "./session-repository";
import type { StudioPermission, StudioUser } from "./types";
import { StudioUserRepository } from "./user-repository";

function toSafeUser(
  user: Awaited<ReturnType<StudioUserRepository["findById"]>>,
): StudioUser | null {
  return user ? { id: user.id, username: user.username, role: user.role } : null;
}

export class StudioAuthService {
  constructor(
    private readonly users = new StudioUserRepository(),
    private readonly sessions = new StudioSessionRepository(),
    private readonly throttle = new StudioLoginThrottle(),
  ) {}

  async authenticate(username: string, password: string) {
    const throttleKey = username.trim().toLocaleLowerCase("en-US");
    if (await this.throttle.isLocked(throttleKey)) {
      return { ok: false as const, reason: "throttled" as const };
    }

    const user = await this.users.findByUsername(username);
    if (!user?.active) {
      await consumePasswordVerificationTime(password);
      await this.throttle.recordFailure(throttleKey);
      return { ok: false as const, reason: "invalid" as const };
    }

    if (!(await verifyPassword(password, user.passwordHash))) {
      await this.throttle.recordFailure(throttleKey);
      return { ok: false as const, reason: "invalid" as const };
    }

    await this.throttle.clear(throttleKey);
    const session = await this.sessions.create(user.id);

    return { ok: true as const, user: toSafeUser(user)!, ...session };
  }

  async getUserForToken(token: string | undefined) {
    if (!token) return null;

    const session = await this.sessions.findByToken(token);
    if (!session) return null;

    const user = await this.users.findById(session.userId);
    return user?.active ? toSafeUser(user) : null;
  }

  async userCan(token: string | undefined, permission: StudioPermission) {
    const user = await this.getUserForToken(token);
    return user && roleCan(user.role, permission) ? user : null;
  }

  async logout(token: string | undefined) {
    if (token) await this.sessions.deleteByToken(token);
  }

  async changePassword(token: string | undefined, currentPassword: string, newPassword: string) {
    const user = await this.userCan(token, "manage_settings");
    if (!user) return { ok: false as const, reason: "unauthorized" as const };

    const record = await this.users.findById(user.id);
    if (!record || !(await verifyPassword(currentPassword, record.passwordHash))) {
      return { ok: false as const, reason: "invalid_current" as const };
    }

    const passwordHash = await hashPassword(newPassword);
    await this.users.updatePassword(user.id, passwordHash);
    await this.sessions.deleteForUser(user.id);
    const session = await this.sessions.create(user.id);

    return { ok: true as const, ...session };
  }
}
