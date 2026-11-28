import { localize, pixlyUrl } from "./i18n.js";

const ALL_SITES = { origins: ["https://*/*", "http://*/*"] };
localize();

for (const a of document.querySelectorAll("[data-tool]")) {
  a.href = pixlyUrl(a.dataset.tool, "popup");
  a.target = "_blank";
}
document.getElementById("options").addEventListener("click", (e) => {
  e.preventDefault();
  chrome.runtime.openOptionsPage();
});

// Site access is optional and asked once; let people grant it here too.
const row = document.getElementById("accessRow");
chrome.permissions.contains(ALL_SITES).then((has) => (row.hidden = has));
document.getElementById("allow").addEventListener("click", async () => {
  if (await chrome.permissions.request(ALL_SITES)) row.hidden = true;
});
