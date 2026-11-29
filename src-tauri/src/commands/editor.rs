use std::fs;
use std::path::PathBuf;

// ==============================
// Read Text File
// ==============================

#[tauri::command]
pub async fn read_text_file(
    path: String,
) -> Result<String, String> {
    fs::read_to_string(&path)
        .map_err(|e| format!("読み込みに失敗しました: {e}"))
}

// ==============================
// Write Text File
// ==============================

#[tauri::command]
pub async fn write_text_file(
    path: String,
    content: String,
) -> Result<(), String> {
    let target = PathBuf::from(&path);

    let file_name = target
        .file_name()
        .ok_or("ファイル名が不正です")?
        .to_string_lossy()
        .to_string();

    // 一時ファイルを作成
    let tmp = target.with_file_name(
        format!(".{file_name}.tmp")
    );

    // 一時ファイルに書き込む
    fs::write(&tmp, content)
        .map_err(|e| format!("書き込みに失敗しました: {e}"))?;

    // 元のファイルと置き換える
    fs::rename(&tmp, &target)
        .map_err(|e| format!("保存に失敗しました: {e}"))?;

    Ok(())
}