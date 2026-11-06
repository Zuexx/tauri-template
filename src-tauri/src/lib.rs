#[macro_use]
mod i18n;
mod commands;

#[cfg(test)]
mod commands_tests;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![i18n::set_locale, commands::hello])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
