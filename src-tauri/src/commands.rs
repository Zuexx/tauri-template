// 後端指令範例：名字空的回錯誤，否則回問候語。訊息用 tr!／trf! 跟著介面語言換。

#[tauri::command]
pub fn hello(name: String) -> Result<String, String> {
    let name = name.trim();
    if name.is_empty() {
        return Err(tr!("請輸入名字", "Please enter a name").into());
    }
    Ok(trf!("你好，{name}！", "Hello, {name}!"))
}
