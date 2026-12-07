#[macro_use]
mod i18n;
mod commands;
pub mod events;

#[cfg(test)]
mod commands_tests;

#[cfg(all(feature = "bridge", not(debug_assertions)))]
compile_error!("feature `bridge` is for e2e only and must never be in a release build");

#[cfg(feature = "bridge")]
#[doc(hidden)]
pub mod bridge_direct {
    pub use crate::commands::greet;
}

pub fn invoke_handler<R: tauri::Runtime>() -> impl Fn(tauri::ipc::Invoke<R>) -> bool + Send + Sync + 'static {
    tauri::generate_handler![i18n::set_locale, commands::hello]
}

pub fn setup<R: tauri::Runtime>(_app: &tauri::AppHandle<R>) -> Result<(), String> {
    Ok(())
}

pub fn context<R: tauri::Runtime>() -> tauri::Context<R> {
    tauri::generate_context!()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| Ok(setup(app.handle())?))
        .invoke_handler(invoke_handler())
        .run(context())
        .expect("error while running tauri application");
}
