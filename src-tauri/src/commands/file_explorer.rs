use std::fs;
use std::path::PathBuf;

// ==============================
// Create Folder
// ==============================

#[tauri::command]
pub async fn create_folder(
    parent_path: String,
    name: String,
) -> Result<String, String> {
    let name = name.trim();

    if name.is_empty() || name == "." || name == ".." {
        return Err("フォルダ名が不正です".into());
    }

    if name.chars().any(|c| {
        matches!(
            c,
            '/' | '\\' | ':' | '*' | '?' | '"' | '<' | '>' | '|'
        )
    }) {
        return Err("使えない文字が含まれています".into());
    }

    let path = PathBuf::from(&parent_path).join(name);

    if path.exists() {
        return Err("同じ名前のフォルダかファイルがあります".into());
    }

    fs::create_dir(&path)
        .map_err(|e| format!("作成に失敗しました: {e}"))?;

    Ok(path.to_string_lossy().to_string())
}

// ==============================
// Create File
// ==============================

#[tauri::command]
pub async fn create_file(
    parent_path: String,
    name: String,
) -> Result<String, String> {
    let name = name.trim();

    if name.is_empty() || name == "." || name == ".." {
        return Err("ファイル名が不正です".into());
    }

    if name.chars().any(|c| {
        matches!(
            c,
            '/' | '\\' | ':' | '*' | '?' | '"' | '<' | '>' | '|'
        )
    }) {
        return Err("使えない文字が含まれています".into());
    }

    // 拡張子がなければ .md を付ける
    let file_name = if name.contains('.') {
        name.to_string()
    } else {
        format!("{name}.md")
    };

    let path = PathBuf::from(&parent_path).join(file_name);

    // 同名ファイルの上書きを防止
    fs::OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(&path)
        .map_err(|e| format!("作成に失敗しました: {e}"))?;

    Ok(path.to_string_lossy().to_string())
}

// ==============================
// Delete Entry
// ==============================

#[tauri::command]
pub fn delete_entry(path: String) -> Result<(), String> {
    trash::delete(&path)
        .map_err(|e| e.to_string())
}

// ==============================
// Rename Item
// ==============================

#[tauri::command]
pub fn rename_item(
    old_path: String,
    new_name: String,
) -> Result<String, String> {
    let name = new_name.trim();

    // 名前の検証
    if name.is_empty() || name == "." || name == ".." {
        return Err("名前が不正です".into());
    }

    if name.chars().any(|c| {
        matches!(
            c,
            '/' | '\\' | ':' | '*' | '?' | '"' | '<' | '>' | '|'
        )
    }) {
        return Err("使えない文字が含まれています".into());
    }

    let old = PathBuf::from(&old_path);

    let parent = old
        .parent()
        .ok_or("親フォルダが見つかりません")?;

    let new = parent.join(name);

    if new.exists() {
        return Err("同じ名前の項目がすでにあります".into());
    }

    fs::rename(&old, &new)
        .map_err(|e| e.to_string())?;

    Ok(new.to_string_lossy().into_owned())
}