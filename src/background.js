import { FORMATS, convertBlob, blobToDataUrl, outputFilename } from "./convert.js";
import { getSettings } from "./settings.js";
import { msg } from "./i18n.js";

const ALL_SITES = { origins: ["https://*/*", "http://*/*"] };
// Pixly's photo tools page. With ?handoff=<nonce> it shows the right-clicked
// photo above the tools and asks this extension for its bytes (see the
// onMessageExternal handler below). Overridable for local testing.
const PIXLY_EDIT_URL = "https://pixly.app/app/image-generation";
const HANDOFF_TTL_MS = 15 * 60 * 1000;

async function buildMenus() {
  const { showPixly } = await getSettings();
  await chrome.contextMenus.removeAll();
  chrome.contextMenus.create({ id: "root", title: msg("menuRoot"), contexts: ["image"] });
  for (const [id, label] of [["jpg", "JPG"], ["png", "PNG"], ["webp", "WebP"], ["pdf", "PDF"]]) {
    chrome.contextMenus.create({ id: `save:${id}`, parentId: "root", title: label, contexts: ["image"] });
  }
  if (showPixly) {
    chrome.contextMenus.create({ id: "sep", parentId: "root", type: "separator", contexts: ["image"] });
    chrome.contextMenus.create({ id: "pixly", parentId: "root", title: msg("menuPixly"), contexts: ["image"] });
  }
}

chrome.runtime.onInstalled.addListener(buildMenus);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && "showPixly" in changes) buildMenus();
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  const id = String(info.menuItemId);
  if (id === "pixly") return void openInPixly(info, tab);
  if (!id.startsWith("save:")) return;
  const job = { srcUrl: info.srcUrl, format: id.slice(5) };

  // data: images need no site access.
  if (job.srcUrl.startsWith("data:")) return void runJob(job);

  // Must be called synchronously inside the click handler to keep the user gesture.
  chrome.permissions.request(ALL_SITES).then(
    (granted) => (granted ? runJob(job) : flag(msg("errAccess"))),
    // No user gesture available here: ask once in a small window instead.
    () => askInWindow(job),
  );
});

// ── "Edit this photo in Pixly" ────────────────────────────────────────────
// Only the image URL is remembered, under a random one-time-ish code (valid
// 15 minutes). Pixly asks for the bytes when its page is open; the image is
// fetched here, in the user's browser, so it works wherever saving works.

function openInPixly(info, tab) {
  // Reading the image later needs site access, same as saving. Ask now,
  // synchronously, while the click still counts as a user gesture.
  const access = info.srcUrl.startsWith("data:")
    ? Promise.resolve(true)
    : chrome.permissions.request(ALL_SITES).catch(() => null);
  access.then(async (granted) => {
    if (granted === false) return flag(msg("errAccess"));
    const nonce = crypto.randomUUID();
    const { handoffs = {} } = await chrome.storage.session.get("handoffs");
    const now = Date.now();
    for (const [k, v] of Object.entries(handoffs)) if (now - v.createdAt > HANDOFF_TTL_MS) delete handoffs[k];
    handoffs[nonce] = { srcUrl: info.srcUrl, createdAt: now };
    await chrome.storage.session.set({ handoffs });
    // `pixlyUrl` in storage.local points at a local dev server when testing.
    const { pixlyUrl = PIXLY_EDIT_URL } = await chrome.storage.local.get("pixlyUrl");
    const url = `${pixlyUrl}?handoff=${nonce}&utm_source=chrome_extension&utm_medium=context_menu`;
    // No gesture available (null): ask once in a small window, then open Pixly.
    if (granted === null) return askInWindow({ openUrl: url, index: tab ? tab.index + 1 : undefined });
    await chrome.tabs.create({ url, index: tab ? tab.index + 1 : undefined });
  });
}

// Only pixly.app can reach this (manifest externally_connectable); the origin
// check is a second lock.
chrome.runtime.onMessageExternal.addListener((msg, sender, reply) => {
  if (msg?.type !== "pixly-handoff" || typeof msg.nonce !== "string") return;
  chrome.storage.local.get("pixlyUrl").then(async ({ pixlyUrl = PIXLY_EDIT_URL }) => {
    if (sender.origin !== new URL(pixlyUrl).origin) return reply({ ok: false, reason: "expired" });
    reply(await answerHandoff(msg.nonce));
  });
  return true; // reply asynchronously
});

async function answerHandoff(nonce) {
  const { handoffs = {} } = await chrome.storage.session.get("handoffs");
  const entry = handoffs[nonce];
  if (!entry || Date.now() - entry.createdAt > HANDOFF_TTL_MS) return { ok: false, reason: "expired" };
  try {
    const res = await fetch(entry.srcUrl, { credentials: "include" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    const type = await imageType(blob);
    if (!type) throw new Error("not an image");
    const dataUrl = await blobToDataUrl(new Blob([blob], { type }));
    const name = outputFilename(entry.srcUrl, type.split("/")[1].replace("jpeg", "jpg").replace("svg+xml", "svg"));
    return { ok: true, dataUrl, name };
  } catch (err) {
    console.warn("Pixly handoff failed", entry.srcUrl, err);
    return { ok: false, reason: "unreadable" };
  }
}

// Servers often send images as application/octet-stream; trust the bytes.
async function imageType(blob) {
  if (blob.type.startsWith("image/")) return blob.type;
  const b = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
  const ascii = (from, to) => String.fromCharCode(...b.slice(from, to));
  if (b[0] === 0xff && b[1] === 0xd8) return "image/jpeg";
  if (ascii(1, 4) === "PNG") return "image/png";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (ascii(0, 3) === "GIF") return "image/gif";
  if (ascii(4, 8) === "ftyp") return ascii(8, 12).startsWith("avi") ? "image/avif" : "image/heic";
  return null;
}

async function askInWindow(job) {
  await chrome.storage.session.set({ pendingJob: job });
  await chrome.windows.create({
    url: chrome.runtime.getURL("src/permission.html"),
    type: "popup",
    width: 420,
    height: 300,
  });
}

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type === "permission-granted") {
    chrome.storage.session.get("pendingJob").then(({ pendingJob }) => {
      chrome.storage.session.remove("pendingJob");
      if (pendingJob?.openUrl) chrome.tabs.create({ url: pendingJob.openUrl, index: pendingJob.index });
      else if (pendingJob) runJob(pendingJob);
    });
  }
});

export async function runJob({ srcUrl, format }) {
  try {
    const { quality, saveAs } = await getSettings();
    const res = await fetch(srcUrl, { credentials: "include" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const src = await res.blob();
    const out = await convertBlob(src, format, quality / 100);
    await chrome.downloads.download({
      url: await blobToDataUrl(out),
      filename: outputFilename(srcUrl, FORMATS[format].ext),
      saveAs,
    });
    clearFlag();
  } catch (err) {
    console.warn("Save Image As failed", srcUrl, err);
    flag(msg("errConvert"));
  }
}

function flag(title) {
  chrome.action.setBadgeBackgroundColor({ color: "#d93025" });
  chrome.action.setBadgeText({ text: "!" });
  chrome.action.setTitle({ title });
}

function clearFlag() {
  chrome.action.setBadgeText({ text: "" });
  chrome.action.setTitle({ title: msg("actionTitle") });
}

// Test hook so automated checks can run a job without a native context menu.
globalThis.__runJob = runJob;
