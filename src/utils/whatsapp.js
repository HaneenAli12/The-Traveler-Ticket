export const WHATSAPP_NUMBER = '201024940180';

export function buildWhatsAppUrl(message) {
  const safeMessage = typeof message === 'string' ? message.trim() : '';
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(safeMessage)}`;
}

export function isSafeExternalUrl(url) {
  if (typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
