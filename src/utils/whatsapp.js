export const WHATSAPP_NUMBER = '201024940180';

export function buildWhatsAppUrl(message) {
  const safeMessage = typeof message === 'string' ? message.trim() : '';
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(safeMessage)}`;
}

export function isSafeExternalUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || /[\u0000-\u001f\u007f]/.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Validate video thumbnail image URLs independently of outbound navigation URLs.
 * Allows HTTPS URLs and clean root-relative local paths (e.g. "/assets/videos/thumb.jpg").
 * Rejects http:, javascript:, data:, vbscript:, protocol-relative "//", backslashes, and ".." traversal.
 */
export function isSafeImageUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || /[\u0000-\u001f\u007f\\]/.test(trimmed)) return false;
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) return false;
    const pathPart = trimmed.split('#')[0].split('?')[0];
    if (pathPart.split('/').includes('..')) return false;
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
