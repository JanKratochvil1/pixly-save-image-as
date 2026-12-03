# Chrome Web Store listing: what to paste where

Upload `dist/pixly-save-image-as-1.0.1.zip` (built by `scripts/zip.sh`), then fill
in the tabs below. The name and the short summary come from `_locales/*/messages.json`
automatically, in all 8 languages.

## Store listing tab

**Description** (English):

```
Right-click an image on any website and save it in the format you need.

Many websites now serve images as WebP, so the normal "Save image as…" often gives you a file that email, Office documents or older apps won't open. This extension adds one item to the right-click menu that converts the image and saves it with a clean file name, in one step.

HOW IT WORKS
• Right-click an image and choose "Save image as JPG / PNG / WebP", then pick the format (PDF is there too)
• Set the quality in Options (default 92%)
• Save straight to your Downloads folder, or choose where each time
• JPG and PDF put transparent areas on a white background; PNG and WebP keep transparency

PRIVATE BY DESIGN
• Images are converted on your device. Nothing is uploaded.
• No analytics, no ads, no tracking, no remote code.
• Access to websites is optional: Chrome asks once, the first time you save an image, and you can remove it any time.
• Open source: https://github.com/JanKratochvil1/pixly-save-image-as

OPTIONAL: EDIT IN PIXLY
The menu also has "Edit this photo in Pixly", which opens the image in Pixly's AI photo tools. You can hide it in Options.

Made by Pixly (https://pixly.app).
```

**Category:** Productivity → Tools
**Language:** English

**Graphic assets** (all in this folder):
- Store icon: `icons/icon-128.png`
- Screenshots (1280×800): `screenshot-1-menu.png`, `screenshot-2-privacy.png`, `screenshot-3-options.png`
- Small promo tile (440×280): `promo-tile-440x280.png`

**Official URL / Homepage URL:** `https://pixly.app/tools/save-image-as-jpg-extension`
**Support URL:** `https://github.com/JanKratochvil1/pixly-save-image-as/issues`

> Rejected 28 Nov 2026 for "keyword spam" over a list of image formats in the
> description ("Works on WebP, AVIF, PNG, JPG, GIF…"). Keep format and language
> lists out of the description.
>
> Rejected 30 Nov 2026 ("Red Nickel": promotional words in media) because the
> screenshots said "Free · open source" and the popup heading "Free Pixly tools".
> Keep "free", "new", "#1", "premium", "recommended" out of images and text.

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
