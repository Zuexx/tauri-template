import { loadLang, resolveLocale, setLocale } from "./i18n";
import { setBackendLocale } from "./ipc/commands";

const locale = resolveLocale(loadLang(), globalThis.navigator?.language);
setLocale(locale);
document.documentElement.lang = locale === "en" ? "en" : "zh-Hant";
setBackendLocale(locale).catch(() => {});
