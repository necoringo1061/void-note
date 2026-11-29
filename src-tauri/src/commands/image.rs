use std::fs;

// ==============================
// Read Image
// ==============================

#[tauri::command]
pub async fn read_image(
    path: String,
) -> Result<Vec<u8>, String> {
    println!("画像読み込みパス: {}", path);

    let metadata = fs::metadata(&path)
        .map_err(|e| {
            format!("ファイル情報の取得に失敗: {e}")
        })?;

    println!(
        "ファイルサイズ: {} bytes",
        metadata.len()
    );

    let bytes = fs::read(&path)
        .map_err(|e| {
            format!("画像の読み込みに失敗: {e}")
        })?;

    println!(
        "読み込みデータサイズ: {} bytes",
        bytes.len()
    );

    Ok(bytes)
}