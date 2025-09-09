/* Service worker: create context menus and handle clicks. */

const MENU_ID_COPY_LINK_DECODED = "copy-link-decoded";
const MENU_ID_COPY_PAGE_DECODED = "copy-page-decoded";

// Create context menu items when service worker starts
chrome.runtime.onInstalled.addListener(async () => {
  // ensure a default stored setting
  const cfg = await chrome.storage.sync.get({ decodeByDefault: true });

  chrome.contextMenus.create({
    id: MENU_ID_COPY_LINK_DECODED,
    title: "Copy link (decoded)",
    contexts: ["link"],
  });

  chrome.contextMenus.create({
    id: MENU_ID_COPY_PAGE_DECODED,
    title: "Copy page URL (decoded)",
    contexts: ["page"],
  });
});

// Helper that asks the page to write to clipboard (must run in page context)
function writeTextToClipboardInTab(tabId, text) {
  return chrome.scripting.executeScript({
    target: { tabId },
    func: (textToWrite) => {
      // This runs in the page context and has access to navigator.clipboard
      // Use try/catch to surface friendly errors
      try {
        navigator.clipboard.writeText(textToWrite).then(() => {
          // no-op. Could show a temporary in-page notification but we keep it simple.
        });
      } catch (e) {
        // If navigator.clipboard is not available, fallback to a hidden textarea hack
        const ta = document.createElement("textarea");
        ta.value = textToWrite;
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        try {
          document.execCommand("copy");
        } catch (err) {
          /* ignore */
        }
        document.body.removeChild(ta);
      }
    },
    args: [text],
  });
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!tab || !tab.id) return;

  const storage = await chrome.storage.sync.get({ decodeByDefault: true });
  const shouldDecode = storage.decodeByDefault;

  if (info.menuItemId === MENU_ID_COPY_LINK_DECODED) {
    // info.linkUrl is available
    const original = info.linkUrl || "";
    const decoded = shouldDecode ? tryDecode(original) : original;
    await writeTextToClipboardInTab(tab.id, decoded);
  }

  if (info.menuItemId === MENU_ID_COPY_PAGE_DECODED) {
    const original = info.pageUrl || info.frameUrl || "";
    const decoded = shouldDecode ? tryDecode(original) : original;
    await writeTextToClipboardInTab(tab.id, decoded);
  }
});

// Public helper used by popup too
function tryDecode(url) {
  try {
    // Use decodeURI first, then try decodeURIComponent for components
    // Keep it safe: if decoding throws, return the original
    let decoded = url;
    decoded = decodeURI(decoded);
    // decodeURIComponent may throw if url contains sequences for reserved characters,
    // but it's useful for query components. We'll try it but catch errors.
    try {
      decoded = decodeURIComponent(decoded);
    } catch (e) {
      // ignore — keep decodeURI result
    }
    return decoded;
  } catch (e) {
    return url;
  }
}

// Expose a message listener so popup can ask the background to copy the current tab URL
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.action === "copyCurrentTab") {
    (async () => {
      const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      const tab = tabs[0];
      if (!tab || !tab.id)
        return sendResponse({ success: false, error: "no-tab" });

      const storage = await chrome.storage.sync.get({ decodeByDefault: true });
      const shouldDecode = storage.decodeByDefault;
      const original = tab.url || "";
      const decoded = shouldDecode ? tryDecode(original) : original;

      sendResponse({ success: true, url: decoded });
      
    })();

    // indicate we'll call sendResponse asynchronously
    return true;
  }
});
