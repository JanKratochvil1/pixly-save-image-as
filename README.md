# Save Image As JPG, PNG, WebP & PDF — by Pixly

Right-click any image in Chrome and save it as JPG, PNG, WebP or PDF. Quality and the save dialog are set in Options.

- **Converted on your device.** The image is decoded and re-encoded in the extension; nothing is uploaded.
- **Collects nothing.** No analytics, no tracking, no remote code. The only network request is fetching the image you right-clicked.
- **Asks for site access once, on first use**, not at install. You can revoke it any time in `chrome://extensions`.
- One extra menu item, "Edit this photo in Pixly ↗", opens [Pixly](https://pixly.app)'s photo tools
  with that image. The extension keeps the image address for 15 minutes under a random code in the
  link; when the Pixly page asks for it (only `https://pixly.app` can, via `externally_connectable`),
  the extension downloads the image in your browser and hands the bytes to the page. Nothing is
  uploaded until you run a tool there. It can be hidden in Options.

## Develop

No build step. In Chrome: `chrome://extensions` → Developer mode → **Load unpacked** → this folder.

- `src/background.js`: context menu, permission flow, fetch, download
- `src/convert.js`: canvas re-encode (same method as pixly.app's free converters) and a tiny built-in PDF writer
- `src/options.html`: quality, save dialog, "Edit in Pixly" toggle (chrome.storage.sync)
- `src/permission.html`: one-time "Allow" window, used if Chrome won't show the permission prompt straight from the menu click
- `src/popup.html`: toolbar popup (how to use, site access, links to Pixly's free tools)
- `_locales/`: English, Spanish, Portuguese (BR), German, French, Italian, Polish, Czech

The manifest `key` pins the unpacked build's ID (`lojhhmkjaefopljjpmnegnohfnhadbni`), which
pixly.app accepts for the "Edit in Pixly" handoff during development.

## Release

`./scripts/zip.sh` → `dist/pixly-save-image-as-<version>.zip` (the `key` is stripped; the store
assigns its own ID). Listing copy, permission justifications and screenshots: [`store/`](store/STORE_LISTING.md).

## Privacy

See [PRIVACY.md](PRIVACY.md): the extension collects nothing.

## License

MIT
