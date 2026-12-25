import { existsSync } from "node:fs";
import path from "node:path";

const EXTENSIONS = ["svg", "png", "webp", "jpg", "jpeg"];

// Looks for public/logos/<name>.<ext>. Returns its web address, or null when there is
// no file yet, so the page can show the company's first letter instead.
export function companyLogo(name: string): string | null {
  for (const ext of EXTENSIONS) {
    if (existsSync(path.join(process.cwd(), "public", "logos", `${name}.${ext}`))) {
      return `/logos/${name}.${ext}`;
    }
  }
  return null;
}
