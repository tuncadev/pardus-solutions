import { mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, test } from "vitest";
import { placeholdersFor } from "./fields";
import { StudioContentError, StudioContentRepository } from "./repository";

const temporaryDirectories: string[] = [];

async function createContentFixture(validate: () => Promise<void> = async () => undefined) {
  const directory = await mkdtemp(join(tmpdir(), "pardus-studio-content-"));
  temporaryDirectories.push(directory);
  const contentDirectory = join(directory, "content");
  const dataDirectory = join(directory, "data");
  const filePath = join(contentDirectory, "components", "homepage-hero.json");
  const locale = {
    title: "Hello {name}",
    details: {
      description:
        "A deliberately longer description used to verify that nested text becomes an editable multiline field.",
    },
  };
  const record = {
    id: "homepage-hero",
    data: { retained: true },
    locales: { en: locale, uk: locale, tr: locale, "uk-ru": locale },
  };

  await mkdir(join(contentDirectory, "components"), { recursive: true });
  await writeFile(filePath, `${JSON.stringify(record, null, 2)}\n`);

  return {
    dataDirectory,
    filePath,
    repository: new StudioContentRepository({ contentDirectory, dataDirectory, validate }),
  };
}

afterEach(async () => {
  await Promise.all(
    temporaryDirectories
      .splice(0)
      .map((directory) => rm(directory, { recursive: true, force: true })),
  );
});

describe("studio content editing", () => {
  test("flattens translated strings while preserving paths and placeholders", async () => {
    const { repository } = await createContentFixture();
    const editor = await repository.getEditor("homepage-hero", "en");

    expect(editor.fields).toHaveLength(2);
    expect(editor.fields[0]).toMatchObject({
      path: ["title"],
      label: "Title",
      group: "General",
      multiline: false,
    });
    expect(editor.fields[1]).toMatchObject({
      path: ["details", "description"],
      label: "Description",
      group: "Details",
      multiline: true,
    });
    expect(placeholdersFor("Welcome {name}; account {accountId}")).toBe(
      placeholdersFor("{accountId} belongs to {name}"),
    );
  });

  test("saves one locale atomically, retains structural data, and creates a backup", async () => {
    const { dataDirectory, filePath, repository } = await createContentFixture();
    const editor = await repository.getEditor("homepage-hero", "en");
    const values = new Map(editor.fields.map((field) => [field.key, field.value]));
    values.set(editor.fields[0]!.key, "Welcome {name}");

    const result = await repository.saveLocale("homepage-hero", "en", editor.revision, values);
    const saved = JSON.parse(await readFile(filePath, "utf8"));
    const backups = await readdir(join(dataDirectory, "content-backups", "homepage-hero"));

    expect(result.revision).not.toBe(editor.revision);
    expect(saved.data).toEqual({ retained: true });
    expect(saved.locales.en.title).toBe("Welcome {name}");
    expect(saved.locales.uk.title).toBe("Hello {name}");
    expect(backups).toHaveLength(1);
    expect((await stat(filePath)).mode & 0o777).toBe(0o644);
  });

  test("rejects stale revisions and rolls back a file when validation fails", async () => {
    const fixture = await createContentFixture(async () => {
      throw new Error("Validation failed");
    });
    const editor = await fixture.repository.getEditor("homepage-hero", "en");
    const values = new Map(editor.fields.map((field) => [field.key, field.value]));
    values.set(editor.fields[0]!.key, "Changed {name}");
    const original = await readFile(fixture.filePath, "utf8");

    await expect(
      fixture.repository.saveLocale("homepage-hero", "en", "stale", values),
    ).rejects.toMatchObject({ code: "conflict" } satisfies Partial<StudioContentError>);
    await expect(
      fixture.repository.saveLocale("homepage-hero", "en", editor.revision, values),
    ).rejects.toMatchObject({ code: "validation_failed" } satisfies Partial<StudioContentError>);
    expect(await readFile(fixture.filePath, "utf8")).toBe(original);
  });
});
