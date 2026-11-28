# Chrome Web Store listing: what to paste where

Upload `dist/pixly-save-image-as-1.0.0.zip` (built by `scripts/zip.sh`), then fill
in the tabs below. The name and the short summary come from `_locales/*/messages.json`
automatically, in all 8 languages.

## Store listing tab

**Description** (English):

```
Right-click any image on the web and save it as JPG, PNG, WebP or PDF.

More and more websites serve images as WebP or AVIF, so the normal "Save image as…" gives you a file that email, Office, property portals and older apps often refuse. This extension adds one right-click menu that saves the image in the format you actually need, with a clean file name, in one step.

WHAT IT DOES
• Right-click any image → Save image as JPG / PNG / WebP → pick JPG, PNG, WebP or PDF
• JPG and PDF flatten transparent areas onto white; PNG and WebP keep transparency
• Choose the quality (50–100%, default 92%) for JPG, WebP and PDF in Options
• Save straight to Downloads or choose the folder each time
• Works on WebP, AVIF, PNG, JPG, GIF (first frame), BMP and ICO images
• Available in English, Spanish, Portuguese, German, French, Italian, Polish and Czech

PRIVATE BY DESIGN
• Images are converted on your device. Nothing is uploaded.
• No analytics, no ads, no tracking, no remote code.
• Access to websites is optional: Chrome asks once, the first time you save an image, and you can remove it any time.
• Open source: https://github.com/JanKratochvil1/pixly-save-image-as

OPTIONAL: EDIT IN PIXLY
The menu also has "Edit this photo in Pixly", which opens the image in Pixly's AI photo tools (virtual staging, sky replacement, enhance, photo to video). You can hide it in Options.

Made by Pixly (https://pixly.app), the AI photo and video toolkit for real estate.
```

**Category:** Productivity → Tools
**Language:** English

**Graphic assets** (all in this folder):
- Store icon: `icons/icon-128.png`
- Screenshots (1280×800): `screenshot-1-menu.png`, `screenshot-2-privacy.png`, `screenshot-3-options.png`
- Small promo tile (440×280): `promo-tile-440x280.png`

**Official URL / Homepage URL:** `https://pixly.app/tools/save-image-as-jpg-extension`
**Support URL:** `https://github.com/JanKratochvil1/pixly-save-image-as/issues`

## Privacy tab

**Single purpose:**

```
Save images from web pages in a different file format (JPG, PNG, WebP or PDF) from the right-click menu.
```

**Permission justifications:**

| Permission | Justification |
|---|---|
| contextMenus | Adds the "Save image as JPG / PNG / WebP" item to the right-click menu on images. |
| downloads | Saves the converted image to the user's Downloads folder (or asks where, if the user chose that in Options). |
| storage | Remembers the user's three settings (quality, save dialog, show the Pixly item) and, for 15 minutes, the address of an image the user chose to open in Pixly. |
| Host permissions (optional, `https://*/*`, `http://*/*`) | Needed to read the bytes of the image the user right-clicked, which is usually served from another domain (an image CDN). Requested at runtime the first time the user saves an image, never at install, and only used to download that one image. |

**Remote code:** No, I am not using remote code.

**Data usage:** tick **nothing** in the "collects" list. Then tick all three certifications:
- I do not sell or transfer user data to third parties, outside of the approved use cases
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

**Privacy policy URL:** `https://github.com/JanKratochvil1/pixly-save-image-as/blob/main/PRIVACY.md`

## Distribution tab

- **Visibility:** Public
- **Regions:** All regions
- **Pricing:** Free

## After approval

1. Copy the item ID from the dashboard URL and send it to Claude: it goes into
   `PIXLY_EXTENSION_IDS` (pixly_v3 `lib/extension/handoff.ts`) and the store URL into
   `CHROME_EXTENSION_STORE_URL` (`components/tools/ExtensionInstallCard.tsx`), and the
   `/tools/save-image-as-jpg-extension` page is unhidden.
2. Optional: copy the item's public key (Package tab) into `manifest.json` `key`, so the
   unpacked dev build has the same ID as the store build.
