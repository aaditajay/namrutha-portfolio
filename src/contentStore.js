import { defaultContent } from './defaultContent';

export const STORAGE_KEY = 'nams_portfolio_content_v1';

const mergeObjects = (base, override) => {
  if (!override || typeof override !== 'object' || Array.isArray(override)) {
    return base;
  }
  const result = { ...base };
  for (const key of Object.keys(override)) {
    const val = override[key];
    if (Array.isArray(val)) {
      result[key] = val;
    } else if (val && typeof val === 'object' && base[key] && typeof base[key] === 'object' && !Array.isArray(base[key])) {
      result[key] = mergeObjects(base[key], val);
    } else if (val !== undefined) {
      result[key] = val;
    }
  }
  return result;
};

export const loadContent = () => {
  if (typeof window === 'undefined') return defaultContent;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultContent;
    const parsed = JSON.parse(raw);
    return mergeObjects(defaultContent, parsed);
  } catch {
    return defaultContent;
  }
};

export const saveContent = (content) => {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
    return true;
  } catch {
    return false;
  }
};

export const resetContent = () => {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  return structuredClone(defaultContent);
};
