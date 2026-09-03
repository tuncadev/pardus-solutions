import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const projectRoot = path.resolve(import.meta.dirname, "..");
const casesRoot = path.join(projectRoot, "public", "cases");
const locales = ["en", "uk", "tr", "uk-ru"];
const categories = new Set(["web", "commerce", "ai"]);
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const imagePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:avif|jpe?g|png|webp)$/;

const fail = (message) => {
  throw new Error(`Case validation failed: ${message}`);
};

const requireObject = (value, location) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    fail(`${location} must be an object`);
  }
  return value;
};

const requireString = (value, location) => {
  if (typeof value !== "string" || !value.trim()) fail(`${location} must be a non-empty string`);
};

const folders = (await readdir(casesRoot, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
  .sort((left, right) => left.name.localeCompare(right.name));
const slugs = new Set();

for (const folder of folders) {
  if (!slugPattern.test(folder.name)) fail(`${folder.name} must be lowercase kebab-case`);

  const definitionPath = path.join(casesRoot, folder.name, "case.json");
  const definition = requireObject(
    JSON.parse(await readFile(definitionPath, "utf8")),
    `${folder.name}/case.json`,
  );

  requireString(definition.slug, `${folder.name}/case.json.slug`);
  if (definition.slug !== folder.name) fail(`${folder.name}/case.json.slug must match its folder`);
  if (slugs.has(definition.slug)) fail(`duplicate case slug: ${definition.slug}`);
  slugs.add(definition.slug);

  if (
    definition.order !== undefined &&
    (!Number.isInteger(definition.order) || definition.order <= 0)
  ) {
    fail(`${folder.name}/case.json.order must be a positive integer when provided`);
  }
  if (typeof definition.published !== "boolean") {
    fail(`${folder.name}/case.json.published must be boolean`);
  }

  if (
    !Array.isArray(definition.categoryIds) ||
    definition.categoryIds.length === 0 ||
    definition.categoryIds.some((id) => !categories.has(id))
  ) {
    fail(`${folder.name}/case.json.categoryIds must use web, commerce, or ai`);
  }

  const image = requireObject(definition.image, `${folder.name}/case.json.image`);
  requireString(image.file, `${folder.name}/case.json.image.file`);
  if (!imagePattern.test(image.file)) {
    fail(`${folder.name}/case.json.image.file must be a lowercase local image filename`);
  }
  if (!Number.isInteger(image.width) || image.width <= 0) {
    fail(`${folder.name}/case.json.image.width must be a positive integer`);
  }
  if (!Number.isInteger(image.height) || image.height <= 0) {
    fail(`${folder.name}/case.json.image.height must be a positive integer`);
  }
  if (!(await stat(path.join(casesRoot, folder.name, image.file)).catch(() => null))?.isFile()) {
    fail(`${folder.name}/${image.file} does not exist`);
  }

  if (
    !Array.isArray(definition.factOrder) ||
    definition.factOrder.length === 0 ||
    definition.factOrder.some((id) => typeof id !== "string" || !id.trim())
  ) {
    fail(`${folder.name}/case.json.factOrder must contain fact IDs`);
  }
  if (
    !Array.isArray(definition.nonTranslatableFacts) ||
    definition.nonTranslatableFacts.some((id) => !definition.factOrder.includes(id))
  ) {
    fail(`${folder.name}/case.json.nonTranslatableFacts must reference factOrder IDs`);
  }

  const localizedRecords = requireObject(definition.locales, `${folder.name}/case.json.locales`);
  const localeKeys = Object.keys(localizedRecords).sort();
  if (localeKeys.join("|") !== [...locales].sort().join("|")) {
    fail(`${folder.name}/case.json.locales must contain exactly ${locales.join(", ")}`);
  }

  for (const locale of locales) {
    const content = requireObject(localizedRecords[locale], `${folder.name}.locales.${locale}`);
    for (const field of ["tag", "title", "summary", "imageAlt"]) {
      requireString(content[field], `${folder.name}.locales.${locale}.${field}`);
    }
    const facts = requireObject(content.facts, `${folder.name}.locales.${locale}.facts`);
    const factIds = Object.keys(facts).sort();
    if (factIds.join("|") !== [...definition.factOrder].sort().join("|")) {
      fail(`${folder.name}.locales.${locale}.facts must exactly match factOrder`);
    }
    for (const factId of definition.factOrder) {
      const fact = requireObject(facts[factId], `${folder.name}.locales.${locale}.facts.${factId}`);
      requireString(fact.label, `${folder.name}.locales.${locale}.facts.${factId}.label`);
      requireString(fact.value, `${folder.name}.locales.${locale}.facts.${factId}.value`);
    }
  }
}

console.log(`Validated ${folders.length} dynamic case folder(s).`);
