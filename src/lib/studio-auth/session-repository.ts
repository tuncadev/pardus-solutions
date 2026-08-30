import { createHash, randomBytes, randomUUID } from "node:crypto";
import { join } from "node:path";
import { JsonFileStore } from "./json-file-store";
import { getStudioDataDirectory } from "./storage-paths";
import type { StudioSessionRecord } from "./types";

type SessionCollection = { version: 1; sessions: StudioSessionRecord[] };

export const studioSessionDurationSeconds = 60 * 60 * 12;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("base64url");
}

export class StudioSessionRepository {
  private readonly store: JsonFileStore<SessionCollection>;

  constructor(dataDirectory = getStudioDataDirectory()) {
    this.store = new JsonFileStore(join(dataDirectory, "sessions.json"), {
      version: 1,
      sessions: [],
    });
  }

  async create(userId: string) {
    const token = randomBytes(32).toString("base64url");
    const now = new Date();
    const expiresAt = new Date(now.getTime() + studioSessionDurationSeconds * 1000);
    const collection = await this.store.read();
    const activeSessions = collection.sessions.filter(
      (session) => Date.parse(session.expiresAt) > now.getTime(),
    );

    activeSessions.push({
      id: randomUUID(),
      userId,
      tokenHash: hashToken(token),
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
    });
    await this.store.write({ version: 1, sessions: activeSessions });

    return { token, expiresAt };
  }

  async findByToken(token: string) {
    if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return undefined;

    const collection = await this.store.read();
    const tokenHash = hashToken(token);
    const session = collection.sessions.find((candidate) => candidate.tokenHash === tokenHash);

    return session && Date.parse(session.expiresAt) > Date.now() ? session : undefined;
  }

  async deleteByToken(token: string) {
    const collection = await this.store.read();
    const tokenHash = hashToken(token);
    const sessions = collection.sessions.filter((session) => session.tokenHash !== tokenHash);

    if (sessions.length !== collection.sessions.length) {
      await this.store.write({ version: 1, sessions });
    }
  }

  async deleteForUser(userId: string) {
    const collection = await this.store.read();
    const sessions = collection.sessions.filter((session) => session.userId !== userId);

    if (sessions.length !== collection.sessions.length) {
      await this.store.write({ version: 1, sessions });
    }
  }
}
