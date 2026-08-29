import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const messagesDirectory = resolve(projectRoot, "messages");
const locales = ["en", "uk", "tr", "uk-ru"];

function flattenMessages(value, prefix = "", result = new Map()) {
  for (const [key, child] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;

    if (typeof child === "string") {
      result.set(path, child);
      continue;
    }

    if (!child || typeof child !== "object" || Array.isArray(child)) {
      throw new Error(`${path} must be a message string or a nested message object.`);
    }

    flattenMessages(child, path, result);
  }

  return result;
}

function variablesFor(message) {
  return [...message.matchAll(/\{([A-Za-z][A-Za-z0-9_]*)/g)].map((match) => match[1]).sort();
}

const catalogs = new Map();

for (const locale of locales) {
  const path = resolve(messagesDirectory, `${locale}.json`);
  const contents = await readFile(path, "utf8");
  catalogs.set(locale, flattenMessages(JSON.parse(contents)));
}

const reference = catalogs.get("en");
const referenceKeys = [...reference.keys()].sort();
const errors = [];

for (const [locale, messages] of catalogs) {
  const keys = [...messages.keys()].sort();
  const missing = referenceKeys.filter((key) => !messages.has(key));
  const extra = keys.filter((key) => !reference.has(key));

  if (missing.length) errors.push(`${locale}: missing ${missing.join(", ")}`);
  if (extra.length) errors.push(`${locale}: unexpected ${extra.join(", ")}`);

  for (const key of referenceKeys) {
    const message = messages.get(key);

    if (typeof message !== "string") continue;
    if (!message.trim()) errors.push(`${locale}: ${key} is empty`);

    const expectedVariables = variablesFor(reference.get(key));
    const actualVariables = variablesFor(message);

    if (expectedVariables.join("|") !== actualVariables.join("|")) {
      errors.push(
        `${locale}: ${key} variables differ (expected ${expectedVariables.join(", ") || "none"})`,
      );
    }
  }
}

if (errors.length) {
  console.error("Translation validation failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(
    `Validated ${locales.length} translation catalogs with ${referenceKeys.length} messages.`,
  );
}
