import { localize } from "./i18n.js";

localize();
document.getElementById("allow").addEventListener("click", async () => {
  const granted = await chrome.permissions.request({ origins: ["https://*/*", "http://*/*"] });
  if (granted) {
    await chrome.runtime.sendMessage({ type: "permission-granted" });
    window.close();
  }
});
