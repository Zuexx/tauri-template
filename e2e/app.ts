import { tmpdir } from "node:os";
import { join } from "node:path";
import type { AppSpec } from "./harness.ts";

export type AppCtx = Record<never, never>;

export const app: AppSpec<AppCtx> = {
  name: "tauri-template",
  storageLang: "tauri-template.lang",
  fakesKey: "tauri-template.e2e.fakes",
  tmpRoot: join(tmpdir(), "tauri-template-e2e"),
  extend: () => ({}),
};
