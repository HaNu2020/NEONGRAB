/**
 * Crops a base64 image data URL using canvas.
 * @param {string} base64Src - Source image data URL
 * @param {object} rect - Absolute dimensions { x, y, width, height }
 * @returns {Promise<string>} cropped base64 image data URL
 */
export function cropImage(base64Src, rect) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.src = base64Src;
    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Failed to get 2d context"));
          return;
        }

        canvas.width = rect.width;
        canvas.height = rect.height;

        ctx.drawImage(
          image,
          rect.x,
          rect.y,
          rect.width,
          rect.height,
          0,
          0,
          rect.width,
          rect.height
        );

        resolve(canvas.toDataURL("image/png"));
      } catch (err) {
        reject(err);
      }
    };
    image.onerror = (err) => reject(err);
  });
}

/**
 * Downloads a data URL as a file.
 * @param {string} dataUrl - The image source data URL
 * @param {string} filename - Output file name
 */
export function downloadImage(dataUrl, filename) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Converts a data URL to a blob.
 * @param {string} dataUrl - The data URL to convert
 * @returns {Blob}
 */
export function dataUrlToBlob(dataUrl) {
  const parts = dataUrl.split(";base64,");
  const contentType = parts[0].split(":")[1];
  const raw = window.atob(parts[1]);
  const rawLength = raw.length;
  const uInt8Array = new Uint8Array(rawLength);

  for (let i = 0; i < rawLength; ++i) {
    uInt8Array[i] = raw.charCodeAt(i);
  }

  return new Blob([uInt8Array], { type: contentType });
}

/**
 * Copies a base64 image to the user's clipboard.
 * @param {string} dataUrl - Base64 image string
 * @returns {Promise<boolean>} success status
 */
export async function copyImageToClipboard(dataUrl) {
  try {
    const blob = dataUrlToBlob(dataUrl);
    await navigator.clipboard.write([
      new ClipboardItem({
        [blob.type]: blob,
      }),
    ]);
    return true;
  } catch (err) {
    console.error("Clipboard copy failed:", err);
    return false;
  }
}
