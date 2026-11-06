// 測試不切換全域語言（平行執行會互相影響），一律是中文。
use crate::commands::hello;

#[test]
fn hello_greets_by_name() {
    assert_eq!(hello("小明".into()).unwrap(), "你好，小明！");
}

#[test]
fn hello_trims_whitespace() {
    assert_eq!(hello("  Ann ".into()).unwrap(), "你好，Ann！");
}

#[test]
fn hello_rejects_empty_name() {
    assert_eq!(hello("   ".into()).unwrap_err(), "請輸入名字");
    assert_eq!(hello(String::new()).unwrap_err(), "請輸入名字");
}
