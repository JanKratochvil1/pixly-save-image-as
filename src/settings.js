// User settings, stored in chrome.storage.sync (follows the user's Chrome profile).
export const DEFAULTS = {
  quality: 92, // percent, for JPG / WebP / PDF
  saveAs: true, // show the "Save as" dialog
  showPixly: true, // "Edit this photo in Pixly" menu item
};

export async function getSettings() {
  return { ...DEFAULTS, ...(await chrome.storage.sync.get(Object.keys(DEFAULTS))) };
}
