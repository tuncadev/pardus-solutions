import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { JsonFileStore } from "./json-file-store";
import { getStudioDataDirectory } from "./storage-paths";
import { isStudioRole, type StudioRole, type StudioUserRecord } from "./types";

type UserCollection = { version: 1; users: StudioUserRecord[] };

export class StudioUserRepository {
  private readonly store: JsonFileStore<UserCollection>;

  constructor(dataDirectory = getStudioDataDirectory()) {
    this.store = new JsonFileStore(join(dataDirectory, "users.json"), { version: 1, users: [] });
  }

  async findByUsername(username: string) {
    const collection = await this.readWithBootstrap();
    const normalizedUsername = username.trim().toLocaleLowerCase("en-US");

    return collection.users.find(
      (user) => user.username.toLocaleLowerCase("en-US") === normalizedUsername,
    );
  }

  async findById(id: string) {
    return (await this.readWithBootstrap()).users.find((user) => user.id === id);
  }

  async create(username: string, role: StudioRole, passwordHash: string) {
    const collection = await this.readWithBootstrap();
    if (
      collection.users.some(
        (user) => user.username.toLocaleLowerCase("en-US") === username.toLocaleLowerCase("en-US"),
      )
    ) {
      throw new Error("Studio username already exists");
    }

    const now = new Date().toISOString();
    const user: StudioUserRecord = {
      id: randomUUID(),
      username,
      role,
      passwordHash,
      active: true,
      createdAt: now,
      updatedAt: now,
    };
    collection.users.push(user);
    await this.store.write(collection);

    return user;
  }

  async updatePassword(id: string, passwordHash: string) {
    const collection = await this.readWithBootstrap();
    const user = collection.users.find((candidate) => candidate.id === id);

    if (!user) return undefined;

    user.passwordHash = passwordHash;
    user.updatedAt = new Date().toISOString();
    await this.store.write(collection);

    return user;
  }

  private async readWithBootstrap(): Promise<UserCollection> {
    const collection = await this.store.read();
    if (collection.users.length > 0) return collection;

    const username = process.env.STUDIO_BOOTSTRAP_USERNAME?.trim();
    const passwordHash = process.env.STUDIO_BOOTSTRAP_PASSWORD_HASH?.trim();
    const requestedRole = process.env.STUDIO_BOOTSTRAP_ROLE?.trim() || "sudo";

    if (!username || !passwordHash || !isStudioRole(requestedRole)) return collection;

    const now = new Date().toISOString();
    const role: StudioRole = requestedRole;
    const bootstrapped = {
      version: 1 as const,
      users: [
        {
          id: randomUUID(),
          username,
          role,
          passwordHash,
          active: true,
          createdAt: now,
          updatedAt: now,
        },
      ],
    };

    await this.store.write(bootstrapped);
    return bootstrapped;
  }
}
