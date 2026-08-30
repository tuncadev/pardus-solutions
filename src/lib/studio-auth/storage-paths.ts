import { resolve } from "node:path";

export function getStudioDataDirectory() {
  return resolve(
    /* turbopackIgnore: true */ process.cwd(),
    process.env.STUDIO_DATA_DIR || ".data/studio",
  );
}
