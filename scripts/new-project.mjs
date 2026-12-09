// 從範本開新專案：node scripts/new-project.mjs <目標資料夾> --name "<顯示名稱>" [--id <identifier>] [--no-install]
// 複製範本、換掉名稱、git init、pnpm install、第一次提交。換名邏輯在 newProject.ts（有測試）。
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync, copyFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { checkSlug, committedSnapshot, defaultIdentifier, isTextFile, renameText, shouldCopy } from "./newProject.ts";

const TEMPLATE = committedSnapshot(resolve(import.meta.dirname, ".."));

function stop(msg) {
  console.error(`停止：${msg}`);
  process.exit(1);
}

const argv = process.argv.slice(2);
const flag = (n) => { const i = argv.indexOf(n); return i < 0 ? undefined : argv[i + 1]; };
const positional = argv.filter((a, i) => !a.startsWith("--") && !["--name", "--id"].includes(argv[i - 1]));
const noInstall = argv.includes("--no-install");
const target = positional[0];
const display = flag("--name");
if (!target || !display) stop('用法：node scripts/new-project.mjs <目標資料夾> --name "<顯示名稱>" [--id <identifier>] [--no-install]');

const dest = resolve(target);
const slug = basename(dest);
const bad = checkSlug(slug);
if (bad) stop(bad);
if (existsSync(dest) && readdirSync(dest).length > 0) stop(`${dest} 已經存在而且不是空的，不覆寫任何東西。`);

const names = { slug, display, identifier: flag("--id") ?? defaultIdentifier(slug) };

function copyDir(rel) {
  for (const e of readdirSync(join(TEMPLATE, rel), { withFileTypes: true })) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (!shouldCopy(r)) {
      // docs/specs、docs/plans 保留空資料夾與 .gitkeep
      continue;
    }
    const from = join(TEMPLATE, r), to = join(dest, r);
    if (e.isDirectory()) { mkdirSync(to, { recursive: true }); copyDir(r); }
    else if (isTextFile(r)) writeFileSync(to, renameText(readFileSync(from, "utf8"), names), { mode: statSync(from).mode });
    else copyFileSync(from, to);
  }
}

mkdirSync(dest, { recursive: true });
copyDir("");
rmSync(TEMPLATE, { recursive: true, force: true });

// 版號設回起始值
const pkgPath = join(dest, "package.json");
writeFileSync(pkgPath, readFileSync(pkgPath, "utf8").replace(/("version":\s*)"[^"]*"/, '$1"0.1.0-beta.0"'));
const cargoPath = join(dest, "src-tauri", "Cargo.toml");
writeFileSync(cargoPath, readFileSync(cargoPath, "utf8").replace(/(\[package\][^[]*?\nversion\s*=\s*)"[^"]*"/, '$1"0.1.0-beta.0"'));

const run = (cmd, args) => execFileSync(cmd, args, { cwd: dest, stdio: "inherit", shell: process.platform === "win32" && cmd === "pnpm" });
run("git", ["init", "-b", "main"]);
if (!noInstall) run("pnpm", ["install"]);
run("git", ["add", "-A"]);
run("git", ["commit", "-m", "從 tauri-template 建立"]);

console.log(`\n完成：${dest}\n下一步：cd ${dest} && pnpm tauri dev\n開 claude 後用 /grill-me 開始。`);
