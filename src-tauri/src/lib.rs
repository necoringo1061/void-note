mod commands;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()

        // ==============================
        // Plugins
        // ==============================

        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(
            tauri_plugin_store::Builder::default().build()
        )

        // ==============================
        // Commands
        // ==============================

        .invoke_handler(tauri::generate_handler![

            // File Explorer
            commands::file_explorer::create_file,
            commands::file_explorer::create_folder,
            commands::file_explorer::delete_entry,
            commands::file_explorer::rename_item,
            commands::file_explorer::move_entry,

            // Editor
            commands::editor::read_text_file,
            commands::editor::write_text_file,

            // Image
            commands::image::read_image,

            // Browser
            commands::browser::browser_action,
        ])

        // ==============================
        // Run
        // ==============================

        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}