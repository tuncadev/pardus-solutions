import { readFile, stat } from "node:fs/promises";
import path from "node:path";

const projectRoot = path.resolve(import.meta.dirname, "..");
const contentPath = path.join(projectRoot, "src/content/projects/projects.json");
const publicRoot = path.join(projectRoot, "public");
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const fail = (message) => {
  throw new Error(`Project content validation failed: ${message}`);
};

const requiredString = (record, field, index) => {
  if (typeof record[field] !== "string" || record[field].trim() === "") {
    fail(`projects[${index}].${field} must be a non-empty string`);
  }
};

const raw = await readFile(contentPath, "utf8");
const projects = JSON.parse(raw);

if (!Array.isArray(projects)) fail("projects.json must contain an array");

const slugs = new Set();

for (const [index, project] of projects.entries()) {
  if (!project || typeof project !== "object" || Array.isArray(project)) {
    fail(`projects[${index}] must be an object`);
  }

  for (const field of ["slug", "title", "summary", "role"]) requiredString(project, field, index);
  if (!slugPattern.test(project.slug)) fail(`projects[${index}].slug must be lowercase kebab-case`);
  if (slugs.has(project.slug)) fail(`duplicate slug: ${project.slug}`);
  slugs.add(project.slug);

  if (!Number.isInteger(project.year) || project.year < 1900 || project.year > 2100) {
    fail(`projects[${index}].year must be a four-digit year`);
  }
  for (const field of ["technologies", "outcomes"]) {
    if (!Array.isArray(project[field]) || project[field].length === 0) {
      fail(`projects[${index}].${field} must be a non-empty array`);
    }
    if (project[field].some((value) => typeof value !== "string" || value.trim() === "")) {
      fail(`projects[${index}].${field} entries must be non-empty strings`);
    }
  }
  if (typeof project.featured !== "boolean") fail(`projects[${index}].featured must be boolean`);
  if (!project.cover || typeof project.cover !== "object")
    fail(`projects[${index}].cover is required`);
  for (const field of ["src", "alt"]) requiredString(project.cover, field, `${index}].cover`);

  const mediaPrefix = `/projects/${project.slug}/`;
  if (!project.cover.src.startsWith(mediaPrefix) || project.cover.src.includes("..")) {
    fail(`projects[${index}].cover.src must be local under ${mediaPrefix}`);
  }
  const mediaPath = path.resolve(publicRoot, project.cover.src.slice(1));
  if (!(await stat(mediaPath).catch(() => null))?.isFile()) {
    fail(`projects[${index}].cover.src does not exist: ${project.cover.src}`);
  }

  if (project.links !== undefined) {
    if (!Array.isArray(project.links)) fail(`projects[${index}].links must be an array`);
    for (const [linkIndex, link] of project.links.entries()) {
      requiredString(link, "label", `${index}].links[${linkIndex}`);
      requiredString(link, "href", `${index}].links[${linkIndex}`);
      const url = new URL(link.href);
      if (url.protocol !== "https:") fail(`projects[${index}].links[${linkIndex}] must use HTTPS`);
    }
  }
}

console.log(`Validated ${projects.length} portfolio project record(s).`);
