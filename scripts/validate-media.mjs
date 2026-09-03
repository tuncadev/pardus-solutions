import { readdir, stat } from "node:fs/promises";
import path from "node:path";

const mediaRoots = [
  path.resolve(import.meta.dirname, "../public/cases"),
  path.resolve(import.meta.dirname, "../public/brand"),
];
const allowedExtensions = new Set([
  ".avif",
  ".jpeg",
  ".jpg",
  ".mp4",
  ".png",
  ".svg",
  ".webm",
  ".webp",
]);
const videoExtensions = new Set([".mp4", ".webm"]);
const imageExtensions = new Set([".avif", ".jpeg", ".jpg", ".png", ".svg", ".webp"]);
const fileNamePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*\.[a-z0-9]+$/;
const limits = { image: 1_500_000, video: 8_000_000 };

const fail = (message) => {
  throw new Error(`Media validation failed: ${message}`);
};

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(absolute)));
    else if (entry.isFile()) files.push(absolute);
  }
  return files;
}

const files = (
  await Promise.all(
    mediaRoots.map(async (root) => (await walk(root)).map((file) => ({ file, root }))),
  )
)
  .flat()
  .filter(({ file }) => path.basename(file) !== "case.json");
const relativeFiles = new Set(
  files.map(({ file, root }) => `${root}:${path.relative(root, file).replaceAll("\\", "/")}`),
);

for (const { file, root } of files) {
  const relative = path.relative(root, file).replaceAll("\\", "/");
  const extension = path.extname(file).toLowerCase();
  const basename = path.basename(file);
  if (!allowedExtensions.has(extension)) fail(`${relative} uses an unsupported extension`);
  if (!fileNamePattern.test(basename)) fail(`${relative} must use a lowercase kebab-case filename`);

  const size = (await stat(file)).size;
  if (imageExtensions.has(extension) && size > limits.image) fail(`${relative} exceeds 1.5 MB`);
  if (videoExtensions.has(extension) && size > limits.video) fail(`${relative} exceeds 8 MB`);

  if (videoExtensions.has(extension)) {
    const withoutExtension = relative.slice(0, -extension.length);
    const posters = [".avif", ".jpg", ".png", ".webp"].map(
      (ext) => `${withoutExtension}-poster${ext}`,
    );
    if (!posters.some((poster) => relativeFiles.has(`${root}:${poster}`))) {
      fail(`${relative} requires a sibling <name>-poster image`);
    }
  }
}

console.log(`Validated ${files.length} portfolio and brand media file(s).`);
