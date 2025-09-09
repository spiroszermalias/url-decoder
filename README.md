# Decoded URL Copier (Chrome / Brave)

A lightweight extension to copy URLs in decoded (human-readable) form by default.  
Supports copying from the toolbar popup or via right-click context menus.

## Features
- **Toolbar popup**: copy the current tab’s URL in decoded form (clipboard write happens directly from the popup, so it works reliably).
- **Context menu on links**: “Copy link (decoded)”.
- **Context menu on page**: “Copy page URL (decoded)”.
- **Options page**: toggle whether decoding is applied by default (setting is stored in `chrome.storage.sync`).

## Installation (Developer Mode)
1. Download or clone the repository into a folder (e.g. `decoded-url-copier/`).
2. Open `chrome://extensions/` (or `brave://extensions/`).
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the extension folder.
5. The extension icon will appear in the toolbar. Use the popup or right-click menus to copy URLs.

## Notes
- Popup copy writes directly to the clipboard (the popup is focused, so the browser allows it).
- Context-menu copy uses the background service worker, which injects code into the page to perform the clipboard write. This is needed because background workers cannot write to the clipboard directly.
- Browser security prevents overriding global **Ctrl+C**. Use the toolbar popup or context menus instead.
- On some pages with very restrictive CSP (Content Security Policy), the injected clipboard fallback may not work.