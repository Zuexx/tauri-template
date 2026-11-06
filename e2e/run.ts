// 在真的 app 裡跑實測流程並截圖：node e2e/run.ts [--no-build] [流程名稱…]
// 測試版用另一個 identifier 編譯（設定、WebView 資料都和平常用的分開），輸出放在 e2e/out/<流程>/。
import { spawn, execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Session, sleep } from "./wd.ts";

// 實測用的暫存目錄
const ROOT = join(tmpdir(), "tauri-template-e2e");
const HERE = import.meta.dirname;
const PROJECT = resolve(HERE, "..");
const TARGET = join(PROJECT, "src-tauri", "target", "e2e");
const APP_NAME = /\[package\][^[]*?\nname\s*=\s*"([^"]+)"/.exec(readFileSync(join(PROJECT, "src-tauri", "Cargo.toml"), "utf8"))?.[1] ?? "";
const APP = join(TARGET, "debug", process.platform === "win32" ? `${APP_NAME}.exe` : APP_NAME);
const DRIVER = join(HERE, ".bin", process.platform === "win32" ? "msedgedriver.exe" : "msedgedriver");
const OUT = join(HERE, "out");
const PORT = 4444;
const CONFIG = join(HERE, "tauri.e2e.conf.json");

export interface Ctx {
  s: Session;
  /** 存一張截圖，檔名依序編號 */
  shot(name: string): Promise<void>;
  /** 清空設定、介面固定中文（不看系統語言）後重新載入 */
  open(): Promise<void>;
  /** 改幾個設定（localStorage）後重新載入 */
  prefs(kv: Record<string, string>): Promise<void>;
  /** 清空設定回到初始畫面 */
  reset(): Promise<void>;
  log(msg: string): void;
}

export type Flow = (c: Ctx) => Promise<void>;

const args = process.argv.slice(2);
const only = args.filter((a) => !a.startsWith("--"));

if (!args.includes("--no-build")) {
  console.log("編譯測試版…");
  execSync(`pnpm tauri build --debug --no-bundle --config "${CONFIG}"`, {
    cwd: PROJECT, stdio: "inherit",
    env: { ...process.env, CARGO_TARGET_DIR: TARGET },
  });
}
if (!existsSync(APP)) throw new Error(`找不到 ${APP}，先拿掉 --no-build 編一次`);
if (!existsSync(DRIVER)) throw new Error(`找不到 ${DRIVER}（Edge WebDriver，版本要和 WebView2 一樣）`);

const tauriDriver = join(homedir(), ".cargo", "bin", process.platform === "win32" ? "tauri-driver.exe" : "tauri-driver");
const driver = spawn(tauriDriver, ["--port", String(PORT), "--native-driver", DRIVER], { stdio: "ignore" });
process.on("exit", () => driver.kill());
await sleep(1000);

const flowDir = join(HERE, "flows");
const flows = readdirSync(flowDir).filter((f) => f.endsWith(".ts")).map((f) => f.slice(0, -3))
  .filter((n) => only.length === 0 || only.includes(n));

mkdirSync(ROOT, { recursive: true });
const results: { name: string; ok: boolean; err?: string; shots: number }[] = [];

for (const name of flows) {
  const dir = join(OUT, name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  let n = 0;
  const lines: string[] = [];
  const s = await Session.start(`http://127.0.0.1:${PORT}`, APP);
  const shot = async (label: string) => {
    await sleep(250); // 等動畫
    writeFileSync(join(dir, `${String(++n).padStart(2, "0")}-${label}.png`), await s.screenshot());
  };
  const reset = async () => {
    await s.exec(`localStorage.clear(); localStorage.setItem("tauri-template.lang", "zh"); location.reload();`);
    await sleep(500);
    await s.wait("#root > *");
  };
  const open = reset;
  const prefs = async (kv: Record<string, string>) => {
    await s.exec(`for (const [k, v] of Object.entries(arguments[0])) localStorage.setItem(k, v);
      location.reload();`, kv);
    await sleep(500);
    await s.wait("#root > *");
  };
  const ctx: Ctx = { s, shot, open, prefs, reset, log: (m) => { lines.push(m); console.log(`  ${m}`); } };
  console.log(`▶ ${name}`);
  try {
    await s.wait("#root > *");
    const mod = (await import(pathToFileURL(join(flowDir, `${name}.ts`)).href)) as { default: Flow };
    await mod.default(ctx);
    results.push({ name, ok: true, shots: n });
  } catch (e) {
    const err = e instanceof Error ? e.message : String(e);
    await shot("失敗").catch(() => {});
    results.push({ name, ok: false, err, shots: n });
    console.log(`  ✗ ${err}`);
  } finally {
    writeFileSync(join(dir, "log.txt"), lines.join("\n"));
    await s.end();
  }
}

driver.kill();
console.log("");
for (const r of results) console.log(`${r.ok ? "✓" : "✗"} ${r.name}（截圖 ${r.shots} 張）${r.err ? `：${r.err}` : ""}`);
console.log(`截圖在 ${OUT}`);
process.exit(results.every((r) => r.ok) ? 0 : 1);
