import defaultCatalogoRaw from '../data/catalogo.json';
import type { CatalogoData } from '../types/catalog';
import { normalizeCatalogo } from './formatters';

const STORAGE_KEY = 'pura-gema-catalogo-draft-v1';
const AUTH_SESSION_KEY = 'pura-gema-admin-auth-v1';

export const DEFAULT_CATALOGO: CatalogoData = defaultCatalogoRaw as CatalogoData;

export function loadActiveCatalogo(): {
  data: CatalogoData;
  hasLocalDraft: boolean;
} {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return { data: DEFAULT_CATALOGO, hasLocalDraft: false };
    }
    const parsed = JSON.parse(saved);
    return {
      data: normalizeCatalogo(parsed, DEFAULT_CATALOGO),
      hasLocalDraft: true,
    };
  } catch {
    return { data: DEFAULT_CATALOGO, hasLocalDraft: false };
  }
}

export function saveLocalDraft(data: CatalogoData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function clearLocalDraft(): CatalogoData {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_CATALOGO;
}

export function getAdminPassword(): string {
  return import.meta.env.VITE_ADMIN_PASSWORD || 'puragema2026';
}

export function isAdminAuthenticated(): boolean {
  try {
    return window.sessionStorage.getItem(AUTH_SESSION_KEY) === 'ok';
  } catch {
    return false;
  }
}

export function setAdminAuthenticated(authenticated: boolean): void {
  try {
    if (authenticated) {
      window.sessionStorage.setItem(AUTH_SESSION_KEY, 'ok');
    } else {
      window.sessionStorage.removeItem(AUTH_SESSION_KEY);
    }
  } catch {
    // Ignore sessionStorage restrictions
  }
}
