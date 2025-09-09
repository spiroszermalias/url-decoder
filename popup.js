// Ask background to copy current tab's URL (decoded by default)

document.getElementById("copyBtn").addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "copyCurrentTab" }, (resp) => {
    if (chrome.runtime.lastError) {
      alert("Error: " + chrome.runtime.lastError.message);
      return;
    }
    if (resp && resp.success) {
      navigator.clipboard
        .writeText(resp.url)
        .then(() => {
          const orig = document.getElementById("copyBtn");
          const old = orig.textContent;
          orig.textContent = "Copied ✓";
          setTimeout(() => (orig.textContent = old), 1200);
        })
        .catch((err) => {
          alert("Clipboard error: " + err.message);
        });
    } else {
      alert("Could not copy URL.");
    }
  });
});

document.getElementById("openOptions").addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});
