'use client';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8081';
const AUTH_TOKEN_COOKIE = 'evpoint_auth_token';
const AUTH_TOKEN_KEY = 'evpoint_auth_token_local';
const LOCAL_USER_KEY = 'evpoint_auth_user';
const SESSION_USER_KEY = 'evpoint_auth_user_session';
const REMEMBER_ME_DAYS = 30;

function getCookie(name) {
  if (typeof document === 'undefined') {
    return null;
  }

  const prefix = `${name}=`;
  const entry = document.cookie.split('; ').find((cookie) => cookie.startsWith(prefix));
  return entry ? decodeURIComponent(entry.slice(prefix.length)) : null;
}

function setCookie(name, value, rememberMe = false) {
  if (typeof document === 'undefined') {
    return;
  }

  const maxAge = rememberMe ? `; max-age=${60 * 60 * 24 * REMEMBER_ME_DAYS}` : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; SameSite=Lax${maxAge}`;
}

function deleteCookie(name) {
  if (typeof document === 'undefined') {
    return;
  }

  document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
}

export function getToken() {
  if (typeof window !== 'undefined') {
    const localToken = window.localStorage.getItem(AUTH_TOKEN_KEY);

    if (localToken) {
      return localToken;
    }
  }

  return getCookie(AUTH_TOKEN_COOKIE);
}

export function setToken(token, rememberMe = false) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(AUTH_TOKEN_KEY, token);
  }

  setCookie(AUTH_TOKEN_COOKIE, token, rememberMe);
}

export function removeToken() {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
  }

  deleteCookie(AUTH_TOKEN_COOKIE);
}

export function isAuthenticated() {
  return Boolean(getToken());
}

function decodeJwtPayload(token) {
  try {
    const base64Payload = token.split('.')[1];
    const normalized = base64Payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
}

function getStoredUser() {
  if (typeof window === 'undefined') {
    return null;
  }

  const localUser = window.localStorage.getItem(LOCAL_USER_KEY);
  const sessionUser = window.sessionStorage.getItem(SESSION_USER_KEY);
  const rawUser = localUser || sessionUser;

  if (!rawUser) {
    return null;
  }

  try {
    return JSON.parse(rawUser);
  } catch {
    return null;
  }
}

function deriveUserFromToken(token) {
  const payload = decodeJwtPayload(token);

  if (!payload) {
    return null;
  }

  return {
    id: payload.userId ?? null,
    fullName: payload.fullName ?? '',
    email: payload.sub ?? '',
    role: payload.role ?? 'USER',
  };
}

export async function postJson(path, body) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(data?.message || 'Request failed');
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export function registerUser(payload) {
  return postJson('/api/auth/register', payload);
}

export function loginUser(payload) {
  return postJson('/api/auth/login', payload);
}

export function forgotPassword(payload) {
  return postJson('/api/auth/forgot-password', payload);
}

export function persistAuthSession(authData, rememberMe = false) {
  if (typeof window === 'undefined') {
    return;
  }

  setToken(authData.token, rememberMe);

  window.localStorage.removeItem(LOCAL_USER_KEY);
  window.sessionStorage.removeItem(SESSION_USER_KEY);

  const serializedUser = JSON.stringify(authData.user);

  if (rememberMe) {
    window.localStorage.setItem(LOCAL_USER_KEY, serializedUser);
  } else {
    window.sessionStorage.setItem(SESSION_USER_KEY, serializedUser);
  }
}

export function clearAuthSession() {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
    window.localStorage.removeItem(LOCAL_USER_KEY);
    window.sessionStorage.removeItem(SESSION_USER_KEY);
  }

  removeToken();
}

export function getPersistedAuth() {
  const token = getToken();

  if (!token) {
    return null;
  }

  const user = getStoredUser() || deriveUserFromToken(token);

  return {
    token,
    user,
  };
}

export function mapBackendErrors(errorData, fieldMap = {}) {
  const backendErrors = errorData?.errors;

  if (!backendErrors || typeof backendErrors !== 'object') {
    return {};
  }

  return Object.entries(backendErrors).reduce((acc, [field, message]) => {
    acc[fieldMap[field] || field] = message;
    return acc;
  }, {});
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}
