import { getSettings } from "./settings.js";
import { localize, msg } from "./i18n.js";

localize();

const $ = (id) => document.getElementById(id);
const settings = await getSettings();
let savedTimer;

function saved() {
  $("saved").textContent = msg("optSaved");
  clearTimeout(savedTimer);
  savedTimer = setTimeout(() => ($("saved").textContent = ""), 1200);
}

$("quality").value = settings.quality;
$("qualityOut").textContent = `${settings.quality}%`;
$("saveAs").checked = settings.saveAs;
$("showPixly").checked = settings.showPixly;

$("quality").addEventListener("input", (e) => ($("qualityOut").textContent = `${e.target.value}%`));
$("quality").addEventListener("change", async (e) => {
  await chrome.storage.sync.set({ quality: Number(e.target.value) });
  saved();
});
for (const key of ["saveAs", "showPixly"]) {
  $(key).addEventListener("change", async (e) => {
    await chrome.storage.sync.set({ [key]: e.target.checked });
    saved();
  });
}
