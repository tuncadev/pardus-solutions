import { execFile } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import { format } from "prettier";
import type { AppLocale } from "@/i18n/routing";
import { getStudioDataDirectory } from "@/lib/studio-auth/storage-paths";
import {
  flattenEditableFields,
  placeholdersFor,
  setJsonStringAtPath,
  type JsonObject,
} from "./fields";
import { getStudioContentResource, studioContentResources } from "./resources";

const execFileAsync = promisify(execFile);
const supportedLocales: AppLocale[] = ["en", "uk", "tr", "uk-ru"];

type LocalizedJsonRecord = {
  id: string;
  locales: Record<AppLocale, JsonObject>;
  [key: string]: unknown;
};

export class StudioContentError extends Error {
  constructor(
    message: string,
    readonly code: "not_found" | "conflict" | "invalid" | "validation_failed",
  ) {
    super(message);
  }
}

function revisionFor(source: string) {
  return createHash("sha256").update(source).digest("base64url");
}

async function atomicWrite(filePath: string, source: string) {
  const temporaryPath = `${filePath}.${randomUUID()}.tmp`;
  await writeFile(temporaryPath, source, { mode: 0o644 });
  await rename(temporaryPath, filePath);
}

export class StudioContentRepository {
  private readonly contentDirectory: string;
  private readonly dataDirectory: string;
  private readonly validate: () => Promise<void>;

  constructor(options?: {
    contentDirectory?: string;
    dataDirectory?: string;
    validate?: () => Promise<void>;
  }) {
    this.contentDirectory = options?.contentDirectory ?? resolve(process.cwd(), "src", "content");
    this.dataDirectory = options?.dataDirectory ?? getStudioDataDirectory();
    this.validate =
      options?.validate ??
      (async () => {
        await execFileAsync(process.execPath, ["scripts/validate-translations.mjs"], {
          cwd: process.cwd(),
          timeout: 30_000,
        });
      });
  }

  async read(resourceId: string) {
    const resource = getStudioContentResource(resourceId);
    if (!resource) throw new StudioContentError("Content resource not found", "not_found");

    const filePath = resolve(this.contentDirectory, resource.relativePath);
    const source = await readFile(filePath, "utf8");
    const record = JSON.parse(source) as LocalizedJsonRecord;

    for (const locale of supportedLocales) {
      if (!record.locales?.[locale]) {
        throw new StudioContentError(`Missing ${locale} content`, "invalid");
      }
    }

    return { resource, filePath, source, revision: revisionFor(source), record };
  }

  async getEditor(resourceId: string, locale: AppLocale) {
    const resource = await this.read(resourceId);
    return {
      resource: resource.resource,
      revision: resource.revision,
      locale,
      fields: flattenEditableFields(resource.record.locales[locale]),
    };
  }

  async getSummaries() {
    return Promise.all(
      studioContentResources.map(async (resource) => {
        const editor = await this.getEditor(resource.id, "en");
        return { ...resource, fieldCount: editor.fields.length };
      }),
    );
  }

  async saveLocale(
    resourceId: string,
    locale: AppLocale,
    expectedRevision: string,
    values: ReadonlyMap<string, string>,
  ) {
    const current = await this.read(resourceId);
    if (current.revision !== expectedRevision) {
      throw new StudioContentError("This content changed after the editor was opened.", "conflict");
    }

    const localizedContent = structuredClone(current.record.locales[locale]);
    const fields = flattenEditableFields(localizedContent);

    for (const field of fields) {
      const nextValue = values.get(field.key);
      if (nextValue === undefined) {
        throw new StudioContentError(`Missing field: ${field.label}`, "invalid");
      }
      if (!nextValue.trim() || nextValue.length > 12_000) {
        throw new StudioContentError(`${field.label} must contain 1–12,000 characters.`, "invalid");
      }
      if (placeholdersFor(nextValue) !== placeholdersFor(field.value)) {
        throw new StudioContentError(
          `${field.label} must preserve its {variable} placeholders.`,
          "invalid",
        );
      }
      setJsonStringAtPath(localizedContent, field.path, nextValue);
    }

    const nextRecord = structuredClone(current.record);
    nextRecord.locales[locale] = localizedContent;
    const nextSource = await format(JSON.stringify(nextRecord), {
      parser: "json",
      printWidth: 100,
    });
    const backupDirectory = join(this.dataDirectory, "content-backups", resourceId);
    const backupPath = join(
      backupDirectory,
      `${new Date().toISOString().replaceAll(":", "-")}-${current.revision.slice(0, 10)}.json`,
    );

    await mkdir(backupDirectory, { recursive: true, mode: 0o700 });
    await writeFile(backupPath, current.source, { mode: 0o600 });
    await atomicWrite(current.filePath, nextSource);

    try {
      await this.validate();
    } catch {
      await atomicWrite(current.filePath, current.source);
      throw new StudioContentError(
        "Project validation rejected this update; the original file was restored.",
        "validation_failed",
      );
    }

    return { revision: revisionFor(nextSource), fieldCount: fields.length };
  }
}
