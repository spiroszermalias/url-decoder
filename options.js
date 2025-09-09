const checkbox = document.getElementById("decodeDefault");

async function load() {
  const data = await chrome.storage.sync.get({ decodeByDefault: true });
  checkbox.checked = data.decodeByDefault;
}

checkbox.addEventListener("change", async () => {
  await chrome.storage.sync.set({ decodeByDefault: checkbox.checked });
});

load();