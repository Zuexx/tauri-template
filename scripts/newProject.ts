import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export interface Names {
  slug: string;
  display: string;
  identifier: string;
}

export function renameText(text: string, names: Names): string {
  return text
    .replaceAll("tauri_template_lib", `${names.slug.replaceAll("-", "_")}_lib`)
    .replaceAll("dev.zuexx.tauritemplate", names.identifier)
    .replaceAll("Tauri Template", names.display)
    .replaceAll("tauri-template", names.slug);
}

const SKIP_DIRS = [".git", "node_modules", "dist", "src-tauri/target", "src-tauri/gen", "e2e/.bin", "e2e/out", "e2e/out-browser"];
const SKIP_FILES = [
  "TEMPLATE.md",
  "scripts/new-project.mjs",
  "scripts/newProject.ts",
  "scripts/new-project.test.ts",
  "eslint-suppressions.json",
  "src-tauri/rust-comments-suppressions.json",
];

export function shouldCopy(relPath: string): boolean {
  const p = relPath.replaceAll("\\", "/");
  if (SKIP_FILES.includes(p)) return false;
  if (SKIP_DIRS.some((d) => p === d || p.startsWith(`${d}/`))) return false;
  if (/^docs\/(specs|plans)\/(?!\.gitkeep$)/.test(p)) return false;
  return true;
}

export function checkSlug(slug: string): string | null {
  return /^[a-z0-9][a-z0-9-]*$/.test(slug) ? null : `資料夾名稱「${slug}」要全部小寫，只能用 a-z、0-9 和 -（會拿來當專案名稱）。`;
}

export function defaultIdentifier(slug: string): string {
  return `dev.zuexx.${slug.replaceAll("-", "")}`;
}

export function isTextFile(path: string): boolean {
  return !/\.(png|ico|icns|jpg|jpeg|gif|woff2?|ttf|zip|exe)$/i.test(path);
}

export function committedSnapshot(templateDir: string): string {
  const snapshot = mkdtempSync(join(tmpdir(), "tauri-template-"));
  const archive = execFileSync("git", ["archive", "--format=tar", "HEAD"], { cwd: templateDir, maxBuffer: 1 << 30 });
  execFileSync("tar", ["-x", "-f", "-", "-C", snapshot], { input: archive });
  return snapshot;
}
