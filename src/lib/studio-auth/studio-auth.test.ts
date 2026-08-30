import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, test } from "vitest";
import { roleCan } from "./authorization";
import { StudioLoginThrottle } from "./login-throttle";
import { hashPassword, verifyPassword } from "./password";
import { StudioAuthService } from "./service";
import { StudioSessionRepository } from "./session-repository";
import { StudioUserRepository } from "./user-repository";

const temporaryDirectories: string[] = [];

async function createAuthFixture() {
  const directory = await mkdtemp(join(tmpdir(), "pardus-studio-auth-"));
  temporaryDirectories.push(directory);
  const users = new StudioUserRepository(directory);
  const sessions = new StudioSessionRepository(directory);
  const throttle = new StudioLoginThrottle(directory);
  await users.create("studio-test", "sudo", await hashPassword("Initial-test-password-42"));

  return { service: new StudioAuthService(users, sessions, throttle) };
}

afterEach(async () => {
  await Promise.all(
    temporaryDirectories
      .splice(0)
      .map((directory) => rm(directory, { recursive: true, force: true })),
  );
});

describe("studio authentication", () => {
  test("hashes and verifies passwords without retaining plaintext", async () => {
    const password = "A-valid-test-password-42";
    const encodedHash = await hashPassword(password);

    expect(encodedHash).not.toContain(password);
    expect(await verifyPassword(password, encodedHash)).toBe(true);
    expect(await verifyPassword("not-the-password", encodedHash)).toBe(false);
  });

  test("enforces the role permission matrix", () => {
    expect(roleCan("sudo", "manage_users")).toBe(true);
    expect(roleCan("editor", "manage_content")).toBe(true);
    expect(roleCan("editor", "manage_users")).toBe(false);
    expect(roleCan("viewer", "access_studio")).toBe(true);
    expect(roleCan("viewer", "manage_content")).toBe(false);
  });

  test("creates opaque sessions and rotates them after a password change", async () => {
    const { service } = await createAuthFixture();
    const invalid = await service.authenticate("studio-test", "wrong-password");
    expect(invalid).toMatchObject({ ok: false, reason: "invalid" });

    const login = await service.authenticate("studio-test", "Initial-test-password-42");
    expect(login.ok).toBe(true);
    if (!login.ok) throw new Error("Expected authentication to succeed");
    expect(login.token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(await service.userCan(login.token, "manage_users")).toMatchObject({ role: "sudo" });

    const changed = await service.changePassword(
      login.token,
      "Initial-test-password-42",
      "Updated-test-password-84",
    );
    expect(changed.ok).toBe(true);
    if (!changed.ok) throw new Error("Expected password change to succeed");
    expect(await service.getUserForToken(login.token)).toBeNull();
    expect(await service.getUserForToken(changed.token)).toMatchObject({ username: "studio-test" });

    expect((await service.authenticate("studio-test", "Initial-test-password-42")).ok).toBe(false);
    expect((await service.authenticate("studio-test", "Updated-test-password-84")).ok).toBe(true);
  });
});
