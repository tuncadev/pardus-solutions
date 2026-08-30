export type JsonValue = string | number | boolean | null | JsonObject | JsonValue[];
export type JsonObject = { [key: string]: JsonValue };

export type StudioContentField = {
  key: string;
  path: string[];
  label: string;
  group: string;
  value: string;
  multiline: boolean;
};

function humanize(value: string) {
  if (/^\d+$/.test(value)) return `Item ${Number(value) + 1}`;

  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[-_]+/g, " ")
    .replace(/^./, (character) => character.toUpperCase());
}

function fieldKey(path: string[]) {
  return `field:${Buffer.from(JSON.stringify(path)).toString("base64url")}`;
}

function isMultiline(path: string[], value: string) {
  const key = path.at(-1)?.toLocaleLowerCase("en-US") ?? "";
  return (
    value.length > 90 ||
    value.includes("\n") ||
    ["description", "summary", "value", "remembernote"].some((name) => key.includes(name))
  );
}

export function flattenEditableFields(value: JsonValue, path: string[] = []): StudioContentField[] {
  if (typeof value === "string") {
    return [
      {
        key: fieldKey(path),
        path,
        label: humanize(path.at(-1) ?? "Value"),
        group: path.length === 1 ? "General" : humanize(path[0] ?? "General"),
        value,
        multiline: isMultiline(path, value),
      },
    ];
  }

  if (Array.isArray(value)) {
    return value.flatMap((item, index) => flattenEditableFields(item, [...path, String(index)]));
  }

  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) =>
      flattenEditableFields(child, [...path, key]),
    );
  }

  return [];
}

export function setJsonStringAtPath(root: JsonObject, path: string[], value: string) {
  let target: JsonObject | JsonValue[] = root;

  for (const [index, segment] of path.entries()) {
    const isLast = index === path.length - 1;
    if (isLast) {
      if (Array.isArray(target)) target[Number(segment)] = value;
      else target[segment] = value;
      return;
    }

    const child = Array.isArray(target) ? target[Number(segment)] : target[segment];
    if (!child || (typeof child !== "object" && !Array.isArray(child))) {
      throw new Error("Invalid editable content path");
    }
    target = child as JsonObject | JsonValue[];
  }
}

export function placeholdersFor(value: string) {
  return [...value.matchAll(/\{([A-Za-z][A-Za-z0-9_]*)\}/g)]
    .map((match) => match[1])
    .sort()
    .join("|");
}
