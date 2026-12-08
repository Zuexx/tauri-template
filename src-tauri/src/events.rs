use serde::{Deserialize, Serialize};
use tauri_specta::Event;

#[derive(Serialize, Deserialize, Clone, specta::Type, tauri_specta::Event)]
pub struct Greeted(pub String);

pub const ALL: &[&str] = &[Greeted::NAME];
