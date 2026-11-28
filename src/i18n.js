// Fills every [data-i18n] element (and [data-i18n-title]) from _locales.
export const msg = (key, subs) => chrome.i18n.getMessage(key, subs) || key;

export function localize(root = document) {
  document.documentElement.lang = chrome.i18n.getUILanguage();
  for (const el of root.querySelectorAll("[data-i18n]")) el.textContent = msg(el.dataset.i18n);
  for (const el of root.querySelectorAll("[data-i18n-title]")) el.title = msg(el.dataset.i18nTitle);
}

// pixly.app has these languages; the site redirects /<lang>/tools/... to its local slug.
const SITE_LOCALES = ["es", "pt", "de", "fr", "it", "pl", "cs"];
export function pixlyUrl(path, medium) {
  const lang = chrome.i18n.getUILanguage().slice(0, 2);
  const prefix = SITE_LOCALES.includes(lang) ? `/${lang}` : "";
  return `https://pixly.app${prefix}${path}?utm_source=chrome_extension&utm_medium=${medium}`;
}
