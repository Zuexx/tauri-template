/// <reference types="node" />
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { tempDirs } from "../e2e/temp-dirs.ts";
import { checkSlug, defaultIdentifier, extractCommitted, renameText, shouldCopy } from "./newProject";

const tempDir = tempDirs(afterAll);

const names = { slug: "demo-app", display: "Demo App", identifier: "dev.zuexx.demoapp" };

describe("renameText", () => {
  it("四種名稱都換掉，長的先換", () => {
    const src = 'tauri_template_lib dev.zuexx.tauritemplate.e2e "Tauri Template E2E" tauri-template.lang';
    expect(renameText(src, names)).toBe('demo_app_lib dev.zuexx.demoapp.e2e "Demo App E2E" demo-app.lang');
  });
  it("沒有範本名稱的文字不變", () => {
    expect(renameText("你好 hello", names)).toBe("你好 hello");
  });
});

describe("shouldCopy", () => {
  it("跳過建置產物、版本控制、範本專用檔", () => {
    for (const p of [".git", ".git/config", "node_modules/x", "dist/index.html", "src-tauri/target/debug/a", "src-tauri/gen/schemas/a.json",
      "e2e/.bin/msedgedriver.exe", "e2e/out/smoke/01.png", "e2e/out-browser/smoke/01-啟動.png", "TEMPLATE.md", "scripts/new-project.mjs", "scripts/newProject.ts", "scripts/new-project.test.ts"])
      expect(shouldCopy(p), p).toBe(false);
  });
  it("規格與計畫只留 .gitkeep", () => {
    expect(shouldCopy("docs/specs/2026-11-06-template-design.md")).toBe(false);
    expect(shouldCopy("docs/plans/x.md")).toBe(false);
    expect(shouldCopy("docs/specs/.gitkeep")).toBe(true);
    expect(shouldCopy("docs/plans/.gitkeep")).toBe(true);
  });
  it("一般檔案都複製", () => {
    for (const p of ["src/App.tsx", "src-tauri/Cargo.toml", "src-tauri/icons/icon.png", "HANDOFF.md", "PLAN.md", "pnpm-lock.yaml", "src-tauri/Cargo.lock", "e2e/run.ts"])
      expect(shouldCopy(p), p).toBe(true);
  });
});

describe("新專案帶著 lint", () => {
  const templateFiles = readdirSync(".", { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => `${e.parentPath}/${e.name}`.replace(/^\.\//, "").replaceAll("\\", "/"))
    .filter((p) => !p.startsWith("node_modules/") && !p.includes("/target/") && !p.startsWith(".git/"));
  it("複製 lint 規則、eslint.config.ts、clippy.toml 和 pre-commit", () => {
    for (const p of ["lint/niwa/config.ts", "lint/niwa/rules/no-comments.ts", "lint/niwa/rust-comments.ts", "eslint.config.ts", "src-tauri/clippy.toml", ".githooks/pre-commit"]) {
      expect(templateFiles, p).toContain(p);
      expect(shouldCopy(p), p).toBe(true);
    }
  });
  it("凍結檔不複製：新專案從 0 個違規開始", () => {
    expect(shouldCopy("eslint-suppressions.json")).toBe(false);
    expect(shouldCopy("src-tauri/rust-comments-suppressions.json")).toBe(false);
  });
});

describe("checkSlug／defaultIdentifier", () => {
  it("小寫英數與 - 才合格", () => {
    expect(checkSlug("demo-app")).toBeNull();
    expect(checkSlug("Demo")).toMatch(/小寫/);
    expect(checkSlug("my_app")).not.toBeNull();
    expect(checkSlug("-x")).not.toBeNull();
  });
  it("identifier 預設去掉 -", () => {
    expect(defaultIdentifier("demo-app")).toBe("dev.zuexx.demoapp");
  });
});

describe("extractCommitted", () => {
  it("只拿範本已提交的內容：本機沒追蹤的檔案和沒提交的改動不會帶進新專案", () => {
    const repo = tempDir("template-snapshot-");
    const git = (...args: string[]) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], { cwd: repo });
    git("init", "-q", "-b", "main");
    writeFileSync(join(repo, "HANDOFF.md"), "committed");
    git("add", "-A");
    git("commit", "-q", "-m", "init");
    writeFileSync(join(repo, "HANDOFF.md"), "local edit");
    mkdirSync(join(repo, ".claude"));
    writeFileSync(join(repo, ".claude/settings.local.json"), "{}");

    const snapshot = tempDir("template-snapshot-");
    extractCommitted(repo, snapshot);

    expect(readFileSync(join(snapshot, "HANDOFF.md"), "utf8")).toBe("committed");
    expect(existsSync(join(snapshot, ".claude/settings.local.json"))).toBe(false);
  });
});
