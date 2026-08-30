import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const projectRoot = path.resolve(import.meta.dirname, "..");
const contentRoot = path.join(projectRoot, "src/content");
const publicRoot = path.join(projectRoot, "public");
const locales = ["en", "uk", "tr", "uk-ru"];
const contentGroups = ["pages", "components"];
const errors = [];

function variablesFor(message) {
  return [...message.matchAll(/\{([A-Za-z][A-Za-z0-9_]*)\}/g)].map((match) => match[1]).sort();
}

function describeType(value) {
  if (Array.isArray(value)) return "array";
  if (value === null) return "null";
  return typeof value;
}

function compareLocalizedShape(reference, candidate, location, locale) {
  const referenceType = describeType(reference);
  const candidateType = describeType(candidate);

  if (referenceType !== candidateType) {
    errors.push(`${location}.${locale} must be ${referenceType}, received ${candidateType}`);
    return;
  }

  if (referenceType === "string") {
    if (!candidate.trim()) errors.push(`${location}.${locale} must not be empty`);

    const expectedVariables = variablesFor(reference);
    const actualVariables = variablesFor(candidate);
    if (expectedVariables.join("|") !== actualVariables.join("|")) {
      errors.push(
        `${location}.${locale} variables differ (expected ${expectedVariables.join(", ") || "none"})`,
      );
    }
    return;
  }

  if (referenceType === "array") {
    if (reference.length !== candidate.length) {
      errors.push(`${location}.${locale} must contain ${reference.length} item(s)`);
      return;
    }
    reference.forEach((value, index) =>
      compareLocalizedShape(value, candidate[index], `${location}[${index}]`, locale),
    );
    return;
  }

  if (referenceType !== "object") return;

  const referenceKeys = Object.keys(reference).sort();
  const candidateKeys = Object.keys(candidate).sort();
  const missing = referenceKeys.filter((key) => !Object.hasOwn(candidate, key));
  const extra = candidateKeys.filter((key) => !Object.hasOwn(reference, key));

  if (missing.length) errors.push(`${location}.${locale} is missing: ${missing.join(", ")}`);
  if (extra.length) errors.push(`${location}.${locale} has unexpected keys: ${extra.join(", ")}`);

  for (const key of referenceKeys) {
    if (!Object.hasOwn(candidate, key)) continue;
    compareLocalizedShape(reference[key], candidate[key], `${location}.${key}`, locale);
  }
}

function requireNonEmptyString(value, location) {
  if (typeof value !== "string" || !value.trim())
    errors.push(`${location} must be a non-empty string`);
}

async function readContentGroup(group) {
  const directory = path.join(contentRoot, group);
  const fileNames = (await readdir(directory))
    .filter((fileName) => fileName.endsWith(".json"))
    .sort();

  return Promise.all(
    fileNames.map(async (fileName) => {
      const source = JSON.parse(await readFile(path.join(directory, fileName), "utf8"));
      return { group, fileName, source, location: `${group}/${fileName}` };
    }),
  );
}

const records = (await Promise.all(contentGroups.map(readContentGroup))).flat();
const pageRecords = records.filter(({ group }) => group === "pages");
const componentRecords = records.filter(({ group }) => group === "components");
const pageIds = new Set();
const pageRoutes = new Set();
let localizedFieldCount = 0;

for (const { group, fileName, source, location } of records) {
  if (!source || typeof source !== "object" || Array.isArray(source)) {
    errors.push(`${location} must contain an object`);
    continue;
  }

  const expectedId = fileName.slice(0, -".json".length);
  requireNonEmptyString(source.id, `${location}.id`);
  if (source.id !== expectedId)
    errors.push(`${location}.id must match its filename (${expectedId})`);

  if (!source.locales || typeof source.locales !== "object" || Array.isArray(source.locales)) {
    errors.push(`${location}.locales must be an object`);
    continue;
  }

  const localeKeys = Object.keys(source.locales).sort();
  const missingLocales = locales.filter((locale) => !Object.hasOwn(source.locales, locale));
  const extraLocales = localeKeys.filter((locale) => !locales.includes(locale));
  if (missingLocales.length)
    errors.push(`${location} is missing locales: ${missingLocales.join(", ")}`);
  if (extraLocales.length)
    errors.push(`${location} has unsupported locales: ${extraLocales.join(", ")}`);

  const reference = source.locales.en;
  if (!reference || typeof reference !== "object" || Array.isArray(reference)) {
    errors.push(`${location}.locales.en must be an object`);
    continue;
  }

  for (const locale of locales) {
    if (!source.locales[locale]) continue;
    compareLocalizedShape(reference, source.locales[locale], location, locale);
  }

  const countStrings = (value) => {
    if (typeof value === "string") return 1;
    if (Array.isArray(value)) return value.reduce((total, child) => total + countStrings(child), 0);
    if (value && typeof value === "object") {
      return Object.values(value).reduce((total, child) => total + countStrings(child), 0);
    }
    return 0;
  };
  localizedFieldCount += countStrings(reference);

  if (group === "pages") {
    requireNonEmptyString(source.route, `${location}.route`);
    if (!source.route.startsWith("/")) errors.push(`${location}.route must start with /`);
    if (pageIds.has(source.id)) errors.push(`duplicate page id: ${source.id}`);
    if (pageRoutes.has(source.route)) errors.push(`duplicate page route: ${source.route}`);
    pageIds.add(source.id);
    pageRoutes.add(source.route);

    for (const locale of locales) {
      const localized = source.locales[locale];
      if (!localized) continue;
      for (const section of ["metadata", "content"]) {
        if (!localized[section] || typeof localized[section] !== "object") {
          errors.push(`${location}.locales.${locale}.${section} must be an object`);
        }
      }
    }
  }
}

