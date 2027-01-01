export function resolveMediaUrl(url) {
  if (!url) return '';

  const cleanUrl = url.trim();

  // Legacy records may store only filename (e.g. "12345.webp").
  if (/^[^/\\]+\.(jpg|jpeg|png|gif|webp|svg|pdf)$/i.test(cleanUrl)) {
    return `${window.location.origin}/uploads/${cleanUrl}`;
  }

  if (
    cleanUrl.startsWith('http://') ||
    cleanUrl.startsWith('https://') ||
    cleanUrl.startsWith('data:') ||
    cleanUrl.startsWith('blob:')
  ) {
    return cleanUrl;
  }

  if (cleanUrl.startsWith('//')) {
    return `${window.location.protocol}${cleanUrl}`;
  }

  if (cleanUrl.startsWith('/')) {
    return `${window.location.origin}${cleanUrl}`;
  }

  return `${window.location.origin}/${cleanUrl}`;
}
