#[tauri::command]
pub async fn browser_action(
    app: tauri::AppHandle,
    label: String,
    action: String,
    url: Option<String>,
) -> Result<(), String> {
    use tauri::Manager;

    if !label.starts_with("browser-") {
        return Err("Invalid browser label".into());
    }

    let webview = app
        .get_webview(&label)
        .ok_or("WebView not found")?;

    match action.as_str() {
        "back" => {
            webview.eval("window.history.back()")
        }

        "forward" => {
            webview.eval("window.history.forward()")
        }

        "reload" => {
            webview.reload()
        }

        "navigate" => {
            let url = url.ok_or("URL is required")?;

            let url = tauri::Url::parse(&url)
                .map_err(|e| e.to_string())?;

            if !matches!(url.scheme(), "http" | "https") {
                return Err("Unsupported URL scheme".into());
            }

            webview.navigate(url)
        }

        _ => return Err("Invalid browser action".into()),
    }
    .map_err(|e| e.to_string())
}