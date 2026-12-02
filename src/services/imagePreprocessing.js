import * as tf from '@tensorflow/tfjs';

/**
 * Local-only image validation and TensorFlow.js preprocessing.
 * Images are never uploaded to any external server.
 */

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MIN_IMAGE_DIMENSION = 64;
export const MAX_IMAGE_DIMENSION = 8192;

export function validateImageFile(file) {
  if (!file) {
    return { valid: false, error: 'No image file selected.' };
  }

  const mime = (file.type || '').toLowerCase();
  const nameOk = /\.(jpe?g|png|webp)$/i.test(file.name || '');
  if (!ALLOWED_IMAGE_TYPES.includes(mime) && !nameOk) {
    return {
      valid: false,
      error: 'Unsupported format. Please upload a JPG, JPEG, PNG, or WEBP image.',
    };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: `Image is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum allowed size is 10 MB.`,
    };
  }

  if (file.size === 0) {
    return { valid: false, error: 'The selected file is empty.' };
  }

  return { valid: true };
}

export function validateImageDimensions(imgElement) {
  if (!imgElement || !imgElement.naturalWidth || !imgElement.naturalHeight) {
    return { valid: false, error: 'Unable to decode image dimensions.' };
  }
  const { naturalWidth: w, naturalHeight: h } = imgElement;
  if (w < MIN_IMAGE_DIMENSION || h < MIN_IMAGE_DIMENSION) {
    return {
      valid: false,
      error: `Image resolution (${w}×${h}) is too small. Minimum required is ${MIN_IMAGE_DIMENSION}×${MIN_IMAGE_DIMENSION} px.`,
    };
  }
  if (w > MAX_IMAGE_DIMENSION || h > MAX_IMAGE_DIMENSION) {
    return {
      valid: false,
      error: `Image resolution (${w}×${h}) exceeds ${MAX_IMAGE_DIMENSION}×${MAX_IMAGE_DIMENSION} px.`,
    };
  }
  return { valid: true, width: w, height: h };
}

/**
 * Converts an HTMLImageElement into a normalized [1, 224, 224, 3] tensor
 * suitable for MobileNet-based transfer learning models.
 */
export function preprocessImage(imageElement, targetSize = 224) {
  return tf.tidy(() => {
    const pixels = tf.browser.fromPixels(imageElement);
    const resized = tf.image.resizeBilinear(pixels, [targetSize, targetSize], true);
    // Standard MobileNetV2 normalization [-1, 1]
    const normalized = resized.toFloat().div(127.5).sub(1.0);
    return normalized.expandDims(0);
  });
}
