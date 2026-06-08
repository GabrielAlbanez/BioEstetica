import { apiUrl } from '../config/api';

async function handleResponse(response) {
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const message = body?.message || 'Erro interno do servidor';
    throw new Error(message);
  }
  return body;
}

async function request(path, options = {}) {
  const response = await fetch(apiUrl(path), options);
  return handleResponse(response);
}

export async function login({ email, password }) {
  return request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
}

function buildAvatarFormField({ uri, mimeType }) {
  const extension = mimeType?.includes('png') ? 'png' : mimeType?.includes('webp') ? 'webp' : 'jpg';
  return {
    uri,
    name: `avatar-${Date.now()}.${extension}`,
    type: mimeType || 'image/jpeg',
  };
}

export async function register({ name, email, password, avatarUri, avatarMimeType }) {
  const hasAvatar = Boolean(avatarUri);
  if (hasAvatar) {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    formData.append('password', password);
    formData.append('avatar', buildAvatarFormField({ uri: avatarUri, mimeType: avatarMimeType }));
    return request('/auth/register', {
      method: 'POST',
      body: formData,
      headers: { 'Accept': 'application/json' },
    });
  }

  return request('/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
}

export async function resetPassword({ token, password }) {
  return request('/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, password }),
  });
}

export async function forgotPassword(email) {
  return request('/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
}

export async function logout(refreshToken) {
  return request('/auth/logout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
}

export async function refreshToken(requestToken) {
  return request('/auth/refresh-token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: requestToken }),
  });
}

export async function getProfile(accessToken) {
  return request('/user/profile', {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export async function updateProfile({ accessToken, name, email, avatarUri, avatarMimeType }) {
  const formData = new FormData();
  formData.append('name', name);
  formData.append('email', email);

  if (avatarUri && avatarUri.trim() !== '') {
    formData.append('avatar', buildAvatarFormField({ uri: avatarUri, mimeType: avatarMimeType }));
  }

  return request('/user/profile', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' },
    body: formData,
  });
}
