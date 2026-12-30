const MAX_SIDE = 2000;
const SMALL_ENOUGH = 700 * 1024;

/** Phone photos are often 5 to 10 MB. Makes them fit the website; small files stay as they are. */
export async function shrinkImage(file) {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file; // not an image: the server says so
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size <= SMALL_ENOUGH) return file;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const encode = (type) => new Promise((resolve) => canvas.toBlob(resolve, type, 0.85));
  let smaller = await encode("image/webp");
  // Safari cannot write WebP and gives a PNG, which is big for photos
  if (smaller?.type !== "image/webp" && file.type === "image/jpeg") smaller = await encode("image/jpeg");
  return smaller && smaller.size < file.size ? smaller : file;
}
