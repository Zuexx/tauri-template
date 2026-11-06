import { describe, expect, it } from "vitest";
import { checkSlug, defaultIdentifier, renameText, shouldCopy } from "./newProject";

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
      "e2e/.bin/msedgedriver.exe", "e2e/out/smoke/01.png", "TEMPLATE.md", "scripts/new-project.mjs", "scripts/newProject.ts", "scripts/new-project.test.ts"])
      expect(shouldCopy(p), p).toBe(false);
  });
  it("規格與計畫只留 .gitkeep", () => {
    expect(shouldCopy("docs/specs/2026-11-06-template-design.md")).toBe(false);
    expect(shouldCopy("docs/plans/x.md")).toBe(false);
    expect(shouldCopy("docs/specs/.gitkeep")).toBe(true);
    expect(shouldCopy("docs/plans/.gitkeep")).toBe(true);
  });
  it("一般檔案都複製", () => {
    for (const p of ["src/App.tsx", "src-tauri/Cargo.toml", "src-tauri/icons/icon.png", "HANDOFF.md", ".claude/skills/poteto-mode/SKILL.md", "pnpm-lock.yaml", "src-tauri/Cargo.lock", "scripts/release.ts"])
      expect(shouldCopy(p), p).toBe(true);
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
