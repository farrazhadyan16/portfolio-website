const MAX_WIDTH = 1600;
const QUALITY = 0.82;

// Shrinks a photo or screenshot to at most 1600px wide and converts it to WebP
// before upload. SVG and GIF are left alone (vector / animation), and the
// original is returned whenever converting fails or does not make it smaller.
export async function compressImage(file) {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return file;

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_WIDTH / bitmap.width);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', QUALITY));
    // Browsers without a WebP encoder return a PNG instead.
    if (!blob || blob.type !== 'image/webp' || blob.size >= file.size) return file;

    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: 'image/webp' });
  } catch {
    return file;
  }
}
