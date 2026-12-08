import { invoke } from "@tauri-apps/api/core";
import type { Locale } from "../i18n";

export const hello = (name: string) => invoke<string>("hello", { name });

export const setBackendLocale = (locale: Locale) => invoke<void>("set_locale", { locale });

export const reportFrontendError = (report: string) => invoke<void>("report_frontend_error", { report });
