// Image conversion, entirely on the device. Same method as pixly.app's converters:
// decode, draw to a canvas, re-encode. Runs in the extension service worker.

export const FORMATS = {
  jpg: { mime: "image/jpeg", ext: "jpg" },
  png: { mime: "image/png", ext: "png" },
  webp: { mime: "image/webp", ext: "webp" },
  pdf: { mime: "application/pdf", ext: "pdf" },
};

export const DEFAULT_QUALITY = 0.92;

/** Re-encode an image blob into `format`. `quality` (0..1) applies to JPG, WebP and PDF. */
export async function convertBlob(blob, format, quality = DEFAULT_QUALITY) {
  const target = FORMATS[format];
  if (!target) throw new Error(`unknown format ${format}`);
  const bitmap = await createImageBitmap(blob);
  try {
    const { width, height } = bitmap;
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d");
    // JPEG (and the JPEG inside the PDF) has no alpha: flatten onto white, not black.
    const flatten = target.mime === "image/jpeg" || format === "pdf";
    if (flatten) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(bitmap, 0, 0);
    const encodeMime = format === "pdf" ? "image/jpeg" : target.mime;
    const out = await canvas.convertToBlob({ type: encodeMime, quality });
    // Browsers fall back to PNG for types they cannot encode; never mislabel a file.
    if (out.type !== encodeMime) throw new Error(`encoder returned ${out.type}`);
    if (format === "pdf") return jpegToPdf(new Uint8Array(await out.arrayBuffer()), width, height);
    return out;
  } finally {
    bitmap.close();
  }
}

/**
 * One-page PDF holding a single JPEG, page sized to the image (1 px = 1 pt, scaled down
 * to fit PDF's 14400 pt page limit). Hand-written to avoid shipping a PDF library.
 */
export function jpegToPdf(jpeg, width, height) {
  const scale = Math.min(1, 14400 / Math.max(width, height));
  const pw = +(width * scale).toFixed(2);
  const ph = +(height * scale).toFixed(2);
  const enc = new TextEncoder();
  const parts = [];
  const offsets = [];
  let length = 0;
  const push = (chunk) => {
    const bytes = typeof chunk === "string" ? enc.encode(chunk) : chunk;
    parts.push(bytes);
    length += bytes.length;
  };
  const obj = (n, body) => {
    offsets[n] = length;
    push(`${n} 0 obj\n${body}\nendobj\n`);
  };
  const content = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;

  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  offsets[4] = length;
  push(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
  push(jpeg);
  push("\nendstream\nendobj\n");
  obj(5, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  const xref = length;
  push(`xref\n0 6\n0000000000 65535 f \n${offsets.slice(1).map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`);
  push(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}

/** Blob -> data: URL (service workers have no URL.createObjectURL). */
export async function blobToDataUrl(blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = "";
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
  }
  return `data:${blob.type};base64,${btoa(binary)}`;
}

/** "https://x.com/a/photo.webp?w=800" -> "photo.jpg" */
export function outputFilename(srcUrl, ext) {
  let base = "image";
  try {
    if (!srcUrl.startsWith("data:")) {
      const last = decodeURIComponent(new URL(srcUrl).pathname.split("/").pop() || "");
      const stem = last.replace(/\.[a-z0-9]{2,5}$/i, "");
      if (stem) base = stem;
    }
  } catch {
    // keep "image"
  }
  base = base.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "_").replace(/^[.\s]+/, "").slice(0, 120) || "image";
  return `${base}.${ext}`;
}
