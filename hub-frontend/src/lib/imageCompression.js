/**
 * Low-Bandwidth Campus Optimization:
 * Compresses uploaded headshots and ID cards client-side to <= 300KB JPEG
 * so students on weak campus cellular data don't hit failed uploads.
 */
export async function compressImageToDataUrl(file, maxSizeKB = 280, maxDimension = 900) {
  if (!file) return null;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.82;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);

        // Iteratively step down quality until under target KB
        while (dataUrl.length * 0.75 > maxSizeKB * 1024 && quality > 0.3) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        resolve({
          dataUrl,
          sizeKB: Math.round((dataUrl.length * 0.75) / 1024),
        });
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}
