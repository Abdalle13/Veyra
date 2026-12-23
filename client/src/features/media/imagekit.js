import { supabase } from '../../lib/supabaseClient';
import { apiClient } from '../../lib/api';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const COMPRESS_THRESHOLD_BYTES = 400 * 1024; // 400 KB
const MAX_DIMENSION = 1600;

/**
 * Compresses large images in-browser via Canvas before uploading to ImageKit,
 * shrinking multi-megabyte photos down to ~150-350 KB while preserving HD clarity.
 */
async function compressImageIfNeeded(file) {
  if (!file || file.size <= COMPRESS_THRESHOLD_BYTES) return file;
  if (typeof document === 'undefined' || typeof createImageBitmap === 'undefined') return file;

  try {
    const bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;

    let targetW = width;
    let targetH = height;
    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
      const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
      targetW = Math.round(width * ratio);
      targetH = Math.round(height * ratio);
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close?.();
      return file;
    }

    ctx.drawImage(bitmap, 0, 0, targetW, targetH);
    bitmap.close?.();

    const outputType = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, outputType, 0.85)
    );

    if (!blob || blob.size >= file.size) return file;

    const ext = outputType === 'image/webp' ? 'webp' : 'jpg';
    const baseName = file.name.replace(/\.[^.]+$/, '');
    return new File([blob], `${baseName}.${ext}`, { type: outputType });
  } catch {
    return file;
  }
}

async function getImageKitAuthParams() {
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token;

  if (!token) {
    throw new Error('Please sign in to upload photos.');
  }

  // Call Netlify Function directly to avoid /api redirect 404s
  const fnResponse = await fetch('/.netlify/functions/imagekit-auth', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (fnResponse.ok) {
    return fnResponse.json();
  }

  if (fnResponse.status !== 404) {
    const errData = await fnResponse.json().catch(() => ({}));
    throw new Error(errData?.error?.message || `Upload auth failed (${fnResponse.status})`);
  }

  // Fallback for local Express dev server
  return apiClient('/media/imagekit-auth', { method: 'POST' });
}

/**
 * uploadToImageKit: Compresses oversized photos and uploads directly to ImageKit
 * using server-generated authentication parameters.
 */
export async function uploadToImageKit(file, { folder = '/veyra' } = {}) {
  if (!file) {
    throw new Error('Please select an image file to upload.');
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    throw new Error('Unsupported image format. Please use JPG, PNG, WebP, or AVIF.');
  }

  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image size exceeds 5 MB limit. Please choose a smaller photo.');
  }

  // 1. Compress oversized image and fetch upload auth parameters in parallel
  const [uploadFile, authParams] = await Promise.all([
    compressImageIfNeeded(file),
    getImageKitAuthParams(),
  ]);

  const { token, expire, signature, publicKey } = authParams;

  // 2. Upload file directly to ImageKit REST endpoint
  const formData = new FormData();
  formData.append('file', uploadFile);
  formData.append('fileName', `${Date.now()}_${uploadFile.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`);
  formData.append('publicKey', publicKey);
  formData.append('signature', signature);
  formData.append('expire', expire);
  formData.append('token', token);
  formData.append('folder', folder);
  formData.append('useUniqueFileName', 'true');

  const uploadResponse = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
    method: 'POST',
    body: formData,
  });

  const result = await uploadResponse.json();

  if (!uploadResponse.ok) {
    throw new Error(result?.message || 'Failed to upload photo to media storage.');
  }

  return {
    url: result.url,
    fileId: result.fileId,
    name: result.name,
    width: result.width,
    height: result.height,
  };
}

/**
 * deleteFromImageKit: Deletes a user-owned asset through the Veyra server.
 */
export async function deleteFromImageKit(fileId) {
  if (!fileId) return;
  return apiClient(`/media/${fileId}`, {
    method: 'DELETE',
  });
}
