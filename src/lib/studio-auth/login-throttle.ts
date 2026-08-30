import { join } from "node:path";
import { JsonFileStore } from "./json-file-store";
import { getStudioDataDirectory } from "./storage-paths";

type Attempt = {
  key: string;
  failures: number;
  windowStartedAt: string;
  lockedUntil?: string;
};

type AttemptCollection = { version: 1; attempts: Attempt[] };

const attemptWindowMs = 15 * 60 * 1000;
const lockDurationMs = 15 * 60 * 1000;
const maximumFailures = 5;

export class StudioLoginThrottle {
  private readonly store: JsonFileStore<AttemptCollection>;

  constructor(dataDirectory = getStudioDataDirectory()) {
    this.store = new JsonFileStore(join(dataDirectory, "login-attempts.json"), {
      version: 1,
      attempts: [],
    });
  }

  async isLocked(key: string) {
    const attempt = (await this.store.read()).attempts.find((item) => item.key === key);
    return Boolean(attempt?.lockedUntil && Date.parse(attempt.lockedUntil) > Date.now());
  }

  async recordFailure(key: string) {
    const now = Date.now();
    const collection = await this.store.read();
    let attempt = collection.attempts.find((item) => item.key === key);

    if (!attempt || now - Date.parse(attempt.windowStartedAt) > attemptWindowMs) {
      attempt = { key, failures: 0, windowStartedAt: new Date(now).toISOString() };
      collection.attempts = collection.attempts.filter((item) => item.key !== key);
      collection.attempts.push(attempt);
    }

    attempt.failures += 1;
    if (attempt.failures >= maximumFailures) {
      attempt.lockedUntil = new Date(now + lockDurationMs).toISOString();
    }

    await this.store.write(collection);
  }

  async clear(key: string) {
    const collection = await this.store.read();
    const attempts = collection.attempts.filter((attempt) => attempt.key !== key);
    if (attempts.length !== collection.attempts.length) {
      await this.store.write({ version: 1, attempts });
    }
  }
}
