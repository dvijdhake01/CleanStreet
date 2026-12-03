const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_RAW_SIZE_BYTES = 15 * 1024 * 1024; // 15MB pre-compression limit
const MAX_DIMENSION = 1280;

export interface CompressedImageResult {
  file: File;
  previewUrl: string;
  originalSizeKb: number;
  compressedSizeKb: number;
}

export async function validateAndCompressImage(file: File): Promise<CompressedImageResult> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error('Unsupported format. Please upload a JPEG, PNG, or WebP photograph.');
  }

  if (file.size > MAX_RAW_SIZE_BYTES) {
    throw new Error('Image is too large (maximum 15 MB before compression).');
  }

  const originalSizeKb = Math.max(1, Math.round(file.size / 1024));

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(bitmapUrl);
    const { width, height } = fitDimensions(img.naturalWidth, img.naturalHeight, MAX_DIMENSION);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Unable to process photograph in this browser.');
    }

    // Re-encoding through Canvas naturally removes camera EXIF/GPS metadata
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.82)
    );
    if (!blob) {
      throw new Error('Image compression failed. Please try another photograph.');
    }

    const baseName = file.name.replace(/\.[^/.]+$/, '') || 'waste-report';
    const compressedFile = new File([blob], `${baseName}.jpg`, {
      type: 'image/jpeg',
      lastModified: Date.now(),
    });

    const previewUrl = URL.createObjectURL(compressedFile);
    const compressedSizeKb = Math.max(1, Math.round(compressedFile.size / 1024));

    return {
      file: compressedFile,
      previewUrl,
      originalSizeKb,
      compressedSizeKb,
    };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not read the selected image file.'));
    img.src = src;
  });
}

function fitDimensions(
  w: number,
  h: number,
  maxSide: number
): { width: number; height: number } {
  if (w <= maxSide && h <= maxSide) {
    return { width: w, height: h };
  }
  const ratio = Math.min(maxSide / w, maxSide / h);
  return {
    width: Math.max(1, Math.round(w * ratio)),
    height: Math.max(1, Math.round(h * ratio)),
  };
}
