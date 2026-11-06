// new-project 用的純函式：換名、決定哪些檔案要複製。

export interface Names {
  slug: string;
  display: string;
  identifier: string;
}

/** 長的先換，避免短的把長的拆壞 */
export function renameText(text: string, names: Names): string {
  return text
    .replaceAll("tauri_template_lib", `${names.slug.replaceAll("-", "_")}_lib`)
    .replaceAll("dev.zuexx.tauritemplate", names.identifier)
    .replaceAll("Tauri Template", names.display)
    .replaceAll("tauri-template", names.slug);
}

const SKIP_DIRS = [".git", "node_modules", "dist", "src-tauri/target", "src-tauri/gen", "e2e/.bin", "e2e/out"];
const SKIP_FILES = ["TEMPLATE.md", "scripts/new-project.mjs", "scripts/newProject.ts", "scripts/new-project.test.ts"];

/** relPath 用 / 分隔、相對範本根目錄 */
export function shouldCopy(relPath: string): boolean {
  const p = relPath.replaceAll("\\", "/");
  if (SKIP_FILES.includes(p)) return false;
  if (SKIP_DIRS.some((d) => p === d || p.startsWith(`${d}/`))) return false;
  if (/^docs\/(specs|plans)\/(?!\.gitkeep$)/.test(p)) return false;
  return true;
}

/** slug 只能 a-z0-9-，開頭要是字母或數字；不合格回原因 */
export function checkSlug(slug: string): string | null {
  return /^[a-z0-9][a-z0-9-]*$/.test(slug) ? null : `資料夾名稱「${slug}」要全部小寫，只能用 a-z、0-9 和 -（會拿來當專案名稱）。`;
}

export function defaultIdentifier(slug: string): string {
  return `dev.zuexx.${slug.replaceAll("-", "")}`;
}

/** 副檔名判斷文字檔；二進位檔（圖示、字型）不換名 */
export function isTextFile(path: string): boolean {
  return !/\.(png|ico|icns|jpg|jpeg|gif|woff2?|ttf|zip|exe)$/i.test(path);
}
