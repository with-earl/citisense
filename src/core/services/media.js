import { supabase } from '@core/lib/supabase.js';
import { showToast } from '@/components/Toast/Toast.jsx';

const IMAGE_BUCKET = 'post-images';
const VIDEO_BUCKET = 'post-videos';

export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const MAX_IMAGE_EDGE = 2048;
const IMAGE_QUALITY = 0.82;

// Keep images and videos; drop videos over the size limit and say so,
// instead of letting the upload fail later.
export function filterAllowedMedia(files) {
  const media = Array.from(files ?? []).filter(
    (file) => file.type?.startsWith('image/') || file.type?.startsWith('video/'),
  );
  const allowed = media.filter((file) => !(file.type.startsWith('video/') && file.size > MAX_VIDEO_BYTES));
  const rejected = media.length - allowed.length;
  if (rejected > 0) {
    showToast(
      `${rejected === 1 ? 'A video was' : `${rejected} videos were`} not added. Videos must be under 50 MB.`,
      'warning',
    );
  }
  return allowed;
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

// Resize photos to at most 2048 px and re-encode as JPEG before upload.
// Re-encoding through a canvas also removes EXIF metadata, including the GPS
// position where the photo was taken. GIFs are left alone to keep animation.
async function prepareImage(file) {
  if (!file.type?.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext('2d');
    context.fillStyle = '#ffffff'; // JPEG has no transparency
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    const blob = await canvasToBlob(canvas, 'image/jpeg', IMAGE_QUALITY);
    if (!blob) return file;
    return new File([blob], `${String(file.name || 'photo').replace(/\.[^.]+$/, '')}.jpg`, { type: 'image/jpeg' });
  } catch {
    // shortcut: formats the browser can't decode (e.g. HEIC in Chrome) upload unchanged; strip metadata server-side too.
    return file;
  }
}

function safeName(name) {
  return String(name ?? 'media')
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'media';
}

export async function uploadMediaFiles(files = [], { ownerId = 'anonymous', folder = 'discussion' } = {}) {
  if (!supabase || files.length === 0) return { data: [], error: null };

  const urls = [];
  for (const original of files) {
    const file = await prepareImage(original);
    const isVideo = file.type?.startsWith('video/');
    const targetBucket = isVideo ? VIDEO_BUCKET : IMAGE_BUCKET;
    
    const path = `${folder}/${ownerId}/${Date.now()}-${crypto.randomUUID()}-${safeName(file.name)}`;
    
    const { error } = await supabase.storage
      .from(targetBucket)
      .upload(path, file, {
        cacheControl: '3600',
        contentType: file.type || undefined,
        upsert: false,
      });

    if (error) {
      console.error(`Upload error for ${file.name} in ${targetBucket}:`, error);
      return { data: urls, error };
    }

    const { data } = supabase.storage.from(targetBucket).getPublicUrl(path);
    if (data?.publicUrl) urls.push(data.publicUrl);
  }

  return { data: urls, error: null };
}
