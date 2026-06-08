import { API_HOST } from '../config/api';

const LOCAL_URI_PREFIXES = ['file://', 'content://', 'ph://', 'assets-library://'];

export function isLocalImageUri(uri) {
  if (!uri || typeof uri !== 'string') return false;
  return LOCAL_URI_PREFIXES.some((prefix) => uri.startsWith(prefix));
}

export function resolveAvatarUrl(avatarUrl, cacheBust) {
  if (!avatarUrl || typeof avatarUrl !== 'string') return null;

  if (
    avatarUrl.startsWith('http://') ||
    avatarUrl.startsWith('https://') ||
    isLocalImageUri(avatarUrl)
  ) {
    return cacheBust ? appendCacheBust(avatarUrl, cacheBust) : avatarUrl;
  }

  const path = avatarUrl.startsWith('/') ? avatarUrl : `/${avatarUrl}`;
  const absoluteUrl = `${API_HOST}${path}`;
  return cacheBust ? appendCacheBust(absoluteUrl, cacheBust) : absoluteUrl;
}

function appendCacheBust(url, cacheBust) {
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}t=${cacheBust}`;
}
