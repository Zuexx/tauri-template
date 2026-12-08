mod server;

fn main() {
    server::run(server::App {
        identifier: "dev.zuexx.tauritemplate.bridge",
        native_only: &[],
        events: tauri_template_lib::events::ALL,
        trace_env: "E2E_BRIDGE_TRACE",
        context: tauri_template_lib::context,
        invoke_handler: || Box::new(tauri_template_lib::invoke_handler()),
        setup: |app| {
            let home = std::env::var_os("HOME").ok_or("HOME is not set")?;
            tauri_template_lib::setup_with(app, tauri_template_lib::LogPlacement::Folder(std::path::PathBuf::from(home).join("logs")))
        },
        prepare_home: |_| Ok(()),
    });
}