const workspaceNavigation = componentRecords.find(
  ({ source }) => source.id === "workspace-navigation",
)?.source;
if (workspaceNavigation?.data) {
  const navigationItems = workspaceNavigation.data.items;

  if (!Array.isArray(navigationItems) || navigationItems.length === 0) {
    errors.push("workspace-navigation.data.items must be a non-empty array");
  } else {
    const navigationPageIds = new Set();

    for (const [index, item] of navigationItems.entries()) {
      requireNonEmptyString(item.pageId, `workspace-navigation.data.items[${index}].pageId`);
      requireNonEmptyString(item.icon, `workspace-navigation.data.items[${index}].icon`);
      if (!pageIds.has(item.pageId)) {
        errors.push(`workspace-navigation item ${index} references ${item.pageId}`);
      }
      if (navigationPageIds.has(item.pageId)) {
        errors.push(`workspace-navigation contains duplicate page ${item.pageId}`);
      }
      navigationPageIds.add(item.pageId);
    }

    for (const locale of locales) {
      const localizedLabelIds = Object.keys(workspaceNavigation.locales?.[locale]?.labels ?? {});
      const missingLabels = [...navigationPageIds].filter(
        (pageId) => !localizedLabelIds.includes(pageId),
      );
      const extraLabels = localizedLabelIds.filter((pageId) => !navigationPageIds.has(pageId));

      if (missingLabels.length || extraLabels.length) {
        errors.push(
          `workspace-navigation.${locale}.labels must exactly match data.items` +
            `${missingLabels.length ? `; missing ${missingLabels.join(", ")}` : ""}` +
            `${extraLabels.length ? `; extra ${extraLabels.join(", ")}` : ""}`,
        );
      }
    }
  }
}

const hero = componentRecords.find(({ source }) => source.id === "homepage-hero")?.source;
if (hero?.data) {
  for (const [index, item] of (hero.data.navigation ?? []).entries()) {
    if (!pageIds.has(item.pageId))
      errors.push(`homepage-hero navigation[${index}] references ${item.pageId}`);
  }
  for (const [key, action] of Object.entries(hero.data.actions ?? {})) {
    if (!pageIds.has(action.pageId))
      errors.push(`homepage-hero action ${key} references ${action.pageId}`);
  }
}

const caseStudies = componentRecords.find(
  ({ source }) => source.id === "homepage-case-studies",
)?.source;
if (caseStudies?.data) {
  const caseIds = new Set((caseStudies.data.cases ?? []).map(({ id }) => id));
  const categoryIds = new Set((caseStudies.data.categories ?? []).map(({ id }) => id));

  for (const category of caseStudies.data.categories ?? []) {
    for (const caseId of category.caseIds ?? []) {
      if (!caseIds.has(caseId))
        errors.push(`homepage-case-studies category ${category.id} references ${caseId}`);
    }
  }

  for (const caseStudy of caseStudies.data.cases ?? []) {
    const { src, width, height } = caseStudy.image ?? {};
    if (typeof src !== "string" || !src.startsWith("/projects/") || src.includes("..")) {
      errors.push(
        `homepage-case-studies case ${caseStudy.id} image must be local under /projects/`,
      );
    } else if (!(await stat(path.join(publicRoot, src.slice(1))).catch(() => null))?.isFile()) {
      errors.push(`homepage-case-studies case ${caseStudy.id} image does not exist: ${src}`);
    }
    if (!Number.isInteger(width) || width <= 0 || !Number.isInteger(height) || height <= 0) {
      errors.push(
        `homepage-case-studies case ${caseStudy.id} image dimensions must be positive integers`,
      );
    }
  }

  for (const locale of locales) {
    const localized = caseStudies.locales?.[locale];
    if (!localized) continue;
    const localizedCategoryIds = Object.keys(localized.categories ?? {});
    const localizedCaseIds = Object.keys(localized.cases ?? {});
    if (
      localizedCategoryIds.some((id) => !categoryIds.has(id)) ||
      localizedCategoryIds.length !== categoryIds.size
    ) {
      errors.push(`homepage-case-studies.${locale}.categories must match data.categories`);
    }
    if (
      localizedCaseIds.some((id) => !caseIds.has(id)) ||
      localizedCaseIds.length !== caseIds.size
    ) {
      errors.push(`homepage-case-studies.${locale}.cases must match data.cases`);
    }
  }
}

if (pageRecords.length !== 8)
  errors.push(`expected 8 page JSON files, found ${pageRecords.length}`);

if (errors.length) {
  console.error("Localized content validation failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(
    `Validated ${records.length} JSON content records across ${locales.length} locales (${localizedFieldCount} localized fields).`,
  );
}
